// 测试完整流程 - 模拟 DOM 和实际代码
const fs = require('fs');
const content = fs.readFileSync('tarot.html', 'utf8');

// 看看 HTML 结构
const bodyMatch = content.match(/<body>([\s\S]*?)<script>/);
console.log('=== HTML body 结构:');
console.log(bodyMatch[1].substring(0, 2000));
console.log('...');
console.log('=== reading-section 所在位置:');
const rsIdx = content.indexOf('reading-section');
console.log('  周围:', content.substring(rsIdx - 50, rsIdx + 200));
console.log('=== tarot-stage 位置:');
const tsIdx = content.indexOf('tarot-stage');
console.log('  周围:', content.substring(tsIdx - 50, tsIdx + 200));
