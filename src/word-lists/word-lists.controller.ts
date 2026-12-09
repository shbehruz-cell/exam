import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  UseFilters,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiUnauthorizedResponse,
  ApiForbiddenResponse,
} from '@nestjs/swagger';
import { WordListsService } from './word-lists.service';
import { CreateWordListDto } from './dto/create-word-list.dto';
import { UpdateWordListDto } from './dto/update-word-list.dto';
import { QueryWordListDto } from './dto/query-word-list.dto';
import { Permissions } from '../common/decorators/permissions.decorator';
import { UserId } from '../common/decorators/user-id.decorator';
import { IdRangePipe } from '../common/pipes/id-range.pipe';
import { PrismaExceptionFilter } from '../common/filters/prisma-exception.filter';

@ApiTags('Word lists')
@ApiBearerAuth()
@ApiUnauthorizedResponse()
@ApiForbiddenResponse()
@UseFilters(PrismaExceptionFilter)
@Controller('word-lists')
export class WordListsController {
  constructor(private readonly service: WordListsService) {}

  @Post()
  @Permissions('word-lists:create')
  @ApiCreatedResponse()
  create(@UserId() userId: number, @Body() dto: CreateWordListDto) {
    return this.service.create(userId, dto);
  }

  @Get()
  @Permissions('word-lists:read')
  @ApiOkResponse()
  findAll(@UserId() userId: number, @Query() query: QueryWordListDto) {
    return this.service.findAll(userId, query);
  }

  @Get(':id')
  @Permissions('word-lists:read')
  @ApiOkResponse()
  findOne(
    @UserId() userId: number,
    @Param('id', ParseIntPipe, IdRangePipe) id: number,
  ) {
    return this.service.findOne(userId, id);
  }

  @Patch(':id')
  @Permissions('word-lists:update')
  @ApiOkResponse()
  update(
    @UserId() userId: number,
    @Param('id', ParseIntPipe, IdRangePipe) id: number,
    @Body() dto: UpdateWordListDto,
  ) {
    return this.service.update(userId, id, dto);
  }

  @Delete(':id')
  @Permissions('word-lists:delete')
  @ApiOkResponse()
  remove(
    @UserId() userId: number,
    @Param('id', ParseIntPipe, IdRangePipe) id: number,
  ) {
    return this.service.remove(userId, id);
  }
}
