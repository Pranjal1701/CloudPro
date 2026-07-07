const express = require('express');
const router = express.Router();
const employeeController = require('../controllers/employeeController');

router.get('/', employeeController.getForm);
router.post('/create', employeeController.createEmployee);
router.post('/update', employeeController.updateEmployee);
router.post('/delete', employeeController.deleteEmployee);

module.exports = router;
