import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { PassportModule } from '@nestjs/passport';
import type { StringValue } from 'ms';
import { AuthController } from './auth/auth.controller';
import { JwtStrategy } from './auth/jwt.strategy';
import { EmployeesController } from './employees/employees.controller';

@Module({
  imports: [
    PassportModule,
    JwtModule.registerAsync({
      useFactory: () => ({
        secret: process.env.JWT_SECRET || 'dexa-wfh-super-secret-key',
        signOptions: {
          expiresIn: (process.env.JWT_EXPIRES_IN || '8h') as StringValue,
        },
      }),
    }),
    ClientsModule.registerAsync([
      {
        name: 'EMPLOYEE_SERVICE',
        useFactory: () => ({
          transport: Transport.TCP,
          options: {
            host: process.env.EMPLOYEE_SERVICE_HOST || '127.0.0.1',
            port: Number(process.env.EMPLOYEE_SERVICE_PORT) || 3001,
          },
        }),
      },
      {
        name: 'ATTENDANCE_SERVICE',
        useFactory: () => ({
          transport: Transport.TCP,
          options: {
            host: process.env.ATTENDANCE_SERVICE_HOST || '127.0.0.1',
            port: Number(process.env.ATTENDANCE_SERVICE_PORT) || 3002,
          },
        }),
      },
    ]),
  ],
  controllers: [AuthController, EmployeesController],
  providers: [JwtStrategy],
})
export class AppModule {}
