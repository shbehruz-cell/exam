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
import { PronunciationCategoriesService } from './pronunciation-categories.service';
import { CreatePronunciationCategoryDto } from './dto/create-pronunciation-category.dto';
import { UpdatePronunciationCategoryDto } from './dto/update-pronunciation-category.dto';
import { QueryPronunciationCategoryDto } from './dto/query-pronunciation-category.dto';
import { Permissions } from '../common/decorators/permissions.decorator';
import { IdRangePipe } from '../common/pipes/id-range.pipe';
import { PrismaExceptionFilter } from '../common/filters/prisma-exception.filter';

@ApiTags('PronunciationCategories')
@ApiBearerAuth()
@ApiUnauthorizedResponse()
@ApiForbiddenResponse()
@UseFilters(PrismaExceptionFilter)
@Controller('pronunciation-categories')
export class PronunciationCategoriesController {
  constructor(private readonly service: PronunciationCategoriesService) {}

  @Post()
  @Permissions('pronunciation-categories:create')
  @ApiCreatedResponse()
  create(@Body() dto: CreatePronunciationCategoryDto) {
    return this.service.create(dto);
  }

  @Get()
  @Permissions('pronunciation-categories:read')
  @ApiOkResponse()
  findAll(@Query() query: QueryPronunciationCategoryDto) {
    return this.service.findAll(query);
  }

  @Get(':id')
  @Permissions('pronunciation-categories:read')
  @ApiOkResponse()
  findOne(@Param('id', ParseIntPipe, IdRangePipe) id: number) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @Permissions('pronunciation-categories:update')
  @ApiOkResponse()
  update(
    @Param('id', ParseIntPipe, IdRangePipe) id: number,
    @Body() dto: UpdatePronunciationCategoryDto,
  ) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @Permissions('pronunciation-categories:delete')
  @ApiOkResponse()
  remove(@Param('id', ParseIntPipe, IdRangePipe) id: number) {
    return this.service.remove(id);
  }
}
