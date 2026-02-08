const express = require('express');
const router = express.Router();
const pointsController = require('../controllers/pointsController');

// 积分记录
router.get('/', pointsController.list);
router.get('/config', pointsController.getConfig);
router.get('/member/:member_id', pointsController.getByMemberId);
router.post('/adjust', pointsController.adjust);
router.post('/expire', pointsController.expirePoints);

module.exports = router;
