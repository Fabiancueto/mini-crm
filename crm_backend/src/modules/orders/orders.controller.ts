import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateStatusDto } from './dto/update-status.dto';
import { JwtAuthGuard } from '../auth/jwt/jwt.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';

@ApiTags('orders')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller()
export class OrdersController {
  constructor(private ordersService: OrdersService) {}

  @ApiOperation({ summary: 'Listar órdenes de un cliente' })
  @Get('customers/:id/orders')
  findByCustomer(@Param('id', ParseIntPipe) id: number, @Request() req: any) {
    return this.ordersService.findByCustomer(id, req.user.role === 'ADMIN');
  }

  @ApiOperation({ summary: 'Crear orden para un cliente' })
  @Post('customers/:id/orders')
  create(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CreateOrderDto,
  ) {
    return this.ordersService.create(id, dto);
  }

  @ApiOperation({ summary: 'Actualizar estatus de una orden' })
  @Patch('orders/:id/status')
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateStatusDto,
    @Request() req: any,
  ) {
    return this.ordersService.updateStatus(id, dto.estatus, req.user.role);
  }

  @ApiOperation({ summary: 'Listar todas las órdenes con filtros' })
  @ApiQuery({ name: 'status', required: false, enum: ['CREADA', 'PAGADA', 'CANCELADA'] })
  @ApiQuery({ name: 'from', required: false, type: String, description: 'Fecha inicio (YYYY-MM-DD)' })
  @ApiQuery({ name: 'to', required: false, type: String, description: 'Fecha fin (YYYY-MM-DD)' })
  @Get('orders')
  findAll(
    @Query('status') status?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Request() req?: any,
  ) {
    return this.ordersService.findAll({ status, from, to }, req.user.role === 'ADMIN');
  }
}
