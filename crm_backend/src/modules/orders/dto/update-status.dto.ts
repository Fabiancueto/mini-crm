import { ApiProperty } from '@nestjs/swagger';
import { IsIn } from 'class-validator';

export class UpdateStatusDto {
  @ApiProperty({ example: 'PAGADA', enum: ['PAGADA', 'CANCELADA'] })
  @IsIn(['PAGADA', 'CANCELADA'])
  estatus: string;
}
