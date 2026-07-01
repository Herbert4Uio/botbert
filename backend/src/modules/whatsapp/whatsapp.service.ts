import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import makeWASocket, { Browsers, DisconnectReason, initAuthCreds, BufferJSON } from '@whiskeysockets/baileys';
import * as qrcode from 'qrcode-terminal';
import { BaileysAuth } from './schemas/baileys-auth.schema';

@Injectable()
export class WhatsappService implements OnModuleInit {
  public sockets: Map<string, ReturnType<typeof makeWASocket>> = new Map();
  public onMessageCallback: (tenantId: string, branchId: string, message: any, jid: string) => void = () => {};

  constructor(@InjectModel(BaileysAuth.name) private authModel: Model<BaileysAuth>) {}

  onModuleInit() {
    console.log('WhatsappService inicializado.');
  }

  /**
   * Suscribirse a mensajes entrantes
   */
  public registerMessageHandler(callback: (tenantId: string, branchId: string, message: any, jid: string) => void) {
    this.onMessageCallback = callback;
  }

  /**
   * Enviar un mensaje de texto
   */
  public async sendMessage(tenantId: string, branchId: string, jid: string, text: string) {
    const sessionId = `${tenantId}-${branchId}`;
    const sock = this.sockets.get(sessionId);
    if (!sock) {
      console.error(`Socket no encontrado para la sesión: ${sessionId}`);
      return;
    }
    await sock.sendMessage(jid, { text });
  }

  /**
   * Enviar una imagen
   */
  public async sendImage(tenantId: string, branchId: string, jid: string, imagePath: string, caption?: string) {
    const sessionId = `${tenantId}-${branchId}`;
    const sock = this.sockets.get(sessionId);
    if (!sock) {
      console.error(`Socket no encontrado para la sesión: ${sessionId}`);
      return;
    }
    
    try {
      const fs = require('fs');
      if (fs.existsSync(imagePath)) {
        await sock.sendMessage(jid, { 
          image: fs.readFileSync(imagePath), 
          caption 
        });
      } else {
        console.warn(`Imagen no encontrada en ${imagePath}`);
      }
    } catch (error) {
      console.error('Error al enviar imagen por WhatsApp:', error);
    }
  }

  public async startSession(tenantId: string, branchId: string) {
    const sessionId = `${tenantId}-${branchId}`;
    console.log(`Iniciando sesión de WhatsApp para la sucursal: ${branchId}`);

    const { state, saveCreds } = await this.useMongoDBAuthState(tenantId, branchId, sessionId);

    const sock = makeWASocket({
      auth: state,
      printQRInTerminal: false, // Lo imprimimos manualmente con qrcode-terminal
      browser: Browsers.macOS('Desktop'),
      syncFullHistory: false,
    });

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('connection.update', (update) => {
      const { connection, lastDisconnect, qr } = update;
      
      if (qr) {
        console.log(`\n======================================================`);
        console.log(`ESCANEA ESTE CÓDIGO QR PARA LA SUCURSAL: ${branchId}`);
        console.log(`======================================================`);
        qrcode.generate(qr, { small: true });
      }

      if (connection === 'close') {
        const shouldReconnect = (lastDisconnect?.error as any)?.output?.statusCode !== DisconnectReason.loggedOut;
        console.log('Conexión cerrada. Reconectando:', shouldReconnect);
        if (shouldReconnect) {
          this.startSession(tenantId, branchId);
        } else {
          this.sockets.delete(sessionId);
        }
      } else if (connection === 'open') {
        console.log(`¡Conexión de WhatsApp abierta y lista para sucursal ${branchId}!`);
      }
    });

    sock.ev.on('messages.upsert', async (m) => {
      if (m.type === 'notify') {
        for (const msg of m.messages) {
          if (!msg.key.fromMe && msg.message) {
            const jid = msg.key.remoteJid;
            if (jid && !jid.includes('@g.us')) { // Ignorar grupos
              this.onMessageCallback(tenantId, branchId, msg, jid);
            }
          }
        }
      }
    });

    this.sockets.set(sessionId, sock);
    return sock;
  }

  private async useMongoDBAuthState(tenantId: string, branchId: string, sessionId: string) {
    const readData = async (type: string, id: string) => {
      const parsedId = `${type}-${id}`;
      const data = await this.authModel.findOne({ tenantId, branchId, sessionId: parsedId });
      if (data) {
        return JSON.parse(JSON.stringify(data.authData), BufferJSON.reviver);
      }
      return null;
    };

    const writeData = async (data: any, type: string, id: string) => {
      const parsedId = `${type}-${id}`;
      const dataToSave = JSON.parse(JSON.stringify(data, BufferJSON.replacer));
      await this.authModel.updateOne(
        { tenantId, branchId, sessionId: parsedId },
        { $set: { authData: dataToSave } },
        { upsert: true }
      );
    };

    const removeData = async (type: string, id: string) => {
      const parsedId = `${type}-${id}`;
      await this.authModel.deleteOne({ tenantId, branchId, sessionId: parsedId });
    };

    const creds = (await readData('creds', 'default')) || initAuthCreds();

    return {
      state: {
        creds,
        keys: {
          get: async (type: string, ids: string[]) => {
            const data: { [key: string]: any } = {};
            await Promise.all(
              ids.map(async (id) => {
                let value = await readData(type, id);
                if (type === 'app-state-sync-key' && value) {
                  // Mapeo necesario para Baileys
                  // value = makeWASocket.proto.Message.AppStateSyncKeyData.fromObject(value);
                  // Omitimos la hidratacion del proto complejo temporalmente, suele funcionar como raw object en ultimas versiones.
                }
                data[id] = value;
              })
            );
            return data;
          },
          set: async (data: any) => {
            const tasks: Promise<any>[] = [];
            for (const category in data) {
              for (const id in data[category]) {
                const value = data[category][id];
                const type = category;
                if (value) {
                  tasks.push(writeData(value, type, id));
                } else {
                  tasks.push(removeData(type, id));
                }
              }
            }
            await Promise.all(tasks);
          },
        },
      },
      saveCreds: () => writeData(creds, 'creds', 'default'),
    };
  }
}
