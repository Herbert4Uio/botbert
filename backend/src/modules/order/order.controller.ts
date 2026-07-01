import { Controller, Get, Patch, Param, Body } from '@nestjs/common';
import { ApiTags, ApiHeader, ApiOperation, ApiBody } from '@nestjs/swagger';
import { OrderService } from './order.service';
import { TenantId } from '../../common/decorators/tenant.decorator';

@ApiTags('Orders')
@ApiHeader({ name: 'x-tenant-id', required: true, description: 'ID del Tenant (Empresa)' })
@Controller('orders')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Get()
  @ApiOperation({ summary: 'Obtener todas las órdenes de la empresa' })
  async getOrders(@TenantId() tenantId: string) {
    return this.orderService.findAll(tenantId);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Actualizar el estado de una orden (PENDIENTE, ENVIADO, CANCELADO)' })
  @ApiBody({ schema: { example: { status: 'ENVIADO' } } })
  async updateStatus(
    @TenantId() tenantId: string,
    @Param('id') orderId: string,
    @Body('status') status: string,
  ) {
    return this.orderService.updateStatus(tenantId, orderId, status);
  }
}
