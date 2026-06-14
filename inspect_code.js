// 检查 doDraw、revealCards、showReading 的逻辑
const fs = require('fs');
const content = fs.readFileSync('tarot.html', 'utf8');
const scriptMatch = content.match(/<script>([\s\S]*?)<\/script>/);
let script = scriptMatch[1];

// 找到 doDraw
const doDrawIdx = script.indexOf('function doDraw()');
const revealCardsIdx = script.indexOf('function revealCards(index)');
const showReadingIdx = script.indexOf('function showReading()');
const resetDrawIdx = script.indexOf('function resetDraw()');

console.log('doDraw 起始:', doDrawIdx);
console.log('revealCards 起始:', revealCardsIdx);
console.log('showReading 起始:', showReadingIdx);
console.log('resetDraw 起始:', resetDrawIdx);

console.log('\n=== doDraw 完整代码 ===');
console.log(script.substring(doDrawIdx, revealCardsIdx));

console.log('\n=== revealCards 完整代码 ===');
console.log(script.substring(revealCardsIdx, showReadingIdx));

console.log('\n=== showReading 完整代码 ===');
console.log(script.substring(showReadingIdx, resetDrawIdx));
