import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString, MinLength } from 'class-validator';

export class CreateCustomerDto {
  @ApiProperty({ example: 'Grupo CGE' })
  @IsString()
  @MinLength(2)
  nombre: string; 

  @ApiProperty({ example: 'contacto@empresa.com' })
  @IsEmail({}, { message: 'Email no válido' })
  email: string;

  @ApiPropertyOptional({ example: '4491993391' })
  @IsOptional()
  @IsString()
  telefono?: string;

  @ApiProperty({ example: 'Av. Universidad 123, Aguascalientes' })
  @IsString()
  direccion: string;

  @ApiProperty({ example: 'ABC123456789' })
  @IsString()
  documentoFiscal: string;
}
