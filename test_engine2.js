// 直接测试 tarot engine 的核心逻辑
const fs = require('fs');
const content = fs.readFileSync('tarot.html', 'utf8');
const scriptMatch = content.match(/<script>([\s\S]*?)<\/script>/);
let script = scriptMatch[1];

const startIdx = script.indexOf('const MAJOR_ARCANA');
const tarotClassStart = script.indexOf('class TarotEngine');
const uiStateIdx = script.indexOf('// ============ UI STATE');

const majorArcanaCode = script.substring(startIdx, tarotClassStart);
const tarotClassCode = script.substring(tarotClassStart, uiStateIdx);

// 直接写入一个可执行文件
const fileCode = majorArcanaCode + '\n' + tarotClassCode + `
const engine = new TarotEngine();
let success = 0, failed = 0;
for (let i = 0; i < 50; i++) {
  const cards = engine.draw(3);
  try {
    const result = engine.generateReading(cards);
    success++;
  } catch (e) {
    failed++;
    console.log('失败 ' + (i+1) + ': ' + e.message);
    console.log('  牌: ' + cards.map(c => c.name + (c.reversed?'(逆)':'(正)')).join(', '));
  }
}
console.log('成功: ' + success + ', 失败: ' + failed);
`;

fs.writeFileSync('test_engine_code.js', fileCode);
eval(fileCode);
