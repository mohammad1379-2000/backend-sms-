import { Module } from '@nestjs/common';
import { UserController } from './user.controller';
import { AuthModule } from '../auth/auth.module'; // Import AuthModule to access AuthService and JwtStrategy

@Module({
  imports: [AuthModule],
  controllers: [UserController],
})
export class UserModule {}
