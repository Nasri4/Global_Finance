const sql = require('mssql');
require('dotenv').config();

const config = {
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    server: process.env.DB_SERVER,
    database: process.env.DB_NAME,
    options: {
        encrypt: false, // Use true if you are on Azure
        trustServerCertificate: true, // Specific for local dev
        enableArithAbort: true
    }
};

const connectDB = async () => {
    try {
        await sql.connect(config);
        console.log('✅ AurumDB Connected Successfully');
    } catch (err) {
        console.error('❌ Database Connection Failed:', err);
        process.exit(1);
    }
};

module.exports = { connectDB, sql };