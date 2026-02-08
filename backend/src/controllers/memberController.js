const Member = require('../models/Member');
const CardCode = require('../models/CardCode');
const levels = require('../config/levels');

class MemberController {
  // 创建会员
  async create(req, res) {
    try {
      const { phone, name } = req.body;
      
      // 检查手机号是否已存在
      const existing = await Member.findByPhone(phone);
      if (existing) {
        return res.status(400).json({ error: '手机号已存在' });
      }
      
      const member = await Member.create({
        phone,
        name,
        created_by: req.user?.username || 'system'
      });
      
      res.json({ success: true, data: member });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // 卡密开卡
  async activateByCode(req, res) {
    try {
      const { phone, name, code } = req.body;
      
      // 验证卡密
      const card = await CardCode.findByCode(code);
      if (!card) {
        return res.status(400).json({ error: '卡密不存在' });
      }
      if (card.status === 'used') {
        return res.status(400).json({ error: '卡密已被使用' });
      }
      
      // 检查手机号是否已存在
      const existing = await Member.findByPhone(phone);
      if (existing) {
        return res.status(400).json({ error: '手机号已存在' });
      }
      
      // 创建会员
      const member = await Member.create({
        phone,
        name,
        created_by: 'card_code'
      });
      
      // 使用卡密
      await CardCode.use(code, member.id);
      
      res.json({ success: true, data: member });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // 获取会员列表
  async list(req, res) {
    try {
      const { status, level, search, limit } = req.query;
      const members = await Member.findAll({ status, level, search, limit });
      res.json({ success: true, data: members });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // 根据手机号搜索
  async searchByPhone(req, res) {
    try {
      const { phone } = req.params;
      const member = await Member.findByPhone(phone);
      
      if (!member) {
        return res.status(404).json({ error: '会员不存在' });
      }
      
      res.json({ success: true, data: member });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // 获取会员详情
  async getById(req, res) {
    try {
      const { id } = req.params;
      const member = await Member.findById(id);
      
      if (!member) {
        return res.status(404).json({ error: '会员不存在' });
      }
      
      res.json({ success: true, data: member });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // 更新会员信息
  async update(req, res) {
    try {
      const { id } = req.params;
      const { name } = req.body;
      
      const member = await Member.update(id, { name });
      res.json({ success: true, data: member });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // 冻结/解冻会员
  async updateStatus(req, res) {
    try {
      const { id } = req.params;
      const { status } = req.body;
      
      if (!['active', 'frozen'].includes(status)) {
        return res.status(400).json({ error: '无效的状态' });
      }
      
      const member = await Member.updateStatus(id, status);
      res.json({ success: true, data: member });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // 删除会员
  async delete(req, res) {
    try {
      const { id } = req.params;
      await Member.delete(id);
      res.json({ success: true, message: '删除成功' });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // 获取统计信息
  async getStats(req, res) {
    try {
      const stats = await Member.getStats();
      res.json({ success: true, data: stats });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // 获取等级配置
  async getLevels(req, res) {
    try {
      res.json({ success: true, data: levels });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = new MemberController();
