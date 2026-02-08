const db = require('../utils/database');

class CardCode {
  // 生成卡密
  static generateCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 12; i++) {
      if (i > 0 && i % 4 === 0) code += '-';
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    return code;
  }

  // 批量创建卡密
  static async createBatch(count) {
    const codes = [];
    for (let i = 0; i < count; i++) {
      const code = this.generateCode();
      const result = await db.run(
        'INSERT INTO card_codes (code) VALUES (?)',
        [code]
      );
      codes.push({ id: result.id, code });
    }
    return codes;
  }

  // 根据卡密查找
  static async findByCode(code) {
    return await db.get('SELECT * FROM card_codes WHERE code = ?', [code]);
  }

  // 使用卡密
  static async use(code, memberId) {
    const card = await this.findByCode(code);
    
    if (!card) {
      throw new Error('卡密不存在');
    }
    
    if (card.status === 'used') {
      throw new Error('卡密已被使用');
    }
    
    await db.run(
      'UPDATE card_codes SET status = ?, used_by = ?, used_at = CURRENT_TIMESTAMP WHERE code = ?',
      ['used', memberId, code]
    );
    
    return this.findByCode(code);
  }

  // 获取所有卡密
  static async findAll(filters = {}) {
    let sql = 'SELECT * FROM card_codes WHERE 1=1';
    const params = [];

    if (filters.status) {
      sql += ' AND status = ?';
      params.push(filters.status);
    }

    sql += ' ORDER BY created_at DESC';

    if (filters.limit) {
      sql += ' LIMIT ?';
      params.push(filters.limit);
    }

    return await db.query(sql, params);
  }

  // 统计
  static async getStats() {
    const total = await db.get('SELECT COUNT(*) as count FROM card_codes');
    const byStatus = await db.query(
      'SELECT status, COUNT(*) as count FROM card_codes GROUP BY status'
    );

    return {
      total: total.count,
      byStatus
    };
  }
}

module.exports = CardCode;
