import { Controller, Get, Query, UseFilters } from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOkResponse,
  ApiUnauthorizedResponse,
  ApiForbiddenResponse,
} from '@nestjs/swagger';
import { ExploreService } from './explore.service';
import { QueryExploreWordsDto } from './dto/query-explore-words.dto';
import {
  QueryExploreDto,
  QueryExploreSimilarDto,
} from './dto/query-explore.dto';
import { Permissions } from '../common/decorators/permissions.decorator';
import { UserPermissions } from '../common/decorators/user-permissions.decorator';
import { UserId } from '../common/decorators/user-id.decorator';
import { PrismaExceptionFilter } from '../common/filters/prisma-exception.filter';

@ApiTags('Explore')
@ApiBearerAuth()
@ApiUnauthorizedResponse()
@ApiForbiddenResponse()
@UseFilters(PrismaExceptionFilter)
@Controller('explore')
export class ExploreController {
  constructor(private readonly service: ExploreService) {}

  @Get('words')
  @Permissions('words:read')
  @ApiOkResponse()
  findWords(
    @Query() query: QueryExploreWordsDto,
    @UserPermissions() permissions: string[],
    @UserId() userId: number,
  ) {
    return this.service.findWords(query, permissions, userId);
  }

  @Get('word-of-day')
  @Permissions('words:read')
  @ApiOkResponse()
  wordOfDay(
    @Query() query: QueryExploreDto,
    @UserPermissions() permissions: string[],
  ) {
    return this.service.wordOfDay(query, permissions);
  }

  @Get('random')
  @Permissions('words:read')
  @ApiOkResponse()
  random(
    @Query() query: QueryExploreDto,
    @UserPermissions() permissions: string[],
  ) {
    return this.service.random(query, permissions);
  }

  @Get('similar')
  @Permissions('words:read')
  @ApiOkResponse()
  similar(
    @Query() query: QueryExploreSimilarDto,
    @UserPermissions() permissions: string[],
  ) {
    return this.service.similar(query, permissions);
  }
}
