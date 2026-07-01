import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BaileysAuth, BaileysAuthSchema } from './schemas/baileys-auth.schema';
import { WhatsappService } from './whatsapp.service';

@Module({
  imports: [MongooseModule.forFeature([{ name: BaileysAuth.name, schema: BaileysAuthSchema }])],
  providers: [WhatsappService],
  exports: [MongooseModule, WhatsappService],
})
export class WhatsappModule {}
