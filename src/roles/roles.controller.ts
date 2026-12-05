import { IdRangePipe } from '../common/pipes/id-range.pipe';
import { PrismaExceptionFilter } from '../common/filters/prisma-exception.filter';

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
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiUnauthorizedResponse,
  ApiForbiddenResponse,
} from '@nestjs/swagger';
import { RolesService } from './roles.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { AssignPermissionDto } from './dto/assign-permission.dto';
import { Permissions } from '../common/decorators/permissions.decorator';

@ApiTags('Roles')
@ApiBearerAuth()
@ApiUnauthorizedResponse()
@ApiForbiddenResponse()
@UseFilters(PrismaExceptionFilter)
@Controller('roles')
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Post()
  @Permissions('roles:create')
  @ApiCreatedResponse()
  create(@Body() dto: CreateRoleDto) {
    return this.rolesService.create(dto);
  }

  @Get()
  @Permissions('roles:read')
  @ApiOkResponse()
  findAll() {
    return this.rolesService.findAll();
  }

  @Get(':id')
  @Permissions('roles:read')
  @ApiOkResponse()
  findOne(@Param('id', ParseIntPipe, IdRangePipe) id: number) {
    return this.rolesService.findOne(id);
  }

  @Patch(':id')
  @Permissions('roles:update')
  @ApiOkResponse()
  update(
    @Param('id', ParseIntPipe, IdRangePipe) id: number,
    @Body() dto: UpdateRoleDto,
  ) {
    return this.rolesService.update(id, dto);
  }

  @Delete(':id')
  @Permissions('roles:delete')
  @ApiOkResponse()
  remove(@Param('id', ParseIntPipe, IdRangePipe) id: number) {
    return this.rolesService.remove(id);
  }

  @Post(':id/permissions')
  @Permissions('roles:assign-permission')
  @ApiCreatedResponse()
  assignPermission(
    @Param('id', ParseIntPipe, IdRangePipe) id: number,
    @Body() dto: AssignPermissionDto,
  ) {
    return this.rolesService.assignPermission(id, dto);
  }

  @Get(':id/permissions')
  @Permissions('roles:read')
  @ApiOkResponse()
  getPermissions(@Param('id', ParseIntPipe, IdRangePipe) id: number) {
    return this.rolesService.getPermissions(id);
  }

  @Delete(':id/permissions/:permissionId')
  @Permissions('roles:assign-permission')
  @ApiOkResponse()
  removePermission(
    @Param('id', ParseIntPipe, IdRangePipe) id: number,
    @Param('permissionId', ParseIntPipe, IdRangePipe) permissionId: number,
  ) {
    return this.rolesService.removePermission(id, permissionId);
  }
}
