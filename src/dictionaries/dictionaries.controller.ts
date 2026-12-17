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
import { DictionariesService } from './dictionaries.service';
import { CreateDictionaryDto } from './dto/create-dictionary.dto';
import { UpdateDictionaryDto } from './dto/update-dictionary.dto';
import { QueryDictionaryDto } from './dto/query-dictionary.dto';
import { Permissions } from '../common/decorators/permissions.decorator';
import { UserPermissions } from '../common/decorators/user-permissions.decorator';
import { IdRangePipe } from '../common/pipes/id-range.pipe';
import { PrismaExceptionFilter } from '../common/filters/prisma-exception.filter';

@ApiTags('Dictionaries')
@ApiBearerAuth()
@ApiUnauthorizedResponse()
@ApiForbiddenResponse()
@UseFilters(PrismaExceptionFilter)
@Controller('dictionaries')
export class DictionariesController {
  constructor(private readonly service: DictionariesService) {}

  @Post()
  @Permissions('dictionaries:create')
  @ApiCreatedResponse()
  create(@Body() dto: CreateDictionaryDto) {
    return this.service.create(dto);
  }

  @Get()
  @Permissions('dictionaries:read')
  @ApiOkResponse()
  findAll(
    @Query() query: QueryDictionaryDto,
    @UserPermissions() permissions: string[],
  ) {
    return this.service.findAll(query, permissions);
  }

  @Get(':id')
  @Permissions('dictionaries:read')
  @ApiOkResponse()
  findOne(@Param('id', ParseIntPipe, IdRangePipe) id: number) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @Permissions('dictionaries:update')
  @ApiOkResponse()
  update(
    @Param('id', ParseIntPipe, IdRangePipe) id: number,
    @Body() dto: UpdateDictionaryDto,
  ) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @Permissions('dictionaries:delete')
  @ApiOkResponse()
  remove(@Param('id', ParseIntPipe, IdRangePipe) id: number) {
    return this.service.remove(id);
  }
}
