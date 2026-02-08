const express = require('express');
const router = express.Router();
const memberController = require('../controllers/memberController');

// 会员管理
router.post('/', memberController.create);
router.post('/activate', memberController.activateByCode);
router.get('/', memberController.list);
router.get('/stats', memberController.getStats);
router.get('/levels', memberController.getLevels);
router.get('/phone/:phone', memberController.searchByPhone);
router.get('/:id', memberController.getById);
router.put('/:id', memberController.update);
router.put('/:id/status', memberController.updateStatus);
router.delete('/:id', memberController.delete);

module.exports = router;
