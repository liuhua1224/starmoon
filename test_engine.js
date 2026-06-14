// 测试 TarotEngine 逻辑
const fs = require('fs');
const content = fs.readFileSync('tarot.html', 'utf8');

// 提取 script 标签内的代码
const scriptMatch = content.match(/<script>([\s\S]*?)<\/script>/);
if (!scriptMatch) {
  console.log('未找到脚本');
  process.exit(1);
}

let scriptCode = scriptMatch[1];

// 移除 DOM 相关代码 - 只保留 TarotEngine 部分
// 替换 window/document 相关，让它不会出错
// 我们只需要测试引擎逻辑

// 创建一个最小的模拟环境，只跑 tarotEngine.generateReading
const extracted = scriptCode.replace(
  /document\.addEventListener[\s\S]*?$/, 
  ''
);

// 提取 MAJOR_ARCANA 和 TarotEngine
const m = scriptCode.match(/(const MAJOR_ARCANA[\s\S]*?\}\);)/);
const m2 = scriptCode.match(/(class TarotEngine[\s\S]*?^\})/m);

if (!m || !m2) {
  console.log('未找到 MAJOR_ARCANA 或 TarotEngine');
  process.exit(1);
}

const engineCode = m[1] + '\n' + m2[1] + `
const engine = new TarotEngine();
for (let i = 0; i < 10; i++) {
  const cards = engine.draw(3);
  try {
    const result = engine.generateReading(cards);
    console.log('测试 ' + (i+1) + ' OK, 牌: ' + cards.map(c => c.name + (c.reversed?'(逆)':'(正)')).join(', '));
  } catch (e) {
    console.log('测试 ' + (i+1) + ' 失败: ' + e.message);
    console.log('牌: ' + cards.map(c => c.name + (c.reversed?'(逆)':'(正)')).join(', '));
    console.log(e.stack);
  }
}
`;

try {
  eval(engineCode);
} catch (e) {
  console.log('整体错误: ' + e.message);
  console.log(e.stack);
}
