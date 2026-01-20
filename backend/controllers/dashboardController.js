const { sql } = require('../config/db');

exports.getDashboardStats = async (req, res) => {
    try {
        const pool = await sql.connect();

        // 1. Total Liquidity (Sum of all account balances)
        const liquidityRes = await pool.request().query("SELECT SUM(Balance) AS TotalLiquidity FROM dbo.Accounts");
        
        // 2. Total Customers
        const customerRes = await pool.request().query("SELECT COUNT(*) AS TotalCustomers FROM dbo.Customers");

        // 3. Daily Volume (Sum of amounts moved today)
        const volumeRes = await pool.request().query(`
            SELECT SUM(Amount) AS DailyVolume 
            FROM dbo.Transactions 
            WHERE CAST(TransactionDate AS DATE) = CAST(GETDATE() AS DATE)
        `);

        // 4. Recent Transactions (Last 5)
        const recentRes = await pool.request().query(`
            SELECT TOP 5 t.TransactionID, t.Type, t.Amount, t.Description, t.TransactionDate, a.AccountLabel 
            FROM dbo.Transactions t
            JOIN dbo.Accounts a ON t.AccountID = a.AccountID
            ORDER BY t.TransactionDate DESC
        `);

        res.json({
            liquidity: liquidityRes.recordset[0].TotalLiquidity || 0,
            totalCustomers: customerRes.recordset[0].TotalCustomers || 0,
            dailyVolume: volumeRes.recordset[0].DailyVolume || 0,
            recentTransactions: recentRes.recordset
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Error fetching dashboard stats' });
    }
};

exports.getChartData = async (req, res) => {
    try {
        const pool = await sql.connect();
        // Returns volume grouped by last 7 days
        const result = await pool.request().query(`
            SELECT FORMAT(TransactionDate, 'yyyy-MM-dd') as Date, SUM(Amount) as Volume
            FROM dbo.Transactions
            WHERE TransactionDate >= DATEADD(day, -7, GETDATE())
            GROUP BY FORMAT(TransactionDate, 'yyyy-MM-dd')
            ORDER BY Date ASC
        `);
        res.json(result.recordset);
    } catch (err) {
        res.status(500).json({ message: 'Error fetching chart data' });
    }
};