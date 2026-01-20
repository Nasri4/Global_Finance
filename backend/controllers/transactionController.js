const { sql } = require('../config/db');

// POST /api/transactions
const processTransaction = async (req, res) => {
  const {
    type,
    accountId,
    fromAccountId,
    toAccountId,
    amount,
    description,
    vendorName,
  } = req.body;

  try {
    const pool = await sql.connect();
    const safeAmount = Number(amount);

    if (!type || !description || !Number.isFinite(safeAmount) || safeAmount <= 0) {
      return res.status(400).json({ message: 'type, amount (>0), description are required' });
    }

    // ✅ REAL TRANSFER
    if (type === 'Transfer') {
      if (!fromAccountId || !toAccountId) {
        return res.status(400).json({ message: 'fromAccountId and toAccountId are required for Transfer' });
      }

      if (Number(fromAccountId) === Number(toAccountId)) {
        return res.status(400).json({ message: 'From and To accounts cannot be the same' });
      }

      const result = await pool.request()
        .input('FromAccountID', sql.Int, Number(fromAccountId))
        .input('ToAccountID', sql.Int, Number(toAccountId))
        .input('Amount', sql.Decimal(19, 4), safeAmount)
        .input('Description', sql.NVarChar(255), description)
        .execute('dbo.sp_TransferFunds');



      return res.json({
        message: 'Transfer Successful',
        data: result.recordset?.[0] || null,
      });
    }

    // ✅ Deposit / Withdraw / Purchase
    if (!accountId) {
      return res.status(400).json({ message: 'accountId is required for this transaction type' });
    }

    const result = await pool.request()
      .input('AccountID', sql.Int, Number(accountId))
      .input('Type', sql.NVarChar(20), type)
      .input('Amount', sql.Decimal(19, 4), safeAmount)
      .input('Description', sql.NVarChar(255), description)
      .input('VendorName', sql.NVarChar(100), vendorName || null)
      .execute('sp_ProcessTransaction');

    return res.json({
      message: 'Transaction Successful',
      data: result.recordset?.[0] || null,
    });
  } catch (err) {
  console.error('❌ Transaction Error FULL:', err);

  // MSSQL "THROW 51000"
  if (err.number === 51000) {
    return res.status(400).json({ message: err.message });
  }

  // ✅ return the real reason (so you can see it in browser)
  return res.status(500).json({
    message: 'Transaction Failed',
    error: err.message,
    number: err.number,
    procedure: err.procedure,
    lineNumber: err.lineNumber,
  });
}
}

// GET /api/transactions
const getTransactions = async (req, res) => {
  try {
    const pool = await sql.connect();

    const result = await pool.request().query(`
      SELECT TOP 200
        t.TransactionID,
        t.AccountID,
        t.Type,
        t.Amount,
        t.Description,
        t.TransactionDate
      FROM dbo.Transactions t
      ORDER BY t.TransactionDate DESC
    `);

    return res.json(result.recordset);
  } catch (err) {
    console.error('❌ GetTransactions Error:', err);
    return res.status(500).json({ message: 'Error fetching transactions', error: err.message });
  }
};

module.exports = {
    processTransaction,
    getTransactions,
};