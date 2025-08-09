import { IsString, Matches, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class VerifyOtpDto {
  @ApiProperty({ description: 'Mobile number in format +989xxxxxxxxx' })
  @IsString()
  @Matches(/^\+989\d{9}$/, { message: 'Invalid mobile number format' })
  mobile: string;

  @ApiProperty({ description: '6-digit OTP code' })
  @IsString()
  @Length(6, 6, { message: 'OTP must be 6 digits' })
  otp: string;
}
