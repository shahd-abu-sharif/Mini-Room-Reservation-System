import { Module } from '@nestjs/common';
import { AdminController } from './user.controller';
import { UserService } from './user.service';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [AuthModule],
  controllers: [AdminController],
  providers: [UserService],
})
export class UserModule {}


