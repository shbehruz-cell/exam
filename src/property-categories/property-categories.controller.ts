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
import { PropertyCategoriesService } from './property-categories.service';
import { CreatePropertyCategoryDto } from './dto/create-property-category.dto';
import { UpdatePropertyCategoryDto } from './dto/update-property-category.dto';
import { QueryPropertyCategoryDto } from './dto/query-property-category.dto';
import { Permissions } from '../common/decorators/permissions.decorator';
import { IdRangePipe } from '../common/pipes/id-range.pipe';
import { PrismaExceptionFilter } from '../common/filters/prisma-exception.filter';

@ApiTags('PropertyCategories')
@ApiBearerAuth()
@ApiUnauthorizedResponse()
@ApiForbiddenResponse()
@UseFilters(PrismaExceptionFilter)
@Controller('property-categories')
export class PropertyCategoriesController {
  constructor(private readonly service: PropertyCategoriesService) {}

  @Post()
  @Permissions('property-categories:create')
  @ApiCreatedResponse()
  create(@Body() dto: CreatePropertyCategoryDto) {
    return this.service.create(dto);
  }

  @Get()
  @Permissions('property-categories:read')
  @ApiOkResponse()
  findAll(@Query() query: QueryPropertyCategoryDto) {
    return this.service.findAll(query);
  }

  @Get(':id')
  @Permissions('property-categories:read')
  @ApiOkResponse()
  findOne(@Param('id', ParseIntPipe, IdRangePipe) id: number) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @Permissions('property-categories:update')
  @ApiOkResponse()
  update(
    @Param('id', ParseIntPipe, IdRangePipe) id: number,
    @Body() dto: UpdatePropertyCategoryDto,
  ) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @Permissions('property-categories:delete')
  @ApiOkResponse()
  remove(@Param('id', ParseIntPipe, IdRangePipe) id: number) {
    return this.service.remove(id);
  }
}
