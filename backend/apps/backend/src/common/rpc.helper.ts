import { HttpException, HttpStatus } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom, TimeoutError } from 'rxjs';
import { catchError, timeout } from 'rxjs/operators';

interface RpcErrorShape {
  statusCode?: number;
  message?: string;
  code?: string;
  error?: {
    statusCode?: number;
    message?: string;
  };
}

export async function sendRpc<T = unknown>(
  client: ClientProxy,
  pattern: string,
  payload: unknown = {},
): Promise<T> {
  return firstValueFrom(
    client.send<T>(pattern, payload).pipe(
      timeout(5000),
      catchError((err: unknown) => {
        if (err instanceof TimeoutError) {
          throw new HttpException(
            {
              statusCode: HttpStatus.SERVICE_UNAVAILABLE,
              message: 'Microservice tidak merespons (timeout).',
            },
            HttpStatus.SERVICE_UNAVAILABLE,
          );
        }

        const rpcErr = (err ?? {}) as RpcErrorShape;
        if (rpcErr.code === 'ECONNREFUSED') {
          throw new HttpException(
            {
              statusCode: HttpStatus.SERVICE_UNAVAILABLE,
              message: 'Microservice sedang tidak tersedia.',
            },
            HttpStatus.SERVICE_UNAVAILABLE,
          );
        }

        const inner = rpcErr.error ?? rpcErr;
        const statusCode =
          typeof inner?.statusCode === 'number'
            ? inner.statusCode
            : HttpStatus.INTERNAL_SERVER_ERROR;
        const message = inner?.message || 'Gagal menghubungi microservice.';

        throw new HttpException({ statusCode, message }, statusCode);
      }),
    ),
  );
}
