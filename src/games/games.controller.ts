import { Controller, Get, Post, Body, Query, UseFilters } from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiUnauthorizedResponse,
  ApiForbiddenResponse,
} from '@nestjs/swagger';
import { GamesService } from './games.service';
import { QueryGameWordsDto } from './dto/query-game-words.dto';
import { QueryGameStatsDto } from './dto/query-game-stats.dto';
import { CreateGameResultDto } from './dto/create-game-result.dto';
import { Permissions } from '../common/decorators/permissions.decorator';
import { UserPermissions } from '../common/decorators/user-permissions.decorator';
import { UserId } from '../common/decorators/user-id.decorator';
import { PrismaExceptionFilter } from '../common/filters/prisma-exception.filter';

@ApiTags('Games')
@ApiBearerAuth()
@ApiUnauthorizedResponse()
@ApiForbiddenResponse()
@UseFilters(PrismaExceptionFilter)
@Controller('games')
export class GamesController {
  constructor(private readonly service: GamesService) {}

  @Get('words')
  @Permissions('games:read', 'words:read')
  @ApiOkResponse()
  words(
    @Query() query: QueryGameWordsDto,
    @UserPermissions() permissions: string[],
    @UserId() userId: number,
  ) {
    return this.service.words(query, permissions, userId);
  }

  @Get('stats')
  @Permissions('games:read')
  @ApiOkResponse()
  stats(@Query() query: QueryGameStatsDto, @UserId() userId: number) {
    return this.service.stats(query, userId);
  }

  @Post('results')
  @Permissions('games:create')
  @ApiCreatedResponse()
  create(
    @Body() dto: CreateGameResultDto,
    @UserPermissions() permissions: string[],
    @UserId() userId: number,
  ) {
    return this.service.create(dto, permissions, userId);
  }
}
