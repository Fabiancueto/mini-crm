import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString, MinLength } from 'class-validator';

export class UpdateCustomerDto {
  @ApiPropertyOptional({ example: 'Empresa XYZ S.A.' })
  @IsOptional()
  @IsString()
  @MinLength(2)
  nombre?: string;

  @ApiPropertyOptional({ example: 'nuevo@empresa.com' })
  @IsOptional()
  @IsEmail({}, { message: 'Email no válido' })
  email?: string;

  @ApiPropertyOptional({ example: '5559876543' })
  @IsOptional()
  @IsString()
  telefono?: string;

  @ApiPropertyOptional({ example: 'Av. Insurgentes 456, CDMX' })
  @IsOptional()
  @IsString()
  direccion?: string;

  @ApiPropertyOptional({ example: 'XYZ987654321' })
  @IsOptional()
  @IsString()
  documentoFiscal?: string;
}
