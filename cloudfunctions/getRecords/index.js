const cloud = require('wx-server-sdk');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

const db = cloud.database();
const _ = db.command;

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext();
  const openid = wxContext.OPENID;
  const { yearMonth } = event;

  try {
    // 获取用户 ID
    const userResult = await db.collection('users').where({ openid }).get();
    if (userResult.data.length === 0) {
      return {
        code: -1,
        message: '用户不存在'
      };
    }

    const userId = userResult.data[0]._id;

    // 解析年月，获取开始和结束日期
    const [year, month] = yearMonth.split('-').map(Number);
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    // 查询该月的所有记录
    const recordsResult = await db.collection('dailyRecords')
      .where({
        userId: userId,
        recordDate: _.gte(startDate).and(_.lte(endDate))
      })
      .orderBy('recordDate', 'asc')
      .get();

    const records = recordsResult.data;

    // 计算总业绩
    const totalPerf = records.reduce((sum, r) => sum + r.amount, 0);

    // 获取全勤状态
    const configResult = await db.collection('monthlyConfigs')
      .where({
        userId: userId,
        yearMonth: yearMonth
      })
      .get();

    const fullAttendance = configResult.data.length > 0 ? configResult.data[0].fullAttendance : false;

    return {
      code: 0,
      message: '查询成功',
      data: {
        records: records.map(r => ({
          id: r._id,
          day: new Date(r.recordDate).getDate(),
          performance: r.amount,
          performanceLabel: r.amount > 0 ? r.amount.toLocaleString() : '-' + Math.abs(r.amount).toLocaleString(),
          type: r.type
        })),
        totalPerf: totalPerf,
        fullAttendance: fullAttendance
      }
    };
  } catch (err) {
    return {
      code: -1,
      message: '查询失败: ' + err.message
    };
  }
};
