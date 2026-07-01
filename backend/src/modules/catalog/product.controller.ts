import { Controller, Get, Post, Put, Delete, Param, Body } from '@nestjs/common';
import { ApiTags, ApiHeader, ApiOperation } from '@nestjs/swagger';
import { ProductService } from './product.service';
import { TenantId } from '../../common/decorators/tenant.decorator';

@ApiTags('Catalog')
@ApiHeader({ name: 'x-tenant-id', required: true })
@Controller('products')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Get()
  @ApiOperation({ summary: 'Listar productos' })
  async getProducts(@TenantId() tenantId: string) {
    return this.productService.findAll(tenantId);
  }

  @Post()
  @ApiOperation({ summary: 'Crear producto' })
  async createProduct(@TenantId() tenantId: string, @Body() data: any) {
    return this.productService.create(tenantId, data);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Editar producto' })
  async updateProduct(@TenantId() tenantId: string, @Param('id') id: string, @Body() data: any) {
    return this.productService.update(tenantId, id, data);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar producto' })
  async deleteProduct(@TenantId() tenantId: string, @Param('id') id: string) {
    return this.productService.delete(tenantId, id);
  }
}
