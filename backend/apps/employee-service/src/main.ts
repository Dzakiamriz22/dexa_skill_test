import 'dotenv/config';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { EmployeeServiceModule } from './employee-service.module';

async function bootstrap() {
  const host = process.env.EMPLOYEE_SERVICE_HOST || '127.0.0.1';
  const port = Number(process.env.EMPLOYEE_SERVICE_PORT) || 3001;

  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    EmployeeServiceModule,
    {
      transport: Transport.TCP,
      options: { host, port },
    },
  );

  await app.listen();
  Logger.log(
    `Employee Service listening on TCP ${host}:${port}`,
    'EmployeeService',
  );
}

void bootstrap();
