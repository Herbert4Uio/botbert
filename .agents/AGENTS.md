# Contexto del Proyecto: SaaS Multi-Tenant de Ventas por WhatsApp con IA

## Resumen Ejecutivo
Este proyecto es un SaaS multiempresa (multi-tenant) diseñado para automatizar y cerrar ventas a través de un chatbot de WhatsApp impulsado por Inteligencia Artificial. No es un POS, no es un ERP, y no es un sistema de inventario avanzado. Su propósito es puramente conversacional y de conversión de ventas. 

## Reglas y Decisiones Arquitectónicas Principales
1. **Enfoque en Conversaciones:** Toda entidad en el sistema (producto, sucursal, cliente) existe para alimentar de contexto al LLM y soportar el flujo de venta en WhatsApp.
2. **Aislamiento Multi-Tenant:** La arquitectura utiliza una base de datos compartida pero un esquema aislado mediante un campo `tenantId` en las colecciones. Cada empresa (tenant) está completamente aislada de las demás.
3. **Persistencia de WhatsApp:** Las sesiones y credenciales generadas por Baileys se persisten en MongoDB. No se utiliza Redis ni arquitecturas complejas de microservicios.
4. **Inteligencia Artificial:** En la fase inicial, el sistema se integra exclusivamente con la API de Groq (usando HTTP/axios y el modelo llama-3.3-70b-versatile para baja latencia). La arquitectura prevé búsqueda rápida (semántica/keywords) del catálogo para no saturar los tokens del prompt.
5. **Simplicidad Administrativa:** Se excluyen explícitamente funcionalidades complejas como arqueo de caja, facturación avanzada, compras o recursos humanos.

## Tecnologías
- **Backend:** NestJS, TypeScript
- **Base de Datos:** MongoDB, Mongoose
- **Integración WhatsApp:** Baileys (@whiskeysockets/baileys)
- **Seguridad:** JWT (Email/Password almacenado en DB)
- **IA:** Groq API (vía HTTP/axios)

## Estructura de la Base de Datos (Reglas y Campos Clave)
- `Tenant` (Empresas): _id, name, isActive, plan, createdAt.
- `Branch` (Sucursales): _id, tenantId, name, city, address, whatsappNumber, systemPrompt, isActive.
- `User` (Administradores): _id, tenantId, sucursalId, username, hashedPassword, fullName, role, isActive.
- `Category`: _id, tenantId, name, isActive.
- `Product` (Catálogo Conversacional): _id, tenantId, categoryId, codeProduct, name, description, price, keywords, isActive.
- `Customer` (Clientes de WhatsApp): _id, tenantId, whatsappId, profileName, customName, address, preferences.
- `Conversation` (Historial de chat): _id, tenantId, branchId, customerId, messages, status.
- `Order` (Ventas cerradas): _id, tenantId, branchId, customerId, items, totalAmount, paymentType (QR/CASH/TRANSFER), deliveryType (PICKUP/DELIVERY), shippingDate, shippingTimeRange, shippingInstructions, shippingAddress, status.
- `BaileysAuth` (Persistencia sesión WhatsApp): _id, tenantId, branchId, sessionId, authData.

## Flujo Lógico de Venta (SalesOrchestrator)
El chatbot orquesta la venta guiando al cliente hasta confirmarla. Consulta el inventario mediante búsqueda rápida, pregunta por tipo de pago (QR o efectivo), tipo de entrega (Recojo en sucursal o Envío a domicilio), y recopila la información logística antes de confirmar la Orden (`Order`).
