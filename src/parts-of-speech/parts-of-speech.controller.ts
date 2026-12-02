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
import { PartsOfSpeechService } from './parts-of-speech.service';
import { CreatePartsOfSpeechDto } from './dto/create-parts-of-speech.dto';
import { UpdatePartsOfSpeechDto } from './dto/update-parts-of-speech.dto';
import { QueryPartsOfSpeechDto } from './dto/query-parts-of-speech.dto';
import { AssignPropertyCategoryDto } from './dto/assign-property-category.dto';
import { Permissions } from '../common/decorators/permissions.decorator';
import { IdRangePipe } from '../common/pipes/id-range.pipe';
import { PrismaExceptionFilter } from '../common/filters/prisma-exception.filter';

@ApiTags('PartsOfSpeech')
@ApiBearerAuth()
@ApiUnauthorizedResponse()
@ApiForbiddenResponse()
@UseFilters(PrismaExceptionFilter)
@Controller('parts-of-speech')
export class PartsOfSpeechController {
  constructor(private readonly service: PartsOfSpeechService) {}

  @Post()
  @Permissions('parts-of-speech:create')
  @ApiCreatedResponse()
  create(@Body() dto: CreatePartsOfSpeechDto) {
    return this.service.create(dto);
  }

  @Get()
  @Permissions('parts-of-speech:read')
  @ApiOkResponse()
  findAll(@Query() query: QueryPartsOfSpeechDto) {
    return this.service.findAll(query);
  }

  @Get(':id')
  @Permissions('parts-of-speech:read')
  @ApiOkResponse()
  findOne(@Param('id', ParseIntPipe, IdRangePipe) id: number) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @Permissions('parts-of-speech:update')
  @ApiOkResponse()
  update(
    @Param('id', ParseIntPipe, IdRangePipe) id: number,
    @Body() dto: UpdatePartsOfSpeechDto,
  ) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @Permissions('parts-of-speech:delete')
  @ApiOkResponse()
  remove(@Param('id', ParseIntPipe, IdRangePipe) id: number) {
    return this.service.remove(id);
  }

  @Post(':id/property-categories')
  @Permissions('parts-of-speech:assign-property-category')
  @ApiCreatedResponse()
  assignPropertyCategory(
    @Param('id', ParseIntPipe, IdRangePipe) id: number,
    @Body() dto: AssignPropertyCategoryDto,
  ) {
    return this.service.assignPropertyCategory(id, dto);
  }

  @Get(':id/property-categories')
  @Permissions('parts-of-speech:read')
  @ApiOkResponse()
  getPropertyCategories(@Param('id', ParseIntPipe, IdRangePipe) id: number) {
    return this.service.getPropertyCategories(id);
  }

  @Delete(':id/property-categories/:propertyCategoryId')
  @Permissions('parts-of-speech:assign-property-category')
  @ApiOkResponse()
  removePropertyCategory(
    @Param('id', ParseIntPipe, IdRangePipe) id: number,
    @Param('propertyCategoryId', ParseIntPipe, IdRangePipe)
    propertyCategoryId: number,
  ) {
    return this.service.removePropertyCategory(id, propertyCategoryId);
  }
}
