import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength } from 'class-validator';

export class LoginDto {
  @ApiProperty({ example: 'fabian@gmail.com' })
  @IsEmail({}, { message: 'Email no válido' })
  email: string;

  @ApiProperty({ example: 'Fabian123#' })
  @IsString()
  @MinLength(8)
  password: string;
}
