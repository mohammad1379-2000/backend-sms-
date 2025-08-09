import {
  Body,
  Controller,
  Post,
  Res,
  BadRequestException,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto, VerifyOtpDto, LoginDto } from './dto';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { Response } from 'express';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: 'Register a new user by mobile number' })
  @ApiResponse({ status: 201, description: 'OTP sent' })
  @ApiResponse({ status: 400, description: 'Mobile already registered' })
  async register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Post('verify-otp')
  @ApiOperation({ summary: 'Verify OTP for registration' })
  @ApiResponse({ status: 200, description: 'User registered' })
  @ApiResponse({ status: 400, description: 'Invalid OTP' })
  async verifyOtp(@Body() verifyOtpDto: VerifyOtpDto) {
    return this.authService.verifyOtp(verifyOtpDto);
  }

  @Post('login')
  @ApiOperation({ summary: 'Initiate login by mobile number' })
  @ApiResponse({ status: 200, description: 'OTP sent' })
  @ApiResponse({ status: 400, description: 'Mobile not registered' })
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Post('verify-login')
  @ApiOperation({ summary: 'Verify OTP for login and get JWT' })
  @ApiResponse({ status: 200, description: 'Logged in successfully' })
  @ApiResponse({ status: 400, description: 'Invalid OTP' })
  async verifyLogin(@Body() verifyOtpDto: VerifyOtpDto, @Res() res: Response) {
    const { access_token } = await this.authService.verifyLogin(verifyOtpDto);
    res.cookie('jwt', access_token, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax', // به جای 'strict'
      maxAge: 3600000,
    });
    return res.json({ message: 'Logged in successfully' });
  }
}
