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
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiTags,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiUnauthorizedResponse,
  ApiForbiddenResponse,
  ApiConsumes,
} from '@nestjs/swagger';
import { PronunciationsService } from './pronunciations.service';
import { CreatePronunciationDto } from './dto/create-pronunciation.dto';
import { UpdatePronunciationDto } from './dto/update-pronunciation.dto';
import { QueryPronunciationDto } from './dto/query-pronunciation.dto';
import { Permissions } from '../common/decorators/permissions.decorator';
import { IdRangePipe } from '../common/pipes/id-range.pipe';
import { PrismaExceptionFilter } from '../common/filters/prisma-exception.filter';
import type { IAudioFile } from './pronunciations.service';

@ApiTags('Pronunciations')
@ApiBearerAuth()
@ApiUnauthorizedResponse()
@ApiForbiddenResponse()
@UseFilters(PrismaExceptionFilter)
@Controller('pronunciations')
export class PronunciationsController {
  constructor(private readonly service: PronunciationsService) {}

  @Post()
  @Permissions('pronunciations:create')
  @ApiCreatedResponse()
  create(@Body() dto: CreatePronunciationDto) {
    return this.service.create(dto);
  }

  @Post('audio')
  @Permissions('pronunciations:create')
  @ApiConsumes('multipart/form-data')
  @ApiCreatedResponse()
  @UseInterceptors(
    FileInterceptor('file', { limits: { fileSize: 5 * 1024 * 1024 } }),
  )
  uploadAudio(@UploadedFile() file?: IAudioFile) {
    if (!file) throw new BadRequestException('audio fayl tanlanmagan');
    return this.service.uploadAudio(file);
  }

  @Get()
  @Permissions('pronunciations:read')
  @ApiOkResponse()
  findAll(@Query() query: QueryPronunciationDto) {
    return this.service.findAll(query);
  }

  @Get(':id')
  @Permissions('pronunciations:read')
  @ApiOkResponse()
  findOne(@Param('id', ParseIntPipe, IdRangePipe) id: number) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @Permissions('pronunciations:update')
  @ApiOkResponse()
  update(
    @Param('id', ParseIntPipe, IdRangePipe) id: number,
    @Body() dto: UpdatePronunciationDto,
  ) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @Permissions('pronunciations:delete')
  @ApiOkResponse()
  remove(@Param('id', ParseIntPipe, IdRangePipe) id: number) {
    return this.service.remove(id);
  }
}
