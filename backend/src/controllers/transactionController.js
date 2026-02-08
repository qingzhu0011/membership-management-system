const Transaction = require('../models/Transaction');
const Member = require('../models/Member');
const PointsLog = require('../models/PointsLog');
const levels = require('../config/levels');
const pointsConfig = require('../config/points');

class TransactionController {
  // 创建消费记录
  async create(req, res) {
    try {
      const { member_id, amount, category, use_points = 0 } = req.body;
      
      // 获取会员信息
      const member = await Member.findById(member_id);
      if (!member) {
        return res.status(404).json({ error: '会员不存在' });
      }
      
      if (member.status === 'frozen') {
        return res.status(400).json({ error: '会员已冻结，无法消费' });
      }
      
      // 获取会员等级配置
      const levelConfig = levels[member.level];
      const discount = levelConfig.discount;
      
      // 计算积分抵扣
      let pointsDeduction = 0;
      if (use_points > 0) {
        if (use_points > member.points) {
          return res.status(400).json({ error: '积分不足' });
        }
        pointsDeduction = pointsConfig.calculateDeduction(use_points);
      }
      
      // 计算最终金额
      const discountedAmount = amount * discount;
      const finalAmount = Math.max(0, discountedAmount - pointsDeduction);
      
      // 检查余额
      if (finalAmount > member.balance) {
        return res.status(400).json({ error: '余额不足' });
      }
      
      // 计算获得积分
      const pointsEarned = pointsConfig.calculatePoints(finalAmount, levelConfig.pointsRate);
      
      // 创建消费记录
      const transaction = await Transaction.create({
        member_id,
        amount,
        discount,
        final_amount: finalAmount,
        points_earned: pointsEarned,
        points_used: use_points,
        category
      });
      
      // 更新会员余额
      await Member.updateBalance(member_id, -finalAmount);
      
      // 更新会员积分
      if (use_points > 0) {
        await Member.updatePoints(member_id, -use_points);
        await PointsLog.create({
          member_id,
          points: -use_points,
          type: pointsConfig.types.DEDUCTION,
          description: `消费抵扣 ${use_points} 积分`
        });
      }
      
      if (pointsEarned > 0) {
        await Member.updatePoints(member_id, pointsEarned);
        await PointsLog.create({
          member_id,
          points: pointsEarned,
          type: pointsConfig.types.CONSUME,
          description: `消费获得 ${pointsEarned} 积分`
        });
      }
      
      // 更新累计消费并检查升级
      await Member.updateTotalSpent(member_id, finalAmount);
      
      res.json({ success: true, data: transaction });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // 获取消费记录列表
  async list(req, res) {
    try {
      const { member_id, start_date, end_date, category, limit } = req.query;
      const transactions = await Transaction.findAll({
        member_id,
        start_date,
        end_date,
        category,
        limit
      });
      res.json({ success: true, data: transactions });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // 获取会员消费记录
  async getByMemberId(req, res) {
    try {
      const { member_id } = req.params;
      const { limit = 50 } = req.query;
      const transactions = await Transaction.findByMemberId(member_id, limit);
      res.json({ success: true, data: transactions });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // 获取统计信息
  async getStats(req, res) {
    try {
      const { start_date, end_date } = req.query;
      const stats = await Transaction.getStats({ start_date, end_date });
      const byCategory = await Transaction.getStatsByCategory({ start_date, end_date });
      
      res.json({
        success: true,
        data: {
          ...stats,
          byCategory
        }
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = new TransactionController();
