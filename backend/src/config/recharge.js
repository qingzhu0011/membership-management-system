// 储值赠送规则
module.exports = {
  bonusRules: {
    100: 10,    // 充100送10
    500: 60,    // 充500送60
    1000: 150   // 充1000送150
  },
  
  // 计算赠送金额
  calculateBonus(amount) {
    const rules = Object.entries(this.bonusRules)
      .map(([threshold, bonus]) => ({ threshold: Number(threshold), bonus }))
      .sort((a, b) => b.threshold - a.threshold);
    
    for (const rule of rules) {
      if (amount >= rule.threshold) {
        return rule.bonus;
      }
    }
    return 0;
  }
};
