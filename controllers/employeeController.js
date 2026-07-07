const apimService = require('../services/apimService');

// Render the main form
exports.getForm = (req, res) => {
    res.render('index', { message: null, messageType: null });
};

// Create Employee
exports.createEmployee = async (req, res) => {
    try {
        const { employeeId, name, department, designation, salary } = req.body;

        // Validation
        if (!employeeId || !name || !department) {
            return res.render('index', {
                message: 'Employee Id, Name, and Department are required for Create.',
                messageType: 'danger'
            });
        }
        if (salary && isNaN(Number(salary))) {
            return res.render('index', {
                message: 'Salary must be a numeric value.',
                messageType: 'danger'
            });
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

        res.render('index', {
            message: `Create operation for Employee ${employeeId} sent successfully!`,
            messageType: 'success'
        });
    } catch (error) {
        console.error(`[Controller] Create failed: ${error.message}`);
        res.render('index', {
            message: `Failed to send Create operation: ${error.message}`,
            messageType: 'danger'
        });
    }
};

// Update Employee
exports.updateEmployee = async (req, res) => {
    try {
        const { employeeId, name, department, designation, salary } = req.body;

        if (!employeeId || !name || !department) {
            return res.render('index', {
                message: 'Employee Id, Name, and Department are required for Update.',
                messageType: 'danger'
            });
        }
        if (salary && isNaN(Number(salary))) {
            return res.render('index', {
                message: 'Salary must be a numeric value.',
                messageType: 'danger'
            });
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

        res.render('index', {
            message: `Update operation for Employee ${employeeId} sent successfully!`,
            messageType: 'success'
        });
    } catch (error) {
        console.error(`[Controller] Update failed: ${error.message}`);
        res.render('index', {
            message: `Failed to send Update operation: ${error.message}`,
            messageType: 'danger'
        });
    }
};

// Delete Employee
exports.deleteEmployee = async (req, res) => {
    try {
        const { employeeId } = req.body;

        if (!employeeId) {
            return res.render('index', {
                message: 'Employee Id is required for Delete.',
                messageType: 'danger'
            });
        }

        const employeeMessage = {
            Operation: 'Delete',
            EmployeeId: Number(employeeId)
        };

        await apimService.sendMessage(employeeMessage);

        res.render('index', {
            message: `Delete operation for Employee ${employeeId} sent successfully!`,
            messageType: 'success'
        });
    } catch (error) {
        console.error(`[Controller] Delete failed: ${error.message}`);
        res.render('index', {
            message: `Failed to send Delete operation: ${error.message}`,
            messageType: 'danger'
        });
    }
};
