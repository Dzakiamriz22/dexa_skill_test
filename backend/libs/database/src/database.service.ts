import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import * as mysql from 'mysql2/promise';

@Injectable()
export class DatabaseService implements OnModuleDestroy {
    private readonly logger = new Logger(DatabaseService.name);
    private readonly pool: mysql.Pool;

    constructor() {
        this.pool = mysql.createPool({
            host: process.env.DB_HOST || 'localhost',
            port: Number(process.env.DB_PORT) || 3306,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME,
            waitForConnections: true,
            connectionLimit: 10,
            queueLimit: 0,
            dateStrings: true,
            timezone: '+07:00',
            allowPublicKeyRetrieval: true,
        });
    }

    async query<T = mysql.RowDataPacket[]>(
        sql: string,
        params: (string | number | boolean | Date | Buffer | null)[] = [],
    ): Promise<T> {
        const [rows] = await this.pool.execute(sql, params);
        return rows as T;
    }

    async execute(
        sql: string,
        params: (string | number | boolean | Date | Buffer | null)[] = [],
    ): Promise<mysql.ResultSetHeader> {
        const [result] = await this.pool.execute<mysql.ResultSetHeader>(sql, params);
        return result;
    }

    async onModuleDestroy() {
        this.logger.log('Closing MySQL connection pool...')
        await this.pool.end();
    }
}
