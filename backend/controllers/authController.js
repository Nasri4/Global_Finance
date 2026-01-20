const { sql } = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// 1. REGISTER FUNCTION
exports.register = async (req, res) => {
    const { username, password, role } = req.body;

    console.log(`[REGISTER] Attempting to register: ${username}`);

    try {
        // Hash Password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const pool = await sql.connect();
        
        // Call Stored Procedure
        const result = await pool.request()
            .input('Username', sql.NVarChar, username)
            .input('PasswordHash', sql.NVarChar, hashedPassword)
            .input('Role', sql.NVarChar, role)
            .execute('sp_RegisterUser');

        console.log(`[REGISTER] Success: ${username}`);
        res.status(201).json({ message: 'User registered successfully', user: result.recordset[0] });

    } catch (err) {
        console.error("[REGISTER] Error:", err.message);
        res.status(500).json({ message: 'Error registering user', error: err.message });
    }
};

// 2. DEBUG LOGIN FUNCTION
exports.login = async (req, res) => {
    const { username, password } = req.body;
    
    console.log(`[LOGIN ATTEMPT] User: ${username}`); 

    try {
        const pool = await sql.connect();
        
        // Check if user exists
        const result = await pool.request()
            .input('Username', sql.NVarChar, username)
            .query('SELECT * FROM dbo.Users WHERE Username = @Username');

        const user = result.recordset[0];
        
        if (!user) {
            console.log("❌ User not found in Database");
            return res.status(400).json({ message: 'Invalid Credentials (User not found)' });
        }

        console.log(`✅ User found: ID ${user.UserID}`);

        // Validate Password
        const validPass = await bcrypt.compare(password, user.PasswordHash);
        
        if (!validPass) {
            console.log("❌ Password Mismatch");
            return res.status(400).json({ message: 'Invalid Credentials (Wrong Password)' });
        }

        // Create Token
        const token = jwt.sign(
            { id: user.UserID, role: user.Role },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        console.log("✅ Login Successful, Token Generated");

        res.json({ 
            token, 
            user: { 
                id: user.UserID, 
                username: user.Username, 
                role: user.Role 
            } 
        });

    } catch (err) {
        console.error("🔥 SERVER ERROR:", err);
        res.status(500).json({ message: 'Server Error' });
    }
};