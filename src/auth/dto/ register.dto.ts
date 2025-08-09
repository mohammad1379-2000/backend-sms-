import { IsString, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({ description: 'Mobile number in format +989xxxxxxxxx' })
  @IsString()
  @Matches(/^\+989\d{9}$/, { message: 'Invalid mobile number format' })
  mobile: string;
}
