import { Controller, Get, Body, Patch, UseFilters } from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOkResponse,
  ApiUnauthorizedResponse,
  ApiForbiddenResponse,
} from '@nestjs/swagger';
import { ProfileService } from './profile.service';
import { UpdateSettingsDto } from './dto/update-settings.dto';
import { Permissions } from '../common/decorators/permissions.decorator';
import { UserId } from '../common/decorators/user-id.decorator';
import { PrismaExceptionFilter } from '../common/filters/prisma-exception.filter';

@ApiTags('Profile')
@ApiBearerAuth()
@ApiUnauthorizedResponse()
@ApiForbiddenResponse()
@UseFilters(PrismaExceptionFilter)
@Controller('profile')
export class ProfileController {
  constructor(private readonly service: ProfileService) {}

  @Get()
  @Permissions('profile:read')
  @ApiOkResponse()
  findOne(@UserId() userId: number) {
    return this.service.findOne(userId);
  }

  @Patch('settings')
  @Permissions('profile:update')
  @ApiOkResponse()
  updateSettings(@UserId() userId: number, @Body() dto: UpdateSettingsDto) {
    return this.service.updateSettings(userId, dto);
  }
}
