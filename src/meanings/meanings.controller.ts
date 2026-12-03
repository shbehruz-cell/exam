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
import { MeaningsService } from './meanings.service';
import { CreateMeaningDto } from './dto/create-meaning.dto';
import { UpdateMeaningDto } from './dto/update-meaning.dto';
import { QueryMeaningDto } from './dto/query-meaning.dto';
import { Permissions } from '../common/decorators/permissions.decorator';
import { IdRangePipe } from '../common/pipes/id-range.pipe';
import { PrismaExceptionFilter } from '../common/filters/prisma-exception.filter';

@ApiTags('Meanings')
@ApiBearerAuth()
@ApiUnauthorizedResponse()
@ApiForbiddenResponse()
@UseFilters(PrismaExceptionFilter)
@Controller('meanings')
export class MeaningsController {
  constructor(private readonly service: MeaningsService) {}

  @Post()
  @Permissions('meanings:create')
  @ApiCreatedResponse()
  create(@Body() dto: CreateMeaningDto) {
    return this.service.create(dto);
  }

  @Get()
  @Permissions('meanings:read')
  @ApiOkResponse()
  findAll(@Query() query: QueryMeaningDto) {
    return this.service.findAll(query);
  }

  @Get(':id')
  @Permissions('meanings:read')
  @ApiOkResponse()
  findOne(@Param('id', ParseIntPipe, IdRangePipe) id: number) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @Permissions('meanings:update')
  @ApiOkResponse()
  update(
    @Param('id', ParseIntPipe, IdRangePipe) id: number,
    @Body() dto: UpdateMeaningDto,
  ) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @Permissions('meanings:delete')
  @ApiOkResponse()
  remove(@Param('id', ParseIntPipe, IdRangePipe) id: number) {
    return this.service.remove(id);
  }
}
