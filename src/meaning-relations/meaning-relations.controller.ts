import {
  Controller,
  Get,
  Post,
  Body,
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
import { MeaningRelationsService } from './meaning-relations.service';
import { CreateMeaningRelationDto } from './dto/create-meaning-relation.dto';
import { Permissions } from '../common/decorators/permissions.decorator';
import { IdRangePipe } from '../common/pipes/id-range.pipe';
import { PrismaExceptionFilter } from '../common/filters/prisma-exception.filter';

@ApiTags('Meaning relations')
@ApiBearerAuth()
@ApiUnauthorizedResponse()
@ApiForbiddenResponse()
@UseFilters(PrismaExceptionFilter)
@Controller()
export class MeaningRelationsController {
  constructor(private readonly service: MeaningRelationsService) {}

  @Get('thesaurus/:word_id')
  @Permissions('meaning-relations:read')
  @ApiOkResponse()
  thesaurus(@Param('word_id', ParseIntPipe, IdRangePipe) wordId: number) {
    return this.service.thesaurus(wordId);
  }

  @Post('meaning-relations')
  @Permissions('meaning-relations:create')
  @ApiCreatedResponse()
  create(@Body() dto: CreateMeaningRelationDto) {
    return this.service.create(dto);
  }

  @Delete('meaning-relations/:id')
  @Permissions('meaning-relations:delete')
  @ApiOkResponse()
  remove(@Param('id', ParseIntPipe, IdRangePipe) id: number) {
    return this.service.remove(id);
  }
}
