require('dotenv').config();
const sql = require('mssql');
const config = {
    user: process.env.SQL_USER,
    password: process.env.SQL_PASSWORD,
    server: process.env.SQL_SERVER,
    database: process.env.SQL_DATABASE,
    options: { encrypt: true, trustServerCertificate: false }
};

async function fixSPs() {
    try {
        await sql.connect(config);
        console.log('Connected');
        await sql.query(`
            ALTER PROCEDURE sp_CreateEmployee 
            (@EmployeeId int, @Name nvarchar(100), @Department nvarchar(100), @Designation nvarchar(100), @Salary decimal(18,2)) 
            AS BEGIN 
                INSERT INTO Employees (EmployeeId, Name, Department, Designation, Salary) 
                VALUES (@EmployeeId, @Name, @Department, @Designation, @Salary); 
            END;
        `);
        console.log('Fixed Create');
        await sql.query(`
            ALTER PROCEDURE sp_UpdateEmployee 
            (@EmployeeId int, @Name nvarchar(100), @Department nvarchar(100), @Designation nvarchar(100), @Salary decimal(18,2)) 
            AS BEGIN 
                UPDATE Employees SET Name=@Name, Department=@Department, Designation=@Designation, Salary=@Salary 
                WHERE EmployeeId=@EmployeeId; 
            END;
        `);
        console.log('Fixed Update');
        await sql.query(`
            ALTER PROCEDURE sp_DeleteEmployee (@EmployeeId int) 
            AS BEGIN 
                DELETE FROM Employees WHERE EmployeeId=@EmployeeId; 
            END;
        `);
        console.log('Fixed Delete');
        process.exit(0);
    } catch(err) {
        console.error(err);
        process.exit(1);
    }
}
fixSPs();
