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
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiUnauthorizedResponse,
  ApiForbiddenResponse,
} from '@nestjs/swagger';
import { WordListCategoriesService } from './word-list-categories.service';
import { CreateWordListCategoryDto } from './dto/create-word-list-category.dto';
import { UpdateWordListCategoryDto } from './dto/update-word-list-category.dto';
import { Permissions } from '../common/decorators/permissions.decorator';
import { UserId } from '../common/decorators/user-id.decorator';
import { IdRangePipe } from '../common/pipes/id-range.pipe';
import { PrismaExceptionFilter } from '../common/filters/prisma-exception.filter';

@ApiTags('Word list categories')
@ApiBearerAuth()
@ApiUnauthorizedResponse()
@ApiForbiddenResponse()
@UseFilters(PrismaExceptionFilter)
@Controller('word-list-categories')
export class WordListCategoriesController {
  constructor(private readonly service: WordListCategoriesService) {}

  @Post()
  @Permissions('word-list-categories:create')
  @ApiCreatedResponse()
  create(@UserId() userId: number, @Body() dto: CreateWordListCategoryDto) {
    return this.service.create(userId, dto);
  }

  @Get()
  @Permissions('word-list-categories:read')
  @ApiOkResponse()
  findAll(@UserId() userId: number) {
    return this.service.findAll(userId);
  }

  @Get(':id')
  @Permissions('word-list-categories:read')
  @ApiOkResponse()
  findOne(
    @UserId() userId: number,
    @Param('id', ParseIntPipe, IdRangePipe) id: number,
  ) {
    return this.service.findOne(userId, id);
  }

  @Patch(':id')
  @Permissions('word-list-categories:update')
  @ApiOkResponse()
  update(
    @UserId() userId: number,
    @Param('id', ParseIntPipe, IdRangePipe) id: number,
    @Body() dto: UpdateWordListCategoryDto,
  ) {
    return this.service.update(userId, id, dto);
  }

  @Delete(':id')
  @Permissions('word-list-categories:delete')
  @ApiOkResponse()
  remove(
    @UserId() userId: number,
    @Param('id', ParseIntPipe, IdRangePipe) id: number,
  ) {
    return this.service.remove(userId, id);
  }
}
