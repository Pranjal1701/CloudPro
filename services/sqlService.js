const sql = require('mssql');

const config = {
    user: process.env.SQL_USER,
    password: process.env.SQL_PASSWORD,
    server: process.env.SQL_SERVER,
    database: process.env.SQL_DATABASE,
    options: {
        encrypt: true, // For Azure
        trustServerCertificate: false 
    }
};

class SqlService {
    async connect() {
        if (!this.pool) {
            this.pool = await sql.connect(config);
            console.log('[SQL] Connected to Azure SQL Database');
        }
        return this.pool;
    }

    async getEmployees() {
        try {
            const pool = await this.connect();
            const result = await pool.request().query('SELECT * FROM Employees');
            return { success: true, data: result.recordset };
        } catch (error) {
            console.error('[SQL] getEmployees error:', error.message);
            throw error;
        }
    }

    async createEmployee(data) {
        try {
            const pool = await this.connect();
            await pool.request()
                .input('EmployeeId', sql.Int, data.EmployeeId)
                .input('Name', sql.NVarChar, data.Name)
                .input('Department', sql.NVarChar, data.Department)
                .input('Designation', sql.NVarChar, data.Designation)
                .input('Salary', sql.Decimal(18, 2), data.Salary)
                .query(`
                    INSERT INTO Employees (EmployeeId, Name, Department, Designation, Salary) 
                    VALUES (@EmployeeId, @Name, @Department, @Designation, @Salary)
                `);
            return { success: true };
        } catch (error) {
            console.error('[SQL] createEmployee error:', error.message);
            throw error;
        }
    }

    async updateEmployee(id, data) {
        try {
            const pool = await this.connect();
            await pool.request()
                .input('EmployeeId', sql.Int, id)
                .input('Name', sql.NVarChar, data.Name)
                .input('Department', sql.NVarChar, data.Department)
                .input('Designation', sql.NVarChar, data.Designation)
                .input('Salary', sql.Decimal(18, 2), data.Salary)
                .query(`
                    UPDATE Employees 
                    SET Name=@Name, Department=@Department, Designation=@Designation, Salary=@Salary 
                    WHERE EmployeeId=@EmployeeId
                `);
            return { success: true };
        } catch (error) {
            console.error('[SQL] updateEmployee error:', error.message);
            throw error;
        }
    }

    async deleteEmployee(id) {
        try {
            const pool = await this.connect();
            await pool.request()
                .input('EmployeeId', sql.Int, id)
                .query('DELETE FROM Employees WHERE EmployeeId=@EmployeeId');
            return { success: true };
        } catch (error) {
            console.error('[SQL] deleteEmployee error:', error.message);
            throw error;
        }
    }
}

module.exports = new SqlService();
