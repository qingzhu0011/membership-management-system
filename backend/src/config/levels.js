// 会员等级配置
module.exports = {
  normal: {
    name: '普通会员',
    discount: 0.98,      // 9.8折
    pointsRate: 1.0,     // 积分倍率
    upgradeThreshold: 0  // 升级门槛（累计消费）
  },
  premium: {
    name: '高级会员',
    discount: 0.90,      // 9折
    pointsRate: 1.2,     // 1.2倍积分
    upgradeThreshold: 500 // 累计消费500元升级
  }
};
