const express = require('express');
const router = express.Router();

const controller = require('../controllers/transactionController');

console.log('transactionController exports:', Object.keys(controller));

const { processTransaction, getTransactions } = controller;

// ✅ HARD FAIL early with clear message
if (typeof processTransaction !== 'function') {
  throw new Error('processTransaction is NOT a function. Check controller export name/path.');
}
if (typeof getTransactions !== 'function') {
  throw new Error('getTransactions is NOT a function. Check controller export name/path.');
}

router.post('/', processTransaction);
router.get('/', getTransactions);

module.exports = router;
 