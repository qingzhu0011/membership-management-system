const PointsLog = require('../models/PointsLog');
const Member = require('../models/Member');
const pointsConfig = require('../config/points');

class PointsController {
  // 获取积分记录列表
  async list(req, res) {
    try {
      const { member_id, type, start_date, end_date, limit } = req.query;
      const logs = await PointsLog.findAll({
        member_id,
        type,
        start_date,
        end_date,
        limit
      });
      res.json({ success: true, data: logs });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // 获取会员积分记录
  async getByMemberId(req, res) {
    try {
      const { member_id } = req.params;
      const { limit = 50 } = req.query;
      const logs = await PointsLog.findByMemberId(member_id, limit);
      res.json({ success: true, data: logs });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // 手动调整积分
  async adjust(req, res) {
    try {
      const { member_id, points, description } = req.body;
      
      const member = await Member.findById(member_id);
      if (!member) {
        return res.status(404).json({ error: '会员不存在' });
      }
      
      // 检查积分是否足够（如果是扣减）
      if (points < 0 && member.points + points < 0) {
        return res.status(400).json({ error: '积分不足' });
      }
      
      // 创建积分记录
      const log = await PointsLog.create({
        member_id,
        points,
        type: pointsConfig.types.MANUAL,
        description: description || '手动调整'
      });
      
      // 更新会员积分
      await Member.updatePoints(member_id, points);
      
      res.json({ success: true, data: log });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // 年底清零积分
  async expirePoints(req, res) {
    try {
      const { year } = req.body;
      const count = await PointsLog.expirePoints(year);
      res.json({
        success: true,
        message: `已清零 ${count} 个会员的积分`
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // 获取积分配置
  async getConfig(req, res) {
    try {
      res.json({
        success: true,
        data: {
          consumeRate: pointsConfig.consumeRate,
          deductionRate: pointsConfig.deductionRate,
          types: pointsConfig.types
        }
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = new PointsController();
