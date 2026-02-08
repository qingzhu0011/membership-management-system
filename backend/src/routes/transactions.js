const express = require('express');
const router = express.Router();
const transactionController = require('../controllers/transactionController');

// 消费记录
router.post('/', transactionController.create);
router.get('/', transactionController.list);
router.get('/stats', transactionController.getStats);
router.get('/member/:member_id', transactionController.getByMemberId);

module.exports = router;
