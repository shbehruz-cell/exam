import {
  Controller,
  Get,
  Post,
  Body,
  Delete,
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
import { SearchHistoryService } from './search-history.service';
import { CreateSearchHistoryDto } from './dto/create-search-history.dto';
import { QuerySearchHistoryDto } from './dto/query-search-history.dto';
import { Permissions } from '../common/decorators/permissions.decorator';
import { UserId } from '../common/decorators/user-id.decorator';
import { PrismaExceptionFilter } from '../common/filters/prisma-exception.filter';

@ApiTags('Search history')
@ApiBearerAuth()
@ApiUnauthorizedResponse()
@ApiForbiddenResponse()
@UseFilters(PrismaExceptionFilter)
@Controller('search-history')
export class SearchHistoryController {
  constructor(private readonly service: SearchHistoryService) {}

  @Post()
  @Permissions('search-history:create')
  @ApiCreatedResponse()
  create(@UserId() userId: number, @Body() dto: CreateSearchHistoryDto) {
    return this.service.create(userId, dto);
  }

  @Get()
  @Permissions('search-history:read')
  @ApiOkResponse()
  findAll(@UserId() userId: number, @Query() query: QuerySearchHistoryDto) {
    return this.service.findAll(userId, query);
  }

  @Get('popular')
  @Permissions('search-history:read')
  @ApiOkResponse()
  popular(@Query() query: QuerySearchHistoryDto) {
    return this.service.popular(query);
  }

  @Delete()
  @Permissions('search-history:delete')
  @ApiOkResponse()
  clear(@UserId() userId: number, @Query() query: QuerySearchHistoryDto) {
    return this.service.clear(userId, query);
  }
}
