import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength } from 'class-validator';

export class RegisterDto {
  @ApiProperty({ example: 'fabian@gmail.com' })
  @IsEmail({}, { message: 'Email no válido' })
  email: string;

  @ApiProperty({ example: 'Fabian123#', minLength: 8 })
  @IsString()
  @MinLength(8, { message: 'La contraseña debe tener mínimo 8 caracteres' })
  password: string;

  @ApiProperty({ example: 'Fabian Cueto' })
  @IsString()
  @MinLength(2, { message: 'El nombre debe tener mínimo 2 caracteres' })
  nombre: string;
}
