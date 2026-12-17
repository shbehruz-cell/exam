import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  Delete,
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
} from '@nestjs/swagger';
import { WordProgressService } from './word-progress.service';
import { CreateWordProgressDto } from './dto/create-word-progress.dto';
import { QueryWordProgressDto } from './dto/query-word-progress.dto';
import { Permissions } from '../common/decorators/permissions.decorator';
import { UserId } from '../common/decorators/user-id.decorator';
import { IdRangePipe } from '../common/pipes/id-range.pipe';
import { PrismaExceptionFilter } from '../common/filters/prisma-exception.filter';

@ApiTags('Word progress')
@ApiBearerAuth()
@ApiUnauthorizedResponse()
@ApiForbiddenResponse()
@UseFilters(PrismaExceptionFilter)
@Controller('word-progress')
export class WordProgressController {
  constructor(private readonly service: WordProgressService) {}

  @Post()
  @Permissions('word-progress:create')
  @ApiCreatedResponse()
  upsert(@UserId() userId: number, @Body() dto: CreateWordProgressDto) {
    return this.service.upsert(userId, dto);
  }

  @Get('summary')
  @Permissions('word-progress:read')
  @ApiOkResponse()
  summary(@UserId() userId: number) {
    return this.service.summary(userId);
  }

  @Get()
  @Permissions('word-progress:read')
  @ApiOkResponse()
  findAll(@UserId() userId: number, @Query() query: QueryWordProgressDto) {
    return this.service.findAll(userId, query);
  }

  @Delete(':word_id')
  @Permissions('word-progress:delete')
  @ApiOkResponse()
  remove(
    @UserId() userId: number,
    @Param('word_id', ParseIntPipe, IdRangePipe) wordId: number,
  ) {
    return this.service.remove(userId, wordId);
  }
}
