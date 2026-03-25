const TIERS = [
  { min: 0, max: 8001, rate: 0.05, bonus: 0, label: '0-8000档' },
  { min: 8001, max: 17001, rate: 0.10, bonus: 0, label: '8001-17000档' },
  { min: 17001, max: 24001, rate: 0.15, bonus: 0, label: '17001-24000档' },
  { min: 24001, max: 32001, rate: 0.20, bonus: 700, label: '24001-32000档' },
  { min: 32001, max: 40001, rate: 0.24, bonus: 1500, label: '32001-40000档' },
  { min: 40001, max: 50001, rate: 0.26, bonus: 2200, label: '40001-50000档' },
  { min: 50001, max: 60001, rate: 0.28, bonus: 3200, label: '50001-60000档' },
  { min: 60001, max: Infinity, rate: 0.30, bonus: null, label: '60001+档' },
];

const BASE_SALARY = 3300;
const FULL_ATTENDANCE_BONUS = 300;

function getTier(perf) {
  return TIERS.find(t => perf >= t.min && perf < t.max) || TIERS[0];
}

function getTierBonus(tier, perf) {
  if (tier.bonus !== null) return tier.bonus;
  return 4200 + Math.floor((perf - 60001) / 10000) * 1000;
}

function getTierLabel(tier, perf) {
  if (tier.bonus !== null) return tier.label;
  const base = Math.floor((perf - 60001) / 10000) * 10000 + 60001;
  return `${(base / 10000).toFixed(0)}-${((base + 10000) / 10000).toFixed(0)}万档`;
}

function fmt(num) {
  return num.toFixed(2);
}

exports.main = async (event, context) => {
  const { performance, fullAttendance } = event;

  try {
    const perf = parseFloat(performance);
    const tier = getTier(perf);
    const commission = perf * tier.rate;
    const bonus = getTierBonus(tier, perf);
    const attendance = fullAttendance ? FULL_ATTENDANCE_BONUS : 0;
    const total = BASE_SALARY + commission + bonus + attendance;

    return {
      code: 0,
      message: '计算成功',
      data: {
        tierLabel: getTierLabel(tier, perf),
        rateText: (tier.rate * 100).toFixed(0) + '%',
        commission: fmt(commission),
        bonus: fmt(bonus),
        bonusNum: bonus,
        attendance: fmt(attendance),
        total: fmt(total),
        totalNum: total
      }
    };
  } catch (err) {
    return {
      code: -1,
      message: '计算失败: ' + err.message
    };
  }
};
