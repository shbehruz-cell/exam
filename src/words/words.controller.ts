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
import { WordsService } from './words.service';
import { CreateWordDto } from './dto/create-word.dto';
import { UpdateWordDto } from './dto/update-word.dto';
import { QueryWordDto } from './dto/query-word.dto';
import { Permissions } from '../common/decorators/permissions.decorator';
import { IdRangePipe } from '../common/pipes/id-range.pipe';
import { PrismaExceptionFilter } from '../common/filters/prisma-exception.filter';

@ApiTags('Words')
@ApiBearerAuth()
@ApiUnauthorizedResponse()
@ApiForbiddenResponse()
@UseFilters(PrismaExceptionFilter)
@Controller('words')
export class WordsController {
  constructor(private readonly service: WordsService) {}

  @Post()
  @Permissions('words:create')
  @ApiCreatedResponse()
  create(@Body() dto: CreateWordDto) {
    return this.service.create(dto);
  }

  @Get()
  @Permissions('words:read')
  @ApiOkResponse()
  findAll(@Query() query: QueryWordDto) {
    return this.service.findAll(query);
  }

  @Get(':id')
  @Permissions('words:read')
  @ApiOkResponse()
  findOne(@Param('id', ParseIntPipe, IdRangePipe) id: number) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @Permissions('words:update')
  @ApiOkResponse()
  update(
    @Param('id', ParseIntPipe, IdRangePipe) id: number,
    @Body() dto: UpdateWordDto,
  ) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @Permissions('words:delete')
  @ApiOkResponse()
  remove(@Param('id', ParseIntPipe, IdRangePipe) id: number) {
    return this.service.remove(id);
  }
}
