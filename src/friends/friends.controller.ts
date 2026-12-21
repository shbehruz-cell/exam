import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  ParseIntPipe,
  UseFilters,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiUnauthorizedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiConflictResponse,
} from '@nestjs/swagger';
import { FriendsService } from './friends.service';
import { SearchFriendsDto } from './dto/search-friends.dto';
import { CreateFriendRequestDto } from './dto/create-friend-request.dto';
import { Permissions } from '../common/decorators/permissions.decorator';
import { UserId } from '../common/decorators/user-id.decorator';
import { IdRangePipe } from '../common/pipes/id-range.pipe';
import { PrismaExceptionFilter } from '../common/filters/prisma-exception.filter';

@ApiTags('Friends')
@ApiBearerAuth()
@ApiUnauthorizedResponse()
@ApiForbiddenResponse()
@UseFilters(PrismaExceptionFilter)
@Controller('friends')
export class FriendsController {
  constructor(private readonly service: FriendsService) {}

  @Get()
  @Permissions('friends:read')
  @ApiOkResponse()
  findAll(@UserId() userId: number) {
    return this.service.findAll(userId);
  }

  @Get('search')
  @Permissions('friends:read')
  @ApiOkResponse()
  search(@Query() query: SearchFriendsDto, @UserId() userId: number) {
    return this.service.search(query, userId);
  }

  @Get('profile/:username')
  @Permissions('friends:read')
  @ApiOkResponse()
  @ApiNotFoundResponse()
  profile(@Param('username') username: string, @UserId() userId: number) {
    return this.service.profile(username, userId);
  }

  @Get('requests')
  @Permissions('friends:read')
  @ApiOkResponse()
  requests(@UserId() userId: number) {
    return this.service.requests(userId);
  }

  @Post('requests')
  @Permissions('friends:create')
  @ApiCreatedResponse()
  @ApiNotFoundResponse()
  @ApiConflictResponse()
  create(@Body() dto: CreateFriendRequestDto, @UserId() userId: number) {
    return this.service.create(dto, userId);
  }

  @Patch('requests/:id/accept')
  @Permissions('friends:update')
  @ApiOkResponse()
  @ApiNotFoundResponse()
  accept(
    @Param('id', ParseIntPipe, IdRangePipe) id: number,
    @UserId() userId: number,
  ) {
    return this.service.accept(id, userId);
  }

  @Patch('requests/:id/reject')
  @Permissions('friends:update')
  @ApiOkResponse()
  @ApiNotFoundResponse()
  reject(
    @Param('id', ParseIntPipe, IdRangePipe) id: number,
    @UserId() userId: number,
  ) {
    return this.service.reject(id, userId);
  }

  @Delete('requests/:id')
  @Permissions('friends:delete')
  @ApiOkResponse()
  @ApiNotFoundResponse()
  cancel(
    @Param('id', ParseIntPipe, IdRangePipe) id: number,
    @UserId() userId: number,
  ) {
    return this.service.cancel(id, userId);
  }

  @Delete(':userId')
  @Permissions('friends:delete')
  @ApiOkResponse()
  @ApiNotFoundResponse()
  remove(
    @Param('userId', ParseIntPipe, IdRangePipe) friendId: number,
    @UserId() userId: number,
  ) {
    return this.service.remove(friendId, userId);
  }
}
