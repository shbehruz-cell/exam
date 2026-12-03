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
import { ExamplesService } from './examples.service';
import { CreateExampleDto } from './dto/create-example.dto';
import { UpdateExampleDto } from './dto/update-example.dto';
import { QueryExampleDto } from './dto/query-example.dto';
import { Permissions } from '../common/decorators/permissions.decorator';
import { IdRangePipe } from '../common/pipes/id-range.pipe';
import { PrismaExceptionFilter } from '../common/filters/prisma-exception.filter';

@ApiTags('Examples')
@ApiBearerAuth()
@ApiUnauthorizedResponse()
@ApiForbiddenResponse()
@UseFilters(PrismaExceptionFilter)
@Controller('examples')
export class ExamplesController {
  constructor(private readonly service: ExamplesService) {}

  @Post()
  @Permissions('examples:create')
  @ApiCreatedResponse()
  create(@Body() dto: CreateExampleDto) {
    return this.service.create(dto);
  }

  @Get()
  @Permissions('examples:read')
  @ApiOkResponse()
  findAll(@Query() query: QueryExampleDto) {
    return this.service.findAll(query);
  }

  @Get(':id')
  @Permissions('examples:read')
  @ApiOkResponse()
  findOne(@Param('id', ParseIntPipe, IdRangePipe) id: number) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @Permissions('examples:update')
  @ApiOkResponse()
  update(
    @Param('id', ParseIntPipe, IdRangePipe) id: number,
    @Body() dto: UpdateExampleDto,
  ) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @Permissions('examples:delete')
  @ApiOkResponse()
  remove(@Param('id', ParseIntPipe, IdRangePipe) id: number) {
    return this.service.remove(id);
  }
}
