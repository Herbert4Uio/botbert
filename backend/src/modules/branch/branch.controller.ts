import { Controller, Get, Put, Param, Body } from '@nestjs/common';
import { ApiTags, ApiHeader, ApiOperation } from '@nestjs/swagger';
import { BranchService } from './branch.service';
import { TenantId } from '../../common/decorators/tenant.decorator';

@ApiTags('Branches')
@ApiHeader({ name: 'x-tenant-id', required: true })
@Controller('branches')
export class BranchController {
  constructor(private readonly branchService: BranchService) {}

  @Get()
  @ApiOperation({ summary: 'Listar sucursales de la empresa' })
  async getBranches(@TenantId() tenantId: string) {
    return this.branchService.findAll(tenantId);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Actualizar configuración de la sucursal (ej. SystemPrompt)' })
  async updateBranch(@TenantId() tenantId: string, @Param('id') id: string, @Body() data: any) {
    return this.branchService.update(tenantId, id, data);
  }
}
