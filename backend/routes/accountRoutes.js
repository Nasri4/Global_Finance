const express = require('express');
const router = express.Router();
const { createAccount, getAccountsByCustomer, getAllAccounts } = require('../controllers/accountController');
const { verifyToken } = require('../middleware/authMiddleware');

router.get('/', verifyToken, getAllAccounts); 
router.post('/', verifyToken, createAccount);
router.get('/customer/:id', verifyToken, getAccountsByCustomer);

module.exports = router;