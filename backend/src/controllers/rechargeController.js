const Recharge = require('../models/Recharge');
const Member = require('../models/Member');
const rechargeConfig = require('../config/recharge');

class RechargeController {
  // 创建储值记录
  async create(req, res) {
    try {
      const { member_id, amount } = req.body;
      
      // 获取会员信息
      const member = await Member.findById(member_id);
      if (!member) {
        return res.status(404).json({ error: '会员不存在' });
      }
      
      if (member.status === 'frozen') {
        return res.status(400).json({ error: '会员已冻结，无法储值' });
      }
      
      // 计算赠送金额
      const bonus = rechargeConfig.calculateBonus(amount);
      const total = amount + bonus;
      
      // 创建储值记录
      const recharge = await Recharge.create({
        member_id,
        amount,
        bonus,
        total
      });
      
      // 更新会员余额
      await Member.updateBalance(member_id, total);
      
      res.json({
        success: true,
        data: {
          ...recharge,
          bonus_info: bonus > 0 ? `充${amount}送${bonus}` : '无赠送'
        }
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // 获取储值记录列表
  async list(req, res) {
    try {
      const { member_id, start_date, end_date, limit } = req.query;
      const recharges = await Recharge.findAll({
        member_id,
        start_date,
        end_date,
        limit
      });
      res.json({ success: true, data: recharges });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // 获取会员储值记录
  async getByMemberId(req, res) {
    try {
      const { member_id } = req.params;
      const { limit = 50 } = req.query;
      const recharges = await Recharge.findByMemberId(member_id, limit);
      res.json({ success: true, data: recharges });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // 获取统计信息
  async getStats(req, res) {
    try {
      const { start_date, end_date } = req.query;
      const stats = await Recharge.getStats({ start_date, end_date });
      res.json({ success: true, data: stats });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // 获取充值规则
  async getRules(req, res) {
    try {
      res.json({
        success: true,
        data: rechargeConfig.bonusRules
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = new RechargeController();
