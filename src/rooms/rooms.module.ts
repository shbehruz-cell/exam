import { Module } from '@nestjs/common';
import { RoomsService } from './rooms.service';
import { RoomsController } from './rooms.controller';
import { NotificationsModule } from '../notifications/notifications.module';
import { FriendsModule } from '../friends/friends.module';

@Module({
  imports: [NotificationsModule, FriendsModule],
  controllers: [RoomsController],
  providers: [RoomsService],
})
export class RoomsModule {}
