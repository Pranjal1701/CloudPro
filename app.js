require('dotenv').config();
const appInsights = require('applicationinsights');
appInsights.setup().start();
const express = require('express');
const path = require('path');
const employeeRoutes = require('./routes/employee');

const app = express();
const PORT = process.env.PORT || 3000;

// View engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Logger middleware
app.use((req, res, next) => {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${req.method} ${req.url}`);
    next();
});

// Routes
app.use('/', employeeRoutes);

// Health endpoint
app.get('/health', (req, res) => {
    res.json({ status: 'OK' });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error(`[ERROR] ${err.message}`);
    res.status(500).render('index', {
        message: 'An unexpected error occurred. Please try again.',
        messageType: 'danger'
    });
});

app.listen(PORT, () => {
    console.log(`Employee Management Portal running at http://localhost:${PORT}`);
});
