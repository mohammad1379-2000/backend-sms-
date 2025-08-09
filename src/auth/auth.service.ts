import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { RegisterDto, VerifyOtpDto, LoginDto } from './dto';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterDto) {
    const { mobile } = registerDto;
    const existingUser = await this.prisma.user.findUnique({
      where: { mobile },
    });
    if (existingUser) {
      throw new BadRequestException('Mobile number already registered');
    }

    const otp = this.generateOtp();
    const redisClient = this.redis.getClient();
    await redisClient.set(`register_otp:${mobile}`, otp, 'EX', 180); // 3 minutes expiry

    // Simulate sending OTP (e.g., via SMS service)
    console.log(`OTP for ${mobile}: ${otp}`);
    return { message: 'OTP sent to mobile number' };
  }

  async verifyOtp(verifyOtpDto: VerifyOtpDto) {
    const { mobile, otp } = verifyOtpDto;
    const redisClient = this.redis.getClient();
    const storedOtp = await redisClient.get(`register_otp:${mobile}`);

    if (!storedOtp || storedOtp !== otp) {
      throw new BadRequestException('Invalid or expired OTP');
    }

    await redisClient.del(`register_otp:${mobile}`); // Clear OTP after verification

    // Additional check to prevent race conditions or misuse
    const existingUser = await this.prisma.user.findUnique({
      where: { mobile },
    });
    if (existingUser) {
      throw new BadRequestException('Mobile number already registered');
    }

    await this.prisma.user.create({ data: { mobile } }); // Register user
    return { message: 'User registered successfully' };
  }

  async login(loginDto: LoginDto) {
    const { mobile } = loginDto;
    const user = await this.prisma.user.findUnique({ where: { mobile } });
    if (!user) {
      throw new BadRequestException('Mobile number not registered');
    }

    const otp = this.generateOtp();
    const redisClient = this.redis.getClient();
    await redisClient.set(`login_otp:${mobile}`, otp, 'EX', 180); // 3 minutes expiry

    // Simulate sending OTP
    console.log(`OTP for ${mobile}: ${otp}`);
    return { message: 'OTP sent to mobile number' };
  }

  async verifyLogin(verifyOtpDto: VerifyOtpDto) {
    const { mobile, otp } = verifyOtpDto;
    const redisClient = this.redis.getClient();
    const storedOtp = await redisClient.get(`login_otp:${mobile}`);
    console.log(!storedOtp || storedOtp !== otp);
    if (!storedOtp || storedOtp !== otp) {
      throw new BadRequestException('Invalid or expired OTP');
    }

    await redisClient.del(`login_otp:${mobile}`); // Clear OTP after verification

    const user = await this.prisma.user.findUnique({ where: { mobile } });
    if (!user) {
      throw new BadRequestException('User not found');
    }

    const payload = { sub: user.id, mobile: user.mobile };
    return {
      access_token: this.jwtService.sign(payload),
    };
  }

  private generateOtp(): string {
    return Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit OTP
  }

  async getUser(mobile: string) {
    return this.prisma.user.findUnique({ where: { mobile } });
  }
}
