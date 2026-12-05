import { Injectable } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import * as bcrypt from 'bcrypt';
import { DatabaseService } from '@app/database';

export type EmployeeRole = 'EMPLOYEE' | 'HRD_ADMIN';

export interface EmployeeRow {
  id: number;
  employee_code: string;
  name: string;
  email: string;
  password_hash?: string;
  position: string;
  department: string;
  role: EmployeeRole;
  is_active: number;
  created_at: string;
  updated_at: string;
}

export interface CreateEmployeePayload {
  employee_code: string;
  name: string;
  email: string;
  password: string;
  position: string;
  department: string;
  role?: EmployeeRole;
  is_active?: boolean;
}

export interface UpdateEmployeePayload {
  employee_code?: string;
  name?: string;
  email?: string;
  password?: string;
  position?: string;
  department?: string;
  role?: EmployeeRole;
  is_active?: boolean;
}

@Injectable()
export class EmployeeServiceService {
  constructor(private readonly db: DatabaseService) {}

  async validateCredentials(email: string, password: string) {
    const rows = await this.db.query<EmployeeRow[]>(
      `SELECT id, employee_code, name, email, password_hash, position, department, role, is_active
       FROM employees WHERE email = ? LIMIT 1`,
      [email.trim().toLowerCase()],
    );

    const user = rows[0];
    if (!user || !user.password_hash) {
      throw new RpcException({
        statusCode: 401,
        message: 'Email atau password salah.',
      });
    }
    if (!user.is_active) {
      throw new RpcException({
        statusCode: 403,
        message: 'Akun karyawan tidak aktif.',
      });
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      throw new RpcException({
        statusCode: 401,
        message: 'Email atau password salah.',
      });
    }

    const { password_hash: _passwordHash, ...safeUser } = user;
    return safeUser;
  }

  async findAll(filters: { search?: string; role?: string }) {
    const conditions: string[] = [];
    const params: (string | number | boolean | null)[] = [];

    if (filters.search && filters.search.trim().length > 0) {
      conditions.push(
        '(employee_code LIKE ? OR name LIKE ? OR email LIKE ? OR department LIKE ?)',
      );
      const keyword = `%${filters.search.trim()}%`;
      params.push(keyword, keyword, keyword, keyword);
    }
    if (filters.role && filters.role.trim().length > 0) {
      conditions.push('role = ?');
      params.push(filters.role.trim());
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    return this.db.query<EmployeeRow[]>(
      `SELECT id, employee_code, name, email, position, department, role, is_active, created_at, updated_at
       FROM employees ${where} ORDER BY created_at DESC, id DESC`,
      params,
    );
  }

  async findOne(id: number) {
    const rows = await this.db.query<EmployeeRow[]>(
      `SELECT id, employee_code, name, email, position, department, role, is_active, created_at, updated_at
       FROM employees WHERE id = ? LIMIT 1`,
      [id],
    );
    if (!rows[0]) {
      throw new RpcException({
        statusCode: 404,
        message: 'Data karyawan tidak ditemukan.',
      });
    }
    return rows[0];
  }

  async create(data: CreateEmployeePayload) {
    const email = data.email.trim().toLowerCase();
    const code = data.employee_code.trim().toUpperCase();

    const existing = await this.db.query<EmployeeRow[]>(
      'SELECT id FROM employees WHERE email = ? OR employee_code = ? LIMIT 1',
      [email, code],
    );
    if (existing.length > 0) {
      throw new RpcException({
        statusCode: 409,
        message: 'Email atau kode karyawan sudah terdaftar.',
      });
    }

    const passwordHash = await bcrypt.hash(data.password, 10);
    try {
      const result = await this.db.execute(
        `INSERT INTO employees
          (employee_code, name, email, password_hash, position, department, role, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          code,
          data.name.trim(),
          email,
          passwordHash,
          data.position.trim(),
          data.department.trim(),
          data.role || 'EMPLOYEE',
          data.is_active === false ? 0 : 1,
        ],
      );
      return this.findOne(result.insertId);
    } catch (err: unknown) {
      const dbErr = err as { code?: string };
      if (dbErr?.code === 'ER_DUP_ENTRY') {
        throw new RpcException({
          statusCode: 409,
          message: 'Email atau kode karyawan sudah terdaftar.',
        });
      }
      throw new RpcException({
        statusCode: 500,
        message: 'Gagal menambahkan data karyawan.',
      });
    }
  }

  async update(id: number, data: UpdateEmployeePayload) {
    await this.findOne(id);
    const fields: string[] = [];
    const params: (string | number | boolean | null)[] = [];

    if (data.employee_code !== undefined) {
      fields.push('employee_code = ?');
      params.push(data.employee_code.trim().toUpperCase());
    }
    if (data.name !== undefined) {
      fields.push('name = ?');
      params.push(data.name.trim());
    }
    if (data.email !== undefined) {
      fields.push('email = ?');
      params.push(data.email.trim().toLowerCase());
    }
    if (data.password && data.password.trim().length > 0) {
      fields.push('password_hash = ?');
      params.push(await bcrypt.hash(data.password, 10));
    }
    if (data.position !== undefined) {
      fields.push('position = ?');
      params.push(data.position.trim());
    }
    if (data.department !== undefined) {
      fields.push('department = ?');
      params.push(data.department.trim());
    }
    if (data.role !== undefined) {
      fields.push('role = ?');
      params.push(data.role);
    }
    if (data.is_active !== undefined) {
      fields.push('is_active = ?');
      params.push(data.is_active ? 1 : 0);
    }

    if (fields.length === 0) return this.findOne(id);

    params.push(id);
    try {
      await this.db.execute(
        `UPDATE employees SET ${fields.join(', ')} WHERE id = ?`,
        params,
      );
    } catch (err: unknown) {
      const dbErr = err as { code?: string };
      if (dbErr?.code === 'ER_DUP_ENTRY') {
        throw new RpcException({
          statusCode: 409,
          message: 'Email atau kode karyawan sudah digunakan.',
        });
      }
      throw new RpcException({
        statusCode: 500,
        message: 'Gagal memperbarui data karyawan.',
      });
    }
    return this.findOne(id);
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.db.execute('DELETE FROM employees WHERE id = ?', [id]);
    return { deleted: true, id };
  }
}
