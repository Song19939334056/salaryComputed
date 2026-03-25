const cloud = require('wx-server-sdk');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

const db = cloud.database();
const _ = db.command;

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext();
  const openid = wxContext.OPENID;
  const { yearMonth, fullAttendance } = event;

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

    // 查询是否已存在该配置
    const configResult = await db.collection('monthlyConfigs')
      .where({
        userId: userId,
        yearMonth: yearMonth
      })
      .get();

    let result;
    if (configResult.data.length === 0) {
      // 新增配置
      result = await db.collection('monthlyConfigs').add({
        data: {
          userId: userId,
          yearMonth: yearMonth,
          fullAttendance: fullAttendance,
          createTime: new Date(),
          updateTime: new Date()
        }
      });
    } else {
      // 更新配置
      result = await db.collection('monthlyConfigs')
        .where({
          userId: userId,
          yearMonth: yearMonth
        })
        .update({
          data: {
            fullAttendance: fullAttendance,
            updateTime: new Date()
          }
        });
    }

    return {
      code: 0,
      message: '设置成功',
      data: {
        yearMonth: yearMonth,
        fullAttendance: fullAttendance
      }
    };
  } catch (err) {
    return {
      code: -1,
      message: '设置失败: ' + err.message
    };
  }
};
