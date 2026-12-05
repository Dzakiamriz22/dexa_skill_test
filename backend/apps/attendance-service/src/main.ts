import 'dotenv/config';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { AttendanceServiceModule } from './attendance-service.module';

async function bootstrap() {
  const host = process.env.ATTENDANCE_SERVICE_HOST || '127.0.0.1';
  const port = Number(process.env.ATTENDANCE_SERVICE_PORT) || 3002;

  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    AttendanceServiceModule,
    {
      transport: Transport.TCP,
      options: { host, port },
    },
  );

  await app.listen();
  Logger.log(
    `Attendance Service listening on TCP ${host}:${port}`,
    'AttendanceService',
  );
}

void bootstrap();
