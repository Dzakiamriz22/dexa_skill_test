import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import type { AuthenticatedUser } from '../auth/jwt.strategy';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { sendRpc } from '../common/rpc.helper';
import { CreateEmployeeDto, UpdateEmployeeDto } from './dto/employee.dto';

@Controller('employees')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('HRD_ADMIN')
export class EmployeesController {
  constructor(
    @Inject('EMPLOYEE_SERVICE') private readonly employeeClient: ClientProxy,
  ) {}

  @Get()
  findAll(@Query('search') search?: string, @Query('role') role?: string) {
    return sendRpc(this.employeeClient, 'employees.find_all', { search, role });
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return sendRpc(this.employeeClient, 'employees.find_one', { id });
  }

  @Post()
  create(@Body() dto: CreateEmployeeDto) {
    return sendRpc(this.employeeClient, 'employees.create', dto);
  }

  @Put(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateEmployeeDto,
  ) {
    return sendRpc(this.employeeClient, 'employees.update', { id, data: dto });
  }

  @Delete(':id')
  remove(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: { user: AuthenticatedUser },
  ) {
    if (id === req.user.id) {
      throw new BadRequestException('Tidak dapat menghapus akun sendiri.');
    }
    return sendRpc(this.employeeClient, 'employees.remove', { id });
  }
}
