const apimService = require('../services/apimService');

// Helper to fetch employees and render index
const renderIndex = async (res, message = null, messageType = null) => {
    let employees = [];
    try {
        const response = await apimService.getEmployees();
        if (response.success && response.data) {
            employees = Array.isArray(response.data) ? response.data : [];
        }
    } catch (error) {
        console.error(`[Controller] Failed to fetch employees: ${error.message}`);
        // Optional: you can show an error message if fetching fails, but let's just log it
    }
    res.render('index', { message, messageType, employees });
};

// Render the main form
exports.getForm = async (req, res) => {
    await renderIndex(res);
};

// Create Employee
exports.createEmployee = async (req, res) => {
    try {
        const { employeeId, name, department, designation, salary } = req.body;

        if (!employeeId || !name || !department) {
            return await renderIndex(res, 'Employee Id, Name, and Department are required for Create.', 'danger');
        }
        if (salary && isNaN(Number(salary))) {
            return await renderIndex(res, 'Salary must be a numeric value.', 'danger');
        }

        const employeeMessage = {
            Operation: 'Create',
            EmployeeId: Number(employeeId),
            Name: name.trim(),
            Department: department.trim(),
            Designation: designation ? designation.trim() : '',
            Salary: salary ? Number(salary) : 0
        };

        await apimService.sendMessage(employeeMessage);
        await renderIndex(res, `Create operation for Employee ${employeeId} sent successfully!`, 'success');
    } catch (error) {
        console.error(`[Controller] Create failed: ${error.message}`);
        await renderIndex(res, `Failed to send Create operation: ${error.message}`, 'danger');
    }
};

// Update Employee
exports.updateEmployee = async (req, res) => {
    try {
        const { employeeId, name, department, designation, salary } = req.body;

        if (!employeeId || !name || !department) {
            return await renderIndex(res, 'Employee Id, Name, and Department are required for Update.', 'danger');
        }
        if (salary && isNaN(Number(salary))) {
            return await renderIndex(res, 'Salary must be a numeric value.', 'danger');
        }

        const employeeMessage = {
            Operation: 'Update',
            EmployeeId: Number(employeeId),
            Name: name.trim(),
            Department: department.trim(),
            Designation: designation ? designation.trim() : '',
            Salary: salary ? Number(salary) : 0
        };

        await apimService.sendMessage(employeeMessage);
        await renderIndex(res, `Update operation for Employee ${employeeId} sent successfully!`, 'success');
    } catch (error) {
        console.error(`[Controller] Update failed: ${error.message}`);
        await renderIndex(res, `Failed to send Update operation: ${error.message}`, 'danger');
    }
};

// Delete Employee
exports.deleteEmployee = async (req, res) => {
    try {
        const { employeeId } = req.body;

        if (!employeeId) {
            return await renderIndex(res, 'Employee Id is required for Delete.', 'danger');
        }

        const employeeMessage = {
            Operation: 'Delete',
            EmployeeId: Number(employeeId)
        };

        await apimService.sendMessage(employeeMessage);
        await renderIndex(res, `Delete operation for Employee ${employeeId} sent successfully!`, 'success');
    } catch (error) {
        console.error(`[Controller] Delete failed: ${error.message}`);
        await renderIndex(res, `Failed to send Delete operation: ${error.message}`, 'danger');
    }
};
