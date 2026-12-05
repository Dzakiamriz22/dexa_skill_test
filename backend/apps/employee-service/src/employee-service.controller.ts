import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { EmployeeServiceService } from './employee-service.service';
import type {
  CreateEmployeePayload,
  UpdateEmployeePayload,
} from './employee-service.service';

@Controller()
export class EmployeeServiceController {
  constructor(private readonly employeeService: EmployeeServiceService) {}

  @MessagePattern('auth.validate_user')
  validateUser(@Payload() payload: { email: string; password: string }) {
    return this.employeeService.validateCredentials(
      payload.email,
      payload.password,
    );
  }

  @MessagePattern('employees.find_all')
  findAll(@Payload() payload: { search?: string; role?: string }) {
    return this.employeeService.findAll(payload || {});
  }

  @MessagePattern('employees.find_one')
  findOne(@Payload() payload: { id: number }) {
    return this.employeeService.findOne(payload.id);
  }

  @MessagePattern('employees.create')
  create(@Payload() payload: CreateEmployeePayload) {
    return this.employeeService.create(payload);
  }

  @MessagePattern('employees.update')
  update(@Payload() payload: { id: number; data: UpdateEmployeePayload }) {
    return this.employeeService.update(payload.id, payload.data);
  }

  @MessagePattern('employees.remove')
  remove(@Payload() payload: { id: number }) {
    return this.employeeService.remove(payload.id);
  }
}
