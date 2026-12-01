import {
  Body, Controller, ForbiddenException, Get, NotFoundException,
  Param, ParseIntPipe, Patch, UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { CurrentUser } from '../auth/current-user.decorator';
import { Role, User } from './user.entity';
import { UsersService } from './users.service';
import { UpdateRoleDto } from './dto/update-role.dto';

@ApiTags('users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Roles(Role.ADMIN)
  @Get()
  findAll() {
    return this.users.findAll();
  }

  // Hariutsagch songoh jagsaalt (id, name). :id-aas umnu baih yostoi
  @Get('assignees')
  assignees() {
    return this.users.findAssignees();
  }

  @Get(':id')
  async findOne(@CurrentUser() me: User, @Param('id', ParseIntPipe) id: number) {
    if (me.role !== Role.ADMIN && me.id !== id) throw new ForbiddenException();
    const user = await this.users.findById(id);
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  @Roles(Role.ADMIN)
  @Patch(':id/role')
  updateRole(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateRoleDto) {
    return this.users.updateRole(id, dto.role);
  }
}