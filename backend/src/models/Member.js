const db = require('../utils/database');
const levels = require('../config/levels');

class Member {
  // 创建会员
  static async create(data) {
    const { phone, name, created_by } = data;
    const result = await db.run(
      'INSERT INTO members (phone, name, created_by) VALUES (?, ?, ?)',
      [phone, name, created_by]
    );
    return this.findById(result.id);
  }

  // 根据ID查找
  static async findById(id) {
    return await db.get('SELECT * FROM members WHERE id = ?', [id]);
  }

  // 根据手机号查找
  static async findByPhone(phone) {
    return await db.get('SELECT * FROM members WHERE phone = ?', [phone]);
  }

  // 获取所有会员
  static async findAll(filters = {}) {
    let sql = 'SELECT * FROM members WHERE 1=1';
    const params = [];

    if (filters.status) {
      sql += ' AND status = ?';
      params.push(filters.status);
    }

    if (filters.level) {
      sql += ' AND level = ?';
      params.push(filters.level);
    }

    if (filters.search) {
      sql += ' AND (phone LIKE ? OR name LIKE ?)';
      params.push(`%${filters.search}%`, `%${filters.search}%`);
    }

    sql += ' ORDER BY created_at DESC';

    if (filters.limit) {
      sql += ' LIMIT ?';
      params.push(filters.limit);
    }

    return await db.query(sql, params);
  }

  // 更新会员信息
  static async update(id, data) {
    const fields = [];
    const params = [];

    Object.keys(data).forEach(key => {
      if (data[key] !== undefined) {
        fields.push(`${key} = ?`);
        params.push(data[key]);
      }
    });

    fields.push('updated_at = CURRENT_TIMESTAMP');
    params.push(id);

    await db.run(
      `UPDATE members SET ${fields.join(', ')} WHERE id = ?`,
      params
    );

    return this.findById(id);
  }

  // 更新余额
  static async updateBalance(id, amount) {
    await db.run(
      'UPDATE members SET balance = balance + ? WHERE id = ?',
      [amount, id]
    );
    return this.findById(id);
  }

  // 更新积分
  static async updatePoints(id, points) {
    await db.run(
      'UPDATE members SET points = points + ? WHERE id = ?',
      [points, id]
    );
    return this.findById(id);
  }

  // 更新累计消费并检查升级
  static async updateTotalSpent(id, amount) {
    const member = await this.findById(id);
    const newTotal = member.total_spent + amount;

    // 检查是否需要升级
    let newLevel = member.level;
    if (member.level === 'normal' && newTotal >= levels.premium.upgradeThreshold) {
      newLevel = 'premium';
    }

    await db.run(
      'UPDATE members SET total_spent = ?, level = ? WHERE id = ?',
      [newTotal, newLevel, id]
    );

    return this.findById(id);
  }

  // 冻结/解冻会员
  static async updateStatus(id, status) {
    await db.run('UPDATE members SET status = ? WHERE id = ?', [status, id]);
    return this.findById(id);
  }

  // 删除会员
  static async delete(id) {
    await db.run('DELETE FROM members WHERE id = ?', [id]);
  }

  // 统计
  static async getStats() {
    const total = await db.get('SELECT COUNT(*) as count FROM members');
    const byLevel = await db.query(
      'SELECT level, COUNT(*) as count FROM members GROUP BY level'
    );
    const byStatus = await db.query(
      'SELECT status, COUNT(*) as count FROM members GROUP BY status'
    );

    return {
      total: total.count,
      byLevel,
      byStatus
    };
  }
}

module.exports = Member;
