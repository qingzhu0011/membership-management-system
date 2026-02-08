const db = require('../utils/database');

class Recharge {
  // 创建储值记录
  static async create(data) {
    const { member_id, amount, bonus, total } = data;
    const result = await db.run(
      'INSERT INTO recharges (member_id, amount, bonus, total) VALUES (?, ?, ?, ?)',
      [member_id, amount, bonus, total]
    );
    return this.findById(result.id);
  }

  // 根据ID查找
  static async findById(id) {
    return await db.get('SELECT * FROM recharges WHERE id = ?', [id]);
  }

  // 获取会员储值记录
  static async findByMemberId(memberId, limit = 50) {
    return await db.query(
      'SELECT * FROM recharges WHERE member_id = ? ORDER BY created_at DESC LIMIT ?',
      [memberId, limit]
    );
  }

  // 获取所有储值记录
  static async findAll(filters = {}) {
    let sql = 'SELECT r.*, m.phone, m.name FROM recharges r LEFT JOIN members m ON r.member_id = m.id WHERE 1=1';
    const params = [];

    if (filters.member_id) {
      sql += ' AND r.member_id = ?';
      params.push(filters.member_id);
    }

    if (filters.start_date) {
      sql += ' AND r.created_at >= ?';
      params.push(filters.start_date);
    }

    if (filters.end_date) {
      sql += ' AND r.created_at <= ?';
      params.push(filters.end_date);
    }

    sql += ' ORDER BY r.created_at DESC';

    if (filters.limit) {
      sql += ' LIMIT ?';
      params.push(filters.limit);
    }

    return await db.query(sql, params);
  }

  // 统计
  static async getStats(filters = {}) {
    let sql = 'SELECT COUNT(*) as count, SUM(amount) as total_amount, SUM(bonus) as total_bonus, SUM(total) as total FROM recharges WHERE 1=1';
    const params = [];

    if (filters.start_date) {
      sql += ' AND created_at >= ?';
      params.push(filters.start_date);
    }

    if (filters.end_date) {
      sql += ' AND created_at <= ?';
      params.push(filters.end_date);
    }

    return await db.get(sql, params);
  }
}

module.exports = Recharge;
