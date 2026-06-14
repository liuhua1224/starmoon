// 测试完整流程 - 模拟 DOM
const fs = require('fs');
const content = fs.readFileSync('tarot.html', 'utf8');
const scriptMatch = content.match(/<script>([\s\S]*?)<\/script>/);
let script = scriptMatch[1];

// 模拟 document/window
class MockElement {
  constructor(id) {
    this.id = id;
    this.children = [];
    this.style = { setProperty: () => {} };
    this.classList = new Set();
    this.classList.add = (v) => this.classList[typeof v === 'string' ? 'add' : '_'] ? this.class.add(v) : (this.class[v] = true);
    this.classList.remove = (v) => delete this.class[v];
    this.class = {};
    delete this.classList;
    this.classList = { 
      add: (v) => { this.class[v] = true; },
      remove: (v) => { delete this.class[v]; },
      has: (v) => !!this.class[v],
      contains: (v) => !!this.class[v],
      toggle: (v) => { this.class[v] = !this.class[v]; }
    };
    this.innerHTML = '';
    this.eventListeners = {};
    this._rect = { left:0, top:0, width:100, height:100 };
    this.parentElement = null;
  }
  addEventListener(evt, fn) { this.eventListeners[evt] = fn; }
  removeEventListener() {}
  click() { if (this.eventListeners.click) this.eventListeners.click(); }
  getBoundingClientRect() { return this._rect; }
  appendChild(el) { el.parentElement = this; this.children.push(el); return el; }
  remove() { if (this.parentElement) { const i = this.parentElement.children.indexOf(this); if (i>=0) this.parentElement.children.splice(i,1); } }
  scrollIntoView() {}
}

const elements = {};
function getEl(id) {
  if (!elements[id]) elements[id] = new MockElement(id);
  return elements[id];
}

global.document = {
  getElementById: (id) => getEl(id),
  querySelectorAll: (sel) => {
    if (sel === '.card-slot') {
      return [getEl('slot-0'), getEl('slot-1'), getEl('slot-2')];
    }
    if (sel === '.card-inner') {
      return [new MockElement('inner0'), new MockElement('inner1'), new MockElement('inner2')];
    }
    return [];
  },
  createElement: () => new MockElement('tmp'),
  addEventListener: () => {},
  body: { appendChild: () => {} }
};

global.window = { xingxiuInit: false };
global.alert = (m) => console.log('ALERT:', m);
global.requestAnimationFrame = (fn) => fn();
global.setTimeout = (fn, ms) => fn();

// 提取并执行从 MAJOR_ARCANA 到 showReading + resetDraw 的所有代码
const startIdx = script.indexOf('// ============ STARFIELD');
const endIdx = script.indexOf('// ============ LUNAR CALENDAR');
const codeToRun = script.substring(startIdx, endIdx);
// 用 mock 覆盖 Starfield class
globalThis.Starfield = class {};

eval(codeToRun);

// 现在模拟完整流程
console.log('=== 测试完整抽卡+解读流程 ===');
try {
  doDraw();
  console.log('doDraw 完成');
  
  // 检查 reading-section 的初始状态
  const reading = getEl('reading-section');
  console.log('reading-section innerHTML 长度:', reading.innerHTML.length);
  console.log('reading-section visible 类:', reading.classList.has('visible'));
  
  // 模拟点击第一张牌
  const slot0 = getEl('slot-0');
  console.log('slot-0 有 click 监听:', !!slot0.eventListeners.click);
  
  // 触发 showReading（因为 setTimeout 已被 mock 成立即执行）
  showReading();
  console.log('showReading 完成');
  console.log('reading-section HTML 长度 (after showReading):', reading.innerHTML.length);
  console.log('reading-section 前 200 字符:', reading.innerHTML.substring(0, 200));
  
} catch(e) {
  console.log('错误:', e.message);
  console.log(e.stack);
}
