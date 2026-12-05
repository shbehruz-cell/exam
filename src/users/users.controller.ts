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
  HttpCode,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiUnauthorizedResponse,
  ApiForbiddenResponse,
} from '@nestjs/swagger';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { AssignRoleDto } from './dto/assign-role.dto';
import { AssignUserPermissionDto } from './dto/assign-user-permission.dto';
import { Permissions } from '../common/decorators/permissions.decorator';

@ApiTags('Users')
@ApiBearerAuth()
@ApiUnauthorizedResponse()
@ApiForbiddenResponse()
@UseFilters(PrismaExceptionFilter)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @Permissions('users:create')
  @ApiCreatedResponse()
  create(@Body() dto: CreateUserDto) {
    return this.usersService.create(dto);
  }

  @Get()
  @Permissions('users:read')
  @ApiOkResponse()
  findAll() {
    return this.usersService.findAll();
  }

  @Get(':id')
  @Permissions('users:read')
  @ApiOkResponse()
  findOne(@Param('id', ParseIntPipe, IdRangePipe) id: number) {
    return this.usersService.findOne(id);
  }

  @Patch(':id')
  @Permissions('users:update')
  @ApiOkResponse()
  update(
    @Param('id', ParseIntPipe, IdRangePipe) id: number,
    @Body() dto: UpdateUserDto,
  ) {
    return this.usersService.update(id, dto);
  }

  @Delete(':id')
  @Permissions('users:delete')
  @ApiOkResponse()
  remove(@Param('id', ParseIntPipe, IdRangePipe) id: number) {
    return this.usersService.remove(id);
  }

  @Post(':id/roles')
  @Permissions('users:assign-role')
  @ApiCreatedResponse()
  assignRole(
    @Param('id', ParseIntPipe, IdRangePipe) id: number,
    @Body() dto: AssignRoleDto,
  ) {
    return this.usersService.assignRole(id, dto);
  }

  @Get(':id/roles')
  @Permissions('users:read')
  @ApiOkResponse()
  getRoles(@Param('id', ParseIntPipe, IdRangePipe) id: number) {
    return this.usersService.getRoles(id);
  }

  @Delete(':id/roles/:roleId')
  @Permissions('users:assign-role')
  @ApiOkResponse()
  removeRole(
    @Param('id', ParseIntPipe, IdRangePipe) id: number,
    @Param('roleId', ParseIntPipe, IdRangePipe) roleId: number,
  ) {
    return this.usersService.removeRole(id, roleId);
  }

  @Post(':id/permissions')
  @HttpCode(200)
  @Permissions('users:assign-permission')
  @ApiOkResponse()
  assignPermission(
    @Param('id', ParseIntPipe, IdRangePipe) id: number,
    @Body() dto: AssignUserPermissionDto,
  ) {
    return this.usersService.assignPermission(id, dto);
  }

  @Get(':id/permissions')
  @Permissions('users:read')
  @ApiOkResponse()
  getPermissions(@Param('id', ParseIntPipe, IdRangePipe) id: number) {
    return this.usersService.getPermissions(id);
  }

  @Delete(':id/permissions/:permissionId')
  @Permissions('users:assign-permission')
  @ApiOkResponse()
  removePermission(
    @Param('id', ParseIntPipe, IdRangePipe) id: number,
    @Param('permissionId', ParseIntPipe, IdRangePipe) permissionId: number,
  ) {
    return this.usersService.removePermission(id, permissionId);
  }
}
