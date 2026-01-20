const { sql } = require('../config/db');

// 1. Define Create Account
const createAccount = async (req, res) => {
    const { customerId, currency, label } = req.body;
    try {
        const pool = await sql.connect();
        await pool.request()
            .input('CustomerID', sql.Int, customerId)
            .input('Currency', sql.NVarChar, currency)
            .input('Label', sql.NVarChar, label)
            .query(`INSERT INTO dbo.Accounts (CustomerID, Currency, AccountLabel) 
                    VALUES (@CustomerID, @Currency, @Label)`);

        res.status(201).json({ message: 'Account created successfully' });
    } catch (err) {
        console.error("Create Account Error:", err);
        res.status(500).json({ message: 'Error creating account' });
    }
};

// 2. Define Get Accounts by Customer
const getAccountsByCustomer = async (req, res) => {
    const { id } = req.params;
    try {
        const pool = await sql.connect();
        const result = await pool.request()
            .input('CustomerID', sql.Int, id)
            .query("SELECT * FROM dbo.Accounts WHERE CustomerID = @CustomerID");
        res.json(result.recordset);
    } catch (err) {
        console.error("Get Customer Accounts Error:", err);
        res.status(500).json({ message: 'Error fetching accounts' });
    }
};

// 3. Define Get ALL Accounts
const getAllAccounts = async (req, res) => {
    try {
        const pool = await sql.connect();
        const result = await pool.request().query(`
            SELECT a.*, c.FullName 
            FROM dbo.Accounts a
            JOIN dbo.Customers c ON a.CustomerID = c.CustomerID
            ORDER BY a.CreatedAt DESC
        `);
        res.json(result.recordset);
    } catch (err) {
        console.error("Get All Accounts Error:", err);
        res.status(500).json({ message: 'Error fetching all accounts' });
    }
};

// 4. Export them all together
module.exports = { createAccount, getAccountsByCustomer, getAllAccounts };