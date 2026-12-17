import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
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
import { ProfileService } from './profile.service';
import { QueryPasswordRequestDto } from './dto/query-password-request.dto';
import { UpdatePasswordRequestDto } from './dto/update-password-request.dto';
import { Permissions } from '../common/decorators/permissions.decorator';
import { UserId } from '../common/decorators/user-id.decorator';
import { IdRangePipe } from '../common/pipes/id-range.pipe';
import { PrismaExceptionFilter } from '../common/filters/prisma-exception.filter';

@ApiTags('Password requests')
@ApiBearerAuth()
@ApiUnauthorizedResponse()
@ApiForbiddenResponse()
@UseFilters(PrismaExceptionFilter)
@Controller('password-requests')
export class PasswordRequestsController {
  constructor(private readonly service: ProfileService) {}

  @Post()
  @Permissions('password-requests:create')
  @ApiCreatedResponse()
  create(@UserId() userId: number) {
    return this.service.createPasswordRequest(userId);
  }

  @Get()
  @Permissions('password-requests:read')
  @ApiOkResponse()
  findAll(@Query() query: QueryPasswordRequestDto) {
    return this.service.findPasswordRequests(query);
  }

  @Patch(':id')
  @Permissions('password-requests:update')
  @ApiOkResponse()
  update(
    @Param('id', ParseIntPipe, IdRangePipe) id: number,
    @Body() dto: UpdatePasswordRequestDto,
  ) {
    return this.service.updatePasswordRequest(id, dto);
  }
}
