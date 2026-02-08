const db = require('../utils/database');

class PointsLog {
  // 创建积分记录
  static async create(data) {
    const { member_id, points, type, description } = data;
    const result = await db.run(
      'INSERT INTO points_log (member_id, points, type, description) VALUES (?, ?, ?, ?)',
      [member_id, points, type, description]
    );
    return this.findById(result.id);
  }

  // 根据ID查找
  static async findById(id) {
    return await db.get('SELECT * FROM points_log WHERE id = ?', [id]);
  }

  // 获取会员积分记录
  static async findByMemberId(memberId, limit = 50) {
    return await db.query(
      'SELECT * FROM points_log WHERE member_id = ? ORDER BY created_at DESC LIMIT ?',
      [memberId, limit]
    );
  }

  // 获取所有积分记录
  static async findAll(filters = {}) {
    let sql = 'SELECT p.*, m.phone, m.name FROM points_log p LEFT JOIN members m ON p.member_id = m.id WHERE 1=1';
    const params = [];

    if (filters.member_id) {
      sql += ' AND p.member_id = ?';
      params.push(filters.member_id);
    }

    if (filters.type) {
      sql += ' AND p.type = ?';
      params.push(filters.type);
    }

    if (filters.start_date) {
      sql += ' AND p.created_at >= ?';
      params.push(filters.start_date);
    }

    if (filters.end_date) {
      sql += ' AND p.created_at <= ?';
      params.push(filters.end_date);
    }

    sql += ' ORDER BY p.created_at DESC';

    if (filters.limit) {
      sql += ' LIMIT ?';
      params.push(filters.limit);
    }

    return await db.query(sql, params);
  }

  // 清零过期积分
  static async expirePoints(year) {
    const members = await db.query('SELECT id, points FROM members WHERE points > 0');
    
    for (const member of members) {
      // 记录清零
      await this.create({
        member_id: member.id,
        points: -member.points,
        type: 'expire',
        description: `${year}年底积分清零`
      });
      
      // 更新会员积分
      await db.run('UPDATE members SET points = 0 WHERE id = ?', [member.id]);
    }
    
    return members.length;
  }
}

module.exports = PointsLog;
