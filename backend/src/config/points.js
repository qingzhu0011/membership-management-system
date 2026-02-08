// 积分配置
module.exports = {
  // 消费积分规则：1元 = 1积分
  consumeRate: 1,
  
  // 积分抵扣规则：100积分 = 1元
  deductionRate: 100,
  
  // 积分类型
  types: {
    CONSUME: 'consume',      // 消费获得
    DEDUCTION: 'deduction',  // 积分抵扣
    EXPIRE: 'expire',        // 过期清零
    MANUAL: 'manual'         // 手动调整
  },
  
  // 计算消费积分
  calculatePoints(amount, pointsRate = 1.0) {
    return Math.floor(amount * this.consumeRate * pointsRate);
  },
  
  // 计算积分抵扣金额
  calculateDeduction(points) {
    return Math.floor(points / this.deductionRate);
  }
};
