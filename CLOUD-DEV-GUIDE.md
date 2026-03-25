# 薪资计算小程序 - 微信云开发快速入门

## 一、环境准备

### 前置条件
- 已注册微信小程序账号（https://mp.weixin.qq.com）
- 已安装微信开发者工具
- 小程序已备案或处于开发/测试状态

### 开通微信云开发
1. 打开小程序后台：https://mp.weixin.qq.com
2. 进入 **云开发** → **环境管理**
3. 点击 **新建环境**
   - 环境名称：`salary-prod` 或 `salary-dev`
   - 数据库容量：选择初始配额（可后续升级）
4. 记录 **环境 ID**（形如 `salary-prod-xxx`）

---

## 二、创建数据库集合

在微信小程序后台的云开发控制台中创建以下集合：

### 1. users 集合
```javascript
{
  "_id": "ObjectId",
  "openid": "String",
  "nickname": "String",
  "avatarUrl": "String",
  "createTime": "Date",
  "updateTime": "Date"
}
```

### 2. dailyRecords 集合
```javascript
{
  _id: "ObjectId",
  userId: "ObjectId",
  recordDate: "Date",
  amount: "Number",
  type: "Number",
  createTime: "Date"
}
```

### 3. monthlyConfigs 集合
```javascript
{
  _id: "ObjectId",
  userId: "ObjectId",
  yearMonth: "String",
  fullAttendance: "Boolean",
  createTime: "Date",
  updateTime: "Date"
}
```

### 集合权限配置
为每个集合设置数据库访问规则（推荐创建时默认为 **仅创建者可读写**）：

```json
{
  "read": "doc.userId == auth.uid || auth.uid == null",
  "write": "doc.userId == auth.uid"
}
```

---

## 三、上传云函数

### 步骤
1. 在微信开发者工具中打开项目
2. 右键点击 **cloudfunctions** 文件夹 → **上传所有云函数**
3. 或逐个上传：`login`, `getRecords`, `addRecord`, `deleteRecord`, `calcSalary`, `setFullAttendance`

### 云函数列表
| 函数名 | 功能 |
|-------|-----|
| login | 微信登录、创建/更新用户 |
| getRecords | 获取某月的所有业绩记录 |
| addRecord | 添加新增或退款记录 |
| deleteRecord | 删除记录 |
| calcSalary | 计算薪资（纯计算，无需存储） |
| setFullAttendance | 设置全勤状态 |

---

## 四、配置小程序代码

### 1. 更新 app.js 中的环境 ID
```javascript
wx.cloud.init({
  env: 'salary-prod-xxx'  // 替换为你的环境 ID
});
```

### 2. 项目结构
```
项目根目录/
├── cloudfunctions/          # 云函数（已生成）
│   ├── login/
│   ├── getRecords/
│   ├── addRecord/
│   ├── deleteRecord/
│   ├── calcSalary/
│   └── setFullAttendance/
├── miniprogram/
│   ├── pages/
│   │   ├── index/          # 薪资计算页
│   │   └── daily/          # 月度统计页（已改造使用云函数）
│   ├── utils/
│   │   ├── request-cloud.js   # 新增：云函数调用封装
│   │   ├── auth-cloud.js      # 新增：登录管理
│   │   └── salary.js          # 薪资计算逻辑
│   ├── app.js               # 改造：初始化云开发
│   └── app.json
└── project.config.json
```

---

## 五、数据流向示意

```
小程序
  ↓
callCloudFunction('functionName', { data })
  ↓
云函数处理：
  • 验证用户身份（wxContext.OPENID）
  • 操作云数据库
  • 返回结果
  ↓
小程序接收 result.data
  ↓
更新 UI
```

---

## 六、测试

### 本地测试
1. 微信开发者工具 → **项目设置** → 勾选 **使用云开发**
2. 预览小程序
3. 登录：自动触发 `login` 云函数
4. 添加业绩：调用 `addRecord` 云函数
5. 查看记录：调用 `getRecords` 云函数
6. 设置全勤：调用 `setFullAttendance` 云函数

### 云控制台验证
1. 打开小程序后台 → 云开发 → 数据库
2. 查看三个集合中是否有新增数据
3. 检查云函数调用日志（**云函数** → **日志**）

---

## 七、常见问题

### Q: 云函数调用超时
**A:** 检查网络连接、确保小程序已授权云开发权限，或增加云函数超时时间（控制台配置）

### Q: 权限不足错误
**A:** 检查集合的数据库访问规则，确保允许认证用户读写

### Q: 本地数据无法同步
**A:** 云开发版本已完全使用云数据库，不再使用本地 wx.setStorageSync，如需离线功能需另外配置

### Q: 如何查看用户数据
**A:** 小程序后台 → 云开发 → 数据库 → 选择集合 → 查看文档

---

## 八、成本预估（阿里云/腾讯云示例）

| 项目 | 免费额度 | 超额费用 |
|-----|--------|--------|
| 数据库容量 | 2GB | ¥0.5/GB/月 |
| 云函数调用 | 100万次/月 | ¥0.002/万次 |
| 云函数计算时间 | 40万GB·秒/月 | ¥0.00011/GB·秒 |
| 存储容量 | 5GB | ¥0.005/GB/月 |

**典型用法**：一个销售员使用，月产生 ~1000 次数据库操作，基本在免费额度内

---

## 九、后续优化建议

1. **离线缓存**：使用 `wx.setStorageSync` 本地缓存，减少云函数调用
2. **数据预加载**：页面进入时预加载当月数据
3. **错误处理**：完善网络错误、云函数错误处理
4. **性能优化**：使用云数据库索引加速查询
5. **用户认证**：集成更多微信开放数据（如头像、昵称等）

---

## 十、总结

✅ **云开发版本优势：**
- 无需管理服务器
- 小程序原生集成
- 自动扩展
- 按量计费

⚠️ **注意事项：**
- 确保云环境 ID 正确
- 集合权限配置正确
- 云函数上传完成
- 本地测试充分

🎉 **部署完成后，小程序可直接使用！**
