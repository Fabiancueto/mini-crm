import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class RefreshDto {
  @ApiProperty({ description: 'Refresh token obtenido en el login' })
  @IsString()
  refresh_token: string;
}
