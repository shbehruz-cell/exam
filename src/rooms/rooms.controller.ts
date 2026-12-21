import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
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
import { RoomsService } from './rooms.service';
import { CreateRoomDto } from './dto/create-room.dto';
import { UpdateRoomDto } from './dto/update-room.dto';
import { JoinRoomDto } from './dto/join-room.dto';
import { CreateAnswerDto } from './dto/create-answer.dto';
import { InviteRoomDto } from './dto/invite-room.dto';
import { Permissions } from '../common/decorators/permissions.decorator';
import { UserPermissions } from '../common/decorators/user-permissions.decorator';
import { UserId } from '../common/decorators/user-id.decorator';
import { IdRangePipe } from '../common/pipes/id-range.pipe';
import { PrismaExceptionFilter } from '../common/filters/prisma-exception.filter';

@ApiTags('Rooms')
@ApiBearerAuth()
@ApiUnauthorizedResponse()
@ApiForbiddenResponse()
@UseFilters(PrismaExceptionFilter)
@Controller('rooms')
export class RoomsController {
  constructor(private readonly service: RoomsService) {}

  @Get()
  @Permissions('rooms:read')
  @ApiOkResponse()
  findAll(@UserId() userId: number) {
    return this.service.findAll(userId);
  }

  @Post()
  @Permissions('rooms:create', 'words:read')
  @ApiCreatedResponse()
  @ApiNotFoundResponse()
  create(
    @Body() dto: CreateRoomDto,
    @UserPermissions() permissions: string[],
    @UserId() userId: number,
  ) {
    return this.service.create(dto, permissions, userId);
  }

  @Post('join')
  @Permissions('rooms:create')
  @ApiCreatedResponse()
  @ApiNotFoundResponse()
  @ApiConflictResponse()
  join(@Body() dto: JoinRoomDto, @UserId() userId: number) {
    return this.service.join(dto, userId);
  }

  @Get(':code')
  @Permissions('rooms:read')
  @ApiOkResponse()
  @ApiNotFoundResponse()
  state(@Param('code') code: string, @UserId() userId: number) {
    return this.service.state(code, userId);
  }

  @Patch(':code')
  @Permissions('rooms:update')
  @ApiOkResponse()
  @ApiConflictResponse()
  update(
    @Param('code') code: string,
    @Body() dto: UpdateRoomDto,
    @UserPermissions() permissions: string[],
    @UserId() userId: number,
  ) {
    return this.service.update(code, dto, permissions, userId);
  }

  @Post(':code/start')
  @Permissions('rooms:update', 'words:read')
  @ApiCreatedResponse()
  @ApiConflictResponse()
  start(@Param('code') code: string, @UserId() userId: number) {
    return this.service.start(code, userId);
  }

  @Post(':code/restart')
  @Permissions('rooms:update')
  @ApiCreatedResponse()
  @ApiConflictResponse()
  restart(@Param('code') code: string, @UserId() userId: number) {
    return this.service.restart(code, userId);
  }

  @Post(':code/answers')
  @Permissions('rooms:create')
  @ApiCreatedResponse()
  @ApiConflictResponse()
  answer(
    @Param('code') code: string,
    @Body() dto: CreateAnswerDto,
    @UserId() userId: number,
  ) {
    return this.service.answer(code, dto, userId);
  }

  @Post(':code/leave')
  @Permissions('rooms:create')
  @ApiCreatedResponse()
  leave(@Param('code') code: string, @UserId() userId: number) {
    return this.service.leave(code, userId);
  }

  @Post(':code/invite')
  @Permissions('rooms:create', 'friends:read')
  @ApiCreatedResponse()
  @ApiConflictResponse()
  invite(
    @Param('code') code: string,
    @Body() dto: InviteRoomDto,
    @UserId() userId: number,
  ) {
    return this.service.invite(code, dto.user_id, userId);
  }

  @Delete(':code/players/:userId')
  @Permissions('rooms:update')
  @ApiOkResponse()
  @ApiNotFoundResponse()
  kick(
    @Param('code') code: string,
    @Param('userId', ParseIntPipe, IdRangePipe) playerId: number,
    @UserId() userId: number,
  ) {
    return this.service.kick(code, playerId, userId);
  }
}
