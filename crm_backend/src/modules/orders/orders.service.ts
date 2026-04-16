import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { EncryptionService } from 'src/common/encryption/encryption.service';
import { CreateOrderDto } from './dto/create-order.dto';

@Injectable()
export class OrdersService {
  constructor(
    private prisma: PrismaService,
    private encryption: EncryptionService,
  ) {}

  private async generateFolio(): Promise<string> {
    const year = new Date().getFullYear();
    const count = await this.prisma.order.count({
      where: { folio: { startsWith: `ORD-${year}-` } },
    });
    const seq = String(count + 1).padStart(5, '0');
    return `ORD-${year}-${seq}`;
  }

  private decryptOrder(order: any, isAdmin: boolean) {
    const decrypted = { ...order };
    if (order.notasInternas) {
      decrypted.notasInternas = isAdmin
        ? this.encryption.decrypt(order.notasInternas)
        : undefined;
    }
    return decrypted;
  }

  async findByCustomer(clienteId: number, isAdmin: boolean) {
    const orders = await this.prisma.order.findMany({
      where: { clienteId },
      orderBy: { createdAt: 'desc' },
    });
    return orders.map((o) => this.decryptOrder(o, isAdmin));
  }

  async findAll(filters: { status?: string; from?: string; to?: string }, isAdmin: boolean) {
    const where: any = {};
    if (filters.status) where.estatus = filters.status;
    if (filters.from || filters.to) {
      where.createdAt = {};
      if (filters.from) where.createdAt.gte = new Date(filters.from);
      if (filters.to) where.createdAt.lte = new Date(filters.to);
    }

    const orders = await this.prisma.order.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: { customer: { select: { nombre: true, email: true } } },
    });

    return orders.map((o) => this.decryptOrder(o, isAdmin));
  }

  async create(clienteId: number, dto: CreateOrderDto) {
    const customer = await this.prisma.customer.findUnique({ where: { id: clienteId } });
    if (!customer) throw new NotFoundException('Cliente no encontrado');

    const folio = await this.generateFolio();
    const data: any = { clienteId, folio, monto: dto.monto, moneda: dto.moneda };
    if (dto.notasInternas) {
      data.notasInternas = this.encryption.encrypt(dto.notasInternas);
    }

    return this.prisma.order.create({ data });
  }

  async updateStatus(id: number, estatus: string, userRole: string) {
    const order = await this.prisma.order.findUnique({ where: { id } });
    if (!order) throw new NotFoundException('Orden no encontrada');

    if (order.estatus === 'CANCELADA') {
      throw new BadRequestException('No se puede cambiar el estatus de una orden cancelada');
    }

    if (estatus === 'CANCELADA' && userRole !== 'ADMIN') {
      throw new ForbiddenException('Solo un administrador puede cancelar órdenes');
    }

    return this.prisma.order.update({ where: { id }, data: { estatus } });
  }
}
