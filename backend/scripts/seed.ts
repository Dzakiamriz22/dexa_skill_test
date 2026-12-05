import 'dotenv/config';
import * as bcrypt from 'bcrypt';
import * as mysql from 'mysql2/promise';

async function seed() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        port: Number(process.env.DB_PORT) || 3306,
        user: process.env.DB_USER || 'dexa_user',
        password: process.env.DB_PASSWORD || 'dexa_password',
        database: process.env.DB_NAME || 'dexa_wfh_db',
        allowPublicKeyRetrieval: true,
    });

    try {
        const adminHash = await bcrypt.hash('admin123', 10);
        const empHash = await bcrypt.hash('karyawan123', 10);

        const employees = [
            {
                employee_code: 'HRD-001',
                name: 'Siti Rahmawati',
                email: 'hrd@dexa.co.id',
                password_hash: adminHash,
                position: 'HRD Operations Manager',
                department: 'Human Resources',
                role: 'HRD_ADMIN',
            },
            {
                employee_code: 'EMP-001',
                name: 'Budi Santoso',
                email: 'budi@dexa.co.id',
                password_hash: empHash,
                position: 'Software Engineer',
                department: 'Information Technology',
                role: 'EMPLOYEE',
            },
            {
                employee_code: 'EMP-002',
                name: 'Anisa Putri',
                email: 'anisa@dexa.co.id',
                password_hash: empHash,
                position: 'Product Analyst',
                department: 'Digital Transformation',
                role: 'EMPLOYEE',
            },
        ];

        for (const emp of employees) {
            await connection.execute(
                `INSERT INTO employees
          (employee_code, name, email, password_hash, position, department, role, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, 1)
         ON DUPLICATE KEY UPDATE
           name = VALUES(name),
           position = VALUES(position),
           department = VALUES(department),
           role = VALUES(role)`,
                [
                    emp.employee_code,
                    emp.name,
                    emp.email,
                    emp.password_hash,
                    emp.position,
                    emp.department,
                    emp.role,
                ],
            );
        }

        console.log('Seed berhasil!');
        console.log('HRD Admin  : hrd@dexa.co.id / admin123');
        console.log('Karyawan 1 : budi@dexa.co.id / karyawan123');
        console.log('Karyawan 2 : anisa@dexa.co.id / karyawan123');
    } finally {
        await connection.end();
    }
}

seed().catch((err) => {
    console.error('Seed gagal:', err);
    process.exit(1);
});