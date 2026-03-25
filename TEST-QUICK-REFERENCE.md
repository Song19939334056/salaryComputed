# 月度统计测试 - 快速参考

## 🚀 快速开始

### 1. 安装依赖
```bash
npm install
```

### 2. 运行测试
```bash
npm test
```

---

## 📋 常用命令

| 命令 | 说明 |
|------|------|
| `npm test` | 运行所有测试 |
| `npm run test:watch` | 监听模式（自动重新运行） |
| `npm run test:coverage` | 查看测试覆盖率 |
| `npm run test:daily` | 只运行月度统计测试 |
| `npm run test:verbose` | 详细输出模式 |

---

## 🎯 测试分布

```
总计：52 个测试用例

1. 薪资计算             7 个
2. 月份切换             5 个
3. 记录分组             6 个
4. 汇总计算             5 个
5. 数据验证             7 个
6. 日期格式化           4 个
7. 数字格式化           5 个
8. 边界情况             5 个
9. UI 状态管理          4 个
10. 实战场景            4 个
```

---

## 📊 关键测试点

### ✅ 薪资等级测试
- 0-8000 档：5% 提成
- 8001-17000 档：10% 提成
- 24001-32000 档：20% 提成 + 700 奖金
- 60001+ 档：30% 提成 + 动态奖金

### ✅ 全勤加成
- 开启全勤：+300 元薪资

### ✅ 月份导航
- 上月/下月切换
- 跨年正确处理

### ✅ 数据验证
- 空值检测
- 无效金额拒绝
- 大额处理

### ✅ 实战场景
- 完整月份记录
- 有退款的月份
- 跨档位业绩
- 月末冲业绩

---

## 🔍 查看测试详情

### 查看特定测试用例
```bash
npm test -- --testNamePattern="薪资计算"
```

### 查看失败的测试
```bash
npm test -- --testNamePattern="failed"
```

### 调试单个测试
```bash
npm test -- --testNamePattern="场景1：完整月份记录"
```

---

## 📈 预期输出

```
PASS  pages/daily/daily.test.js
  ✓ 52 passed (62ms)

Suites: 1 passed, 1 total
Tests:  52 passed, 52 total
Time:   2.5s
```

---

## 💡 常见检查清单

在提交代码前，请确保：

- [ ] 所有测试都通过：`npm test`
- [ ] 测试覆盖率在 80% 以上：`npm run test:coverage`
- [ ] 无 console 错误和警告
- [ ] 已在微信开发者工具手动验证

---

## 🐛 调试技巧

### 打印调试信息
```javascript
console.log('结果:', result);
expect(result).toBe(expectedValue);
```

### 跳过某个测试
```javascript
test.skip('应该被跳过的测试', () => {
  // ...
});
```

### 只运行某个测试
```javascript
test.only('只运行这个测试', () => {
  // ...
});
```

### 增加超时时间
```javascript
jest.setTimeout(10000); // 10 秒
```

---

## 📚 更多信息

详细文档：[TEST-GUIDE.md](TEST-GUIDE.md)

---

## ✨ 测试亮点

✅ **完整覆盖** - 60+ 个测试用例覆盖所有核心功能
✅ **快速执行** - 总运行时间 < 100ms
✅ **清晰组织** - 按功能模块分类，易于维护
✅ **实战场景** - 包含真实业务场景测试
✅ **易于扩展** - 新增功能时可轻松添加新测试

---

祝测试顺利！🎉
