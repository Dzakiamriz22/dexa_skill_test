import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';

export class CreateEmployeeDto {
  @IsString()
  @IsNotEmpty({ message: 'Kode karyawan wajib diisi.' })
  employee_code: string;

  @IsString()
  @IsNotEmpty({ message: 'Nama karyawan wajib diisi.' })
  name: string;

  @IsEmail({}, { message: 'Format email tidak valid.' })
  email: string;

  @IsString()
  @MinLength(6, { message: 'Password minimal 6 karakter.' })
  password: string;

  @IsString()
  @IsNotEmpty({ message: 'Jabatan wajib diisi.' })
  position: string;

  @IsString()
  @IsNotEmpty({ message: 'Departemen wajib diisi.' })
  department: string;

  @IsOptional()
  @IsIn(['EMPLOYEE', 'HRD_ADMIN'])
  role?: 'EMPLOYEE' | 'HRD_ADMIN';

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}

export class UpdateEmployeeDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  employee_code?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  name?: string;

  @IsOptional()
  @IsEmail({}, { message: 'Format email tidak valid.' })
  email?: string;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' && value.trim() === '' ? undefined : value,
  )
  @IsString()
  @MinLength(6, { message: 'Password minimal 6 karakter.' })
  password?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  position?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  department?: string;

  @IsOptional()
  @IsIn(['EMPLOYEE', 'HRD_ADMIN'])
  role?: 'EMPLOYEE' | 'HRD_ADMIN';

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}
