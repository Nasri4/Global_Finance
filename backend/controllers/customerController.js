const { sql } = require('../config/db');

// 1. GET ALL CUSTOMERS
const getCustomers = async (req, res) => {
    try {
        const pool = await sql.connect();
        const result = await pool.request().query("SELECT * FROM dbo.Customers ORDER BY CreatedAt DESC");
        res.json(result.recordset);
    } catch (err) {
        console.error("Get Customers Error:", err);
        res.status(500).json({ message: 'Error fetching customers' });
    }
};

// 2. CREATE CUSTOMER
const createCustomer = async (req, res) => {
    const { fullName, phone, gender, address } = req.body;
    try {
        const pool = await sql.connect();
        await pool.request()
            .input('FullName', sql.NVarChar, fullName)
            .input('Phone', sql.NVarChar, phone)
            .input('Gender', sql.NVarChar, gender)
            .input('Address', sql.NVarChar, address)
            .input('UserID', sql.Int, req.user.id) // From JWT
            .query(`INSERT INTO dbo.Customers (FullName, PhoneNumber, Gender, Address, CreatedBy_UserID) 
                    VALUES (@FullName, @Phone, @Gender, @Address, @UserID)`);
        
        res.status(201).json({ message: 'Customer created successfully' });
    } catch (err) {
        console.error("Create Customer Error:", err);
        res.status(500).json({ message: 'Error creating customer' });
    }
};

// 3. UPDATE CUSTOMER
const updateCustomer = async (req, res) => {
    const { id } = req.params;
    const { fullName, phone, gender, address } = req.body;
    try {
        const pool = await sql.connect();
        await pool.request()
            .input('ID', sql.Int, id)
            .input('FullName', sql.NVarChar, fullName)
            .input('Phone', sql.NVarChar, phone)
            .input('Gender', sql.NVarChar, gender)
            .input('Address', sql.NVarChar, address)
            .query(`UPDATE dbo.Customers 
                    SET FullName = @FullName, PhoneNumber = @Phone, Gender = @Gender, Address = @Address
                    WHERE CustomerID = @ID`);
        
        res.json({ message: 'Customer updated successfully' });
    } catch (err) {
        console.error("Update Customer Error:", err);
        res.status(500).json({ message: 'Error updating customer' });
    }
};

// 4. DELETE CUSTOMER (Deep Clean)
const deleteCustomer = async (req, res) => {
    const { id } = req.params;
    try {
        const pool = await sql.connect();
        
        // Transaction to ensure we delete everything related to the customer
        const transaction = new sql.Transaction(pool);
        await transaction.begin();

        try {
            const request = new sql.Request(transaction);
            request.input('ID', sql.Int, id);

            // A. Delete Purchases linked to this Customer's Accounts
            await request.query(`
                DELETE FROM dbo.Purchases 
                WHERE AccountID IN (SELECT AccountID FROM dbo.Accounts WHERE CustomerID = @ID)
            `);

            // B. Delete Transactions linked to this Customer's Accounts
            await request.query(`
                DELETE FROM dbo.Transactions 
                WHERE AccountID IN (SELECT AccountID FROM dbo.Accounts WHERE CustomerID = @ID)
            `);

            // C. Delete the Accounts
            await request.query(`DELETE FROM dbo.Accounts WHERE CustomerID = @ID`);

            // D. Finally, Delete the Customer
            await request.query(`DELETE FROM dbo.Customers WHERE CustomerID = @ID`);

            await transaction.commit();
            res.json({ message: 'Customer and all associated data deleted successfully' });

        } catch (err) {
            await transaction.rollback();
            throw err;
        }

    } catch (err) {
        console.error("Delete Error:", err);
        res.status(500).json({ message: 'Error deleting customer. Ensure you are Admin.' });
    }
};

// 5. EXPORT EVERYTHING
module.exports = { getCustomers, createCustomer, updateCustomer, deleteCustomer };