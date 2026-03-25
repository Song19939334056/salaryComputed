const cloud = require('wx-server-sdk');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

const db = cloud.database();

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext();
  const openid = wxContext.OPENID;
  const { recordId } = event;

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

    // 验证记录所有者，然后删除
    const recordResult = await db.collection('dailyRecords')
      .where({
        _id: recordId,
        userId: userId
      })
      .remove();

    if (recordResult.deleted === 0) {
      return {
        code: -1,
        message: '记录不存在或无权限删除'
      };
    }

    return {
      code: 0,
      message: '删除成功',
      data: {
        deleted: recordResult.deleted
      }
    };
  } catch (err) {
    return {
      code: -1,
      message: '删除失败: ' + err.message
    };
  }
};
