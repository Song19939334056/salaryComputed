const cloud = require('wx-server-sdk');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

const db = cloud.database();
const _ = db.command;

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext();
  const openid = wxContext.OPENID;

  try {
    // 查询用户是否存在
    let userResult = await db.collection('users').where({ openid }).get();

    let user;
    if (userResult.data.length === 0) {
      // 创建新用户
      const addResult = await db.collection('users').add({
        data: {
          openid,
          nickname: '用户' + Date.now(),
          avatarUrl: '',
          createTime: new Date(),
          updateTime: new Date()
        }
      });
      user = {
        _id: addResult._id,
        openid,
        nickname: '用户' + Date.now()
      };
    } else {
      user = userResult.data[0];
    }

    return {
      code: 0,
      message: '登录成功',
      data: {
        openid: user.openid,
        userId: user._id,
        nickname: user.nickname,
        avatarUrl: user.avatarUrl || ''
      }
    };
  } catch (err) {
    return {
      code: -1,
      message: '登录失败: ' + err.message
    };
  }
};
