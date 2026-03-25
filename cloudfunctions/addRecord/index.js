const cloud = require('wx-server-sdk');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

const db = cloud.database();

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext();
  const openid = wxContext.OPENID;
  const { recordDate, amount, type } = event;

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

    // 添加记录
    const addResult = await db.collection('dailyRecords').add({
      data: {
        userId: userId,
        recordDate: new Date(recordDate),
        amount: parseFloat(amount),
        type: type || 1,  // 1=新增 2=退款
        createTime: new Date()
      }
    });

    return {
      code: 0,
      message: '记录添加成功',
      data: {
        id: addResult._id,
        recordDate: recordDate,
        amount: amount,
        type: type
      }
    };
  } catch (err) {
    return {
      code: -1,
      message: '添加记录失败: ' + err.message
    };
  }
};
