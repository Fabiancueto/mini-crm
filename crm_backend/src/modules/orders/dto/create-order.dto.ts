import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsNumber, IsOptional, IsString, IsPositive } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateOrderDto {
  @ApiProperty({ example: 1500.00, description: 'Monto de la orden' })
  @Type(() => Number)
  @IsNumber()
  @IsPositive()
  monto: number;

  @ApiProperty({ example: 'MXN', enum: ['MXN', 'USD'] })
  @IsIn(['MXN', 'USD'])
  moneda: string;

  @ApiPropertyOptional({ example: 'Notas internas confidenciales' })
  @IsOptional()
  @IsString()
  notasInternas?: string;
}