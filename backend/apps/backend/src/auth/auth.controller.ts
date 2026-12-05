import {
  Body,
  Controller,
  Get,
  Inject,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ClientProxy } from '@nestjs/microservices';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';
import { sendRpc } from '../common/rpc.helper';
import { JwtAuthGuard } from './jwt-auth.guard';
import type { AuthenticatedUser, UserRole } from './jwt.strategy';

interface ValidatedUser {
  id: number;
  employee_code: string;
  name: string;
  email: string;
  position: string;
  department: string;
  role: UserRole;
  is_active: number;
}

class LoginDto {
  @IsEmail({}, { message: 'Format email tidak valid.' })
  email: string;

  @IsString()
  @IsNotEmpty({ message: 'Password wajib diisi.' })
  password: string;
}

@Controller('auth')
export class AuthController {
  constructor(
    @Inject('EMPLOYEE_SERVICE') private readonly employeeClient: ClientProxy,
    private readonly jwtService: JwtService,
  ) {}

  @Post('login')
  async login(@Body() dto: LoginDto) {
    const user = await sendRpc<ValidatedUser>(
      this.employeeClient,
      'auth.validate_user',
      dto,
    );
    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      email: user.email,
      name: user.name,
      employee_code: user.employee_code,
      role: user.role,
    });
    return { access_token: accessToken, user };
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  me(@Req() req: { user: AuthenticatedUser }) {
    return sendRpc(this.employeeClient, 'employees.find_one', {
      id: req.user.id,
    });
  }
}
