const express = require('express');
const router = express.Router();
// Import the new updateCustomer function
const { getCustomers, createCustomer, deleteCustomer, updateCustomer } = require('../controllers/customerController');
const { verifyToken, requireAdmin } = require('../middleware/authMiddleware');

router.get('/', verifyToken, getCustomers);
router.post('/', verifyToken, createCustomer);
router.put('/:id', verifyToken, updateCustomer); // <-- New Edit Route
router.delete('/:id', verifyToken, requireAdmin, deleteCustomer);

module.exports = router;