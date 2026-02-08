const db = require('../utils/database');

class Transaction {
  // 创建消费记录
  static async create(data) {
    const { member_id, amount, discount, final_amount, points_earned, points_used, category } = data;
    const result = await db.run(
      `INSERT INTO transactions (member_id, amount, discount, final_amount, points_earned, points_used, category)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [member_id, amount, discount, final_amount, points_earned, points_used, category]
    );
    return this.findById(result.id);
  }

  // 根据ID查找
  static async findById(id) {
    return await db.get('SELECT * FROM transactions WHERE id = ?', [id]);
  }

  // 获取会员消费记录
  static async findByMemberId(memberId, limit = 50) {
    return await db.query(
      'SELECT * FROM transactions WHERE member_id = ? ORDER BY created_at DESC LIMIT ?',
      [memberId, limit]
    );
  }

  // 获取所有消费记录
  static async findAll(filters = {}) {
    let sql = 'SELECT t.*, m.phone, m.name FROM transactions t LEFT JOIN members m ON t.member_id = m.id WHERE 1=1';
    const params = [];

    if (filters.member_id) {
      sql += ' AND t.member_id = ?';
      params.push(filters.member_id);
    }

    if (filters.start_date) {
      sql += ' AND t.created_at >= ?';
      params.push(filters.start_date);
    }

    if (filters.end_date) {
      sql += ' AND t.created_at <= ?';
      params.push(filters.end_date);
    }

    if (filters.category) {
      sql += ' AND t.category = ?';
      params.push(filters.category);
    }

    sql += ' ORDER BY t.created_at DESC';

    if (filters.limit) {
      sql += ' LIMIT ?';
      params.push(filters.limit);
    }

    return await db.query(sql, params);
  }

  // 统计
  static async getStats(filters = {}) {
    let sql = 'SELECT COUNT(*) as count, SUM(final_amount) as total FROM transactions WHERE 1=1';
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

  // 按分类统计
  static async getStatsByCategory(filters = {}) {
    let sql = 'SELECT category, COUNT(*) as count, SUM(final_amount) as total FROM transactions WHERE 1=1';
    const params = [];

    if (filters.start_date) {
      sql += ' AND created_at >= ?';
      params.push(filters.start_date);
    }

    if (filters.end_date) {
      sql += ' AND created_at <= ?';
      params.push(filters.end_date);
    }

    sql += ' GROUP BY category';

    return await db.query(sql, params);
  }
}

module.exports = Transaction;
