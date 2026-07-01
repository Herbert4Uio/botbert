import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiHeader, ApiOperation } from '@nestjs/swagger';
import { CustomerService } from './customer.service';
import { TenantId } from '../../common/decorators/tenant.decorator';

@ApiTags('Customers')
@ApiHeader({ name: 'x-tenant-id', required: true })
@Controller('customers')
export class CustomerController {
  constructor(private readonly customerService: CustomerService) {}

  @Get()
  @ApiOperation({ summary: 'Listar clientes registrados por WhatsApp' })
  async getCustomers(@TenantId() tenantId: string) {
    return this.customerService.findAll(tenantId);
  }
}
