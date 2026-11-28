// 一次性清理：删除排行榜里未授权的“玩家XXXX”记录
// 部署后在云开发控制台「云函数 → cleanRanks → 测试」运行一次即可
const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

exports.main = async () => {
  const db = cloud.database();
  const col = db.collection('mr_ranks');
  let deleted = 0, checked = 0;

  // 分批读取，最多处理 1000 条
  for (let page = 0; page < 10; page++) {
    const res = await col.skip(page * 100).limit(100).get();
    const docs = res.data || [];
    if (!docs.length) break;
    checked += docs.length;
    for (const d of docs) {
      const name = String(d.name || '');
      if (/^玩家\d{4,6}$/.test(name)) {
        try {
          await col.doc(d._id).remove();
          deleted++;
        } catch (e) { /* 忽略单条失败 */ }
      }
    }
    if (docs.length < 100) break;
  }

  return { checked, deleted };
};
