const express = require('express');
const router = express.Router();
const rechargeController = require('../controllers/rechargeController');

// 储值记录
router.post('/', rechargeController.create);
router.get('/', rechargeController.list);
router.get('/stats', rechargeController.getStats);
router.get('/rules', rechargeController.getRules);
router.get('/member/:member_id', rechargeController.getByMemberId);

module.exports = router;
