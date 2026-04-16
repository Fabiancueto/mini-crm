import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { EncryptionService } from 'src/common/encryption/encryption.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';

@Injectable()
export class CustomersService {
  constructor(
    private prisma: PrismaService,
    private encryption: EncryptionService,
  ) {}

  private encrypt(customer: any) {
    return {
      ...customer,
      direccion: this.encryption.encrypt(customer.direccion),
      documentoFiscal: this.encryption.encrypt(customer.documentoFiscal),
    };
  }

  private decrypt(customer: any) {
    return {
      ...customer,
      direccion: this.encryption.decrypt(customer.direccion),
      documentoFiscal: this.encryption.decrypt(customer.documentoFiscal),
    };
  }

  async findAll(page: number = 1, q?: string) {
    const limit = 10;
    const skip = (page - 1) * limit;

    const where = q
      ? {
          OR: [
            { nombre: { contains: q } },
            { email: { contains: q } },
          ],
        }
      : {};

    const [data, total] = await Promise.all([
      this.prisma.customer.findMany({ where, skip, take: limit, orderBy: { createdAt: 'desc' } }),
      this.prisma.customer.count({ where }),
    ]);

    return {
      data: data.map((c) => this.decrypt(c)),
      total,
      page,
      lastPage: Math.ceil(total / limit),
    };
  }

  async findOne(id: number) {
    const customer = await this.prisma.customer.findUnique({ where: { id } });
    if (!customer) throw new NotFoundException('Cliente no encontrado');
    return this.decrypt(customer);
  }

  async create(dto: CreateCustomerDto) {
    const exists = await this.prisma.customer.findUnique({ where: { email: dto.email } });
    if (exists) throw new ConflictException('El email ya está registrado');

    const data = this.encrypt(dto);
    const customer = await this.prisma.customer.create({ data });
    return this.decrypt(customer);
  }

  async update(id: number, dto: UpdateCustomerDto) {
    await this.findOne(id);

    if (dto.email) {
      const exists = await this.prisma.customer.findFirst({
        where: { email: dto.email, NOT: { id } },
      });
      if (exists) throw new ConflictException('El email ya está en uso');
    }

    const data: any = { ...dto };
    if (dto.direccion) data.direccion = this.encryption.encrypt(dto.direccion);
    if (dto.documentoFiscal) data.documentoFiscal = this.encryption.encrypt(dto.documentoFiscal);

    const customer = await this.prisma.customer.update({ where: { id }, data });
    return this.decrypt(customer);
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.customer.delete({ where: { id } });
    return { message: 'Cliente eliminado correctamente' };
  }
}
