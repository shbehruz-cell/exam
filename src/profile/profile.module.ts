import { Module } from '@nestjs/common';
import { ProfileService } from './profile.service';
import { ProfileController } from './profile.controller';
import { PasswordRequestsController } from './password-requests.controller';

@Module({
  controllers: [ProfileController, PasswordRequestsController],
  providers: [ProfileService],
})
export class ProfileModule {}
