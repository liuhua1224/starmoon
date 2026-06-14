# Tarot + Xingxiu Website Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a single HTML file mystical divination website with tarot card reading (3D arc reveal) and 28-star-constellation lookup with lunar calendar conversion.

**Architecture:** Single HTML file with embedded CSS and JS. Three screen sections (landing, tarot, xingxiu) controlled by JS visibility toggling. Canvas-based starfield background. CSS 3D transforms for card arc. Lookup-table lunar calendar conversion.

**Tech Stack:** Vanilla HTML/CSS/JS, Canvas API, CSS 3D Transforms, Google Fonts (Cinzel, Cormorant Garamond), no external libraries.

---

### Task 1: HTML Skeleton & Global Styles

**Files:**
- Create: `index.html`

- [ ] **Step 1: Create HTML skeleton with all structural elements**

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>🔮 塔罗 · 星宿</title>
<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=Cormorant+Garamond:ital,wght@0,400;0,600;1,400&display=swap" rel="stylesheet">
<style>
/* styles here */
</style>
</head>
<body>
<canvas id="starfield"></canvas>
<div id="app">
  <!-- Landing Screen -->
  <div id="landing-screen" class="screen active">
    <div id="card-scatter"></div>
    <div id="card-stack"></div>
    <button id="enter-btn">✨ 进入占卜 ✨</button>
  </div>

  <!-- Tarot Screen -->
  <div id="tarot-screen" class="screen">
    <div id="nav-toggle" class="nav-star">☆</div>
    <h1 class="screen-title">🔮 塔罗占卜</h1>
    <div id="tarot-stage">
      <div class="card-slot" id="slot-0"><div class="card-inner"><div class="card-back"></div><div class="card-face"></div></div></div>
      <div class="card-slot" id="slot-1"><div class="card-inner"><div class="card-back"></div><div class="card-face"></div></div></div>
      <div class="card-slot" id="slot-2"><div class="card-inner"><div class="card-back"></div><div class="card-face"></div></div></div>
    </div>
    <div id="reading-section"></div>
  </div>

  <!-- Xingxiu Screen -->
  <div id="xingxiu-screen" class="screen">
    <div id="nav-toggle-x" class="nav-star">🔮</div>
    <h1 class="screen-title">✨ 二十八星宿</h1>
    <div id="xingxiu-form">
      <label>出生日期（阳历）</label>
      <div class="date-inputs">
        <input type="number" id="xin-year" placeholder="年" min="1901" max="2100">
        <input type="number" id="xin-month" placeholder="月" min="1" max="12">
        <input type="number" id="xin-day" placeholder="日" min="1" max="31">
      </div>
      <button id="xin-submit">查询我的星宿</button>
    </div>
    <div id="xingxiu-result"></div>
  </div>
</div>
<script>
// JS here
</script>
</body>
</html>
```

- [ ] **Step 2: Write global CSS variables and base styles**

```css
:root {
  --bg-deep: #0a0010;
  --bg-card: #120025;
  --primary: #6b21a8;
  --gold: #d4a843;
  --glow: #c084fc;
  --text: #e8d5f5;
  --text-muted: #9e86b8;
  --border: #8b5cf6;
}
* { margin: 0; padding: 0; box-sizing: border-box; }
html { scroll-behavior: smooth; }
body {
  background: var(--bg-deep);
  color: var(--text);
  font-family: 'Cormorant Garamond', 'Noto Serif SC', serif;
  overflow-x: hidden;
  min-height: 100vh;
}
h1, h2, h3 { font-family: 'Cinzel', serif; color: var(--gold); }
#starfield { position: fixed; top: 0; left: 0; width: 100%; height: 100%; z-index: 0; pointer-events: none; }
#app { position: relative; z-index: 1; }
.screen { display: none; position: relative; min-height: 100vh; padding: 2rem; }
.screen.active { display: block; }
.nav-star {
  position: fixed; top: 1.5rem; right: 1.5rem;
  font-size: 1.8rem; cursor: pointer; color: var(--gold);
  transition: all 0.3s; z-index: 100;
  text-shadow: 0 0 20px var(--glow);
}
.nav-star:hover { transform: scale(1.2); text-shadow: 0 0 30px var(--gold); }
.screen-title {
  text-align: center; font-size: 2.5rem; margin-bottom: 2rem;
  text-shadow: 0 0 30px var(--glow), 0 0 60px var(--primary);
  letter-spacing: 0.1em;
}
```

- [ ] **Step 3: Verify skeleton renders** — Open in browser, confirm title, star toggle, and screen structure visible.

---

### Task 2: Starfield Canvas Animation

**Files:**
- Modify: `index.html` — add Canvas JS inside `<script>`

- [ ] **Step 1: Implement Starfield class**

```javascript
class Starfield {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.stars = [];
    this.resize();
    window.addEventListener('resize', () => this.resize());
    this.initStars(200);
    this.animate();
  }

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  initStars(count) {
    this.stars = [];
    for (let i = 0; i < count; i++) {
      this.stars.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        size: Math.random() * 2 + 0.5,
        speed: Math.random() * 0.8 + 0.2,
        opacity: Math.random() * 0.6 + 0.4,
        trailLen: Math.floor(Math.random() * 30 + 10),
        trail: [],
        hue: Math.random() < 0.15 ? 280 : 0 // 15% purple stars
      });
    }
    // Ensure stars spawn mostly top-right
    for (let s of this.stars) {
      if (Math.random() < 0.6) {
        s.x = this.canvas.width * 0.5 + Math.random() * this.canvas.width * 0.5;
        s.y = Math.random() * this.canvas.height * 0.4;
      }
    }
  }

  animate() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    for (let s of this.stars) {
      // Move star from top-right toward bottom-left
      s.x -= s.speed * 0.5;
      s.y += s.speed * 0.7;

      // Record position for trail
      s.trail.unshift({ x: s.x, y: s.y });
      if (s.trail.length > s.trailLen) s.trail.pop();

      // Draw trail
      for (let i = 0; i < s.trail.length; i++) {
        const t = s.trail[i];
        const alpha = (1 - i / s.trail.length) * s.opacity * 0.5;
        const r = s.size * (1 - i / s.trail.length);
        this.ctx.beginPath();
        this.ctx.arc(t.x, t.y, r, 0, Math.PI * 2);
        if (s.hue === 280) {
          this.ctx.fillStyle = `rgba(192,132,252,${alpha})`;
        } else {
          this.ctx.fillStyle = `rgba(255,255,255,${alpha})`;
        }
        this.ctx.fill();
      }

      // Draw star itself
      this.ctx.beginPath();
      this.ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      if (s.hue === 280) {
        this.ctx.fillStyle = `rgba(192,132,252,${s.opacity})`;
        // Glow for purple stars
        const glow = this.ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.size * 4);
        glow.addColorStop(0, 'rgba(192,132,252,0.6)');
        glow.addColorStop(1, 'rgba(192,132,252,0)');
        this.ctx.fillStyle = glow;
      } else {
        this.ctx.fillStyle = `rgba(255,255,255,${s.opacity})`;
      }
      this.ctx.fill();

      // Wrap around screen
      if (s.x < -10 || s.y > this.canvas.height + 10) {
        s.x = this.canvas.width + Math.random() * 50;
        s.y = Math.random() * this.canvas.height * 0.3;
        s.trail = [];
      }
    }
    requestAnimationFrame(() => this.animate());
  }
}

// Initialize after DOM ready
document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('starfield');
  new Starfield(canvas);
});
```

- [ ] **Step 2: Verify** — Open in browser, confirm stars flow from top-right to bottom-left with trails.

---

### Task 3: Landing Page — Card Scatter & Stack Animation

**Files:**
- Modify: `index.html` — add CSS and JS for landing

- [ ] **Step 1: Add landing page CSS styles**

```css
#landing-screen {
  display: flex; flex-direction: column; align-items: center;
  justify-content: center; min-height: 100vh; position: relative;
}
#landing-screen.active { display: flex; }

#card-scatter {
  position: absolute; top: 0; left: 0;
  width: 100%; height: 100%; pointer-events: none;
}

.scatter-card {
  position: absolute;
  width: 80px; height: 120px;
  background: linear-gradient(135deg, #1a0040, #2d0060);
  border: 1.5px solid var(--border);
  border-radius: 10px;
  box-shadow: 0 0 15px rgba(139,92,246,0.4), inset 0 0 30px rgba(107,33,168,0.2);
  transition: all 1.2s cubic-bezier(0.34, 1.56, 0.64, 1);
  z-index: 1;
}

.scatter-card::after {
  content: '';
  position: absolute; inset: 6px;
  border: 1px solid rgba(212,168,67,0.3);
  border-radius: 6px;
  background:
    radial-gradient(circle at center, transparent 30%, rgba(192,132,252,0.1) 31%, transparent 32%),
    radial-gradient(circle at center, transparent 50%, rgba(192,132,252,0.08) 51%, transparent 52%);
}

.scatter-card.stacked {
  top: 50% !important; left: 50% !important;
  transform: translate(-50%, -50%) rotate(0deg) !important;
  opacity: 0;
}

#card-stack {
  width: 100px; height: 150px;
  background: linear-gradient(135deg, #1a0040, #2d0060);
  border: 2px solid var(--gold);
  border-radius: 12px;
  box-shadow: 0 0 40px rgba(192,132,252,0.5), 0 0 80px rgba(107,33,168,0.3);
  position: relative;
  opacity: 0; transform: scale(0.8);
  transition: all 1s 1.5s;
}
#card-stack.visible { opacity: 1; transform: scale(1); }

#card-stack::after {
  content: '✦';
  position: absolute; top: 50%; left: 50%;
  transform: translate(-50%, -50%);
  font-size: 2rem; color: var(--gold);
}

#enter-btn {
  margin-top: 3rem; padding: 1rem 3rem;
  background: linear-gradient(135deg, rgba(107,33,168,0.6), rgba(139,92,246,0.4));
  border: 1.5px solid var(--gold);
  color: var(--gold);
  font-family: 'Cinzel', serif; font-size: 1.3rem;
  border-radius: 50px; cursor: pointer;
  letter-spacing: 0.15em;
  animation: pulse-gold 2s infinite;
  opacity: 0; transform: translateY(20px);
  transition: all 1s 2s;
}
#enter-btn.visible { opacity: 1; transform: translateY(0); }
#enter-btn:hover {
  background: linear-gradient(135deg, rgba(139,92,246,0.8), rgba(192,132,252,0.6));
  box-shadow: 0 0 40px rgba(212,168,67,0.5);
}

@keyframes pulse-gold {
  0%, 100% { box-shadow: 0 0 20px rgba(212,168,67,0.3); }
  50% { box-shadow: 0 0 40px rgba(212,168,67,0.6), 0 0 60px rgba(192,132,252,0.4); }
}
```

- [ ] **Step 2: Add JS to scatter cards on load and trigger stack animation**

```javascript
function initLandingPage() {
  const scatter = document.getElementById('card-scatter');
  const stack = document.getElementById('card-stack');
  const enterBtn = document.getElementById('enter-btn');
  const cardCount = 36; // visible scattered cards

  // Generate scatter cards
  for (let i = 0; i < cardCount; i++) {
    const card = document.createElement('div');
    card.className = 'scatter-card';
    card.style.cssText = `
      top: ${Math.random() * 80 + 10}%;
      left: ${Math.random() * 80 + 10}%;
      transform: translate(-50%, -50%) rotate(${Math.random() * 360 - 180}deg);
      transition-delay: ${Math.random() * 0.8}s;
      z-index: ${Math.floor(Math.random() * 10)};
    `;
    scatter.appendChild(card);
  }

  // After 2s, trigger stack
  setTimeout(() => {
    document.querySelectorAll('.scatter-card').forEach(c => c.classList.add('stacked'));
    setTimeout(() => {
      stack.classList.add('visible');
      enterBtn.classList.add('visible');
    }, 1200);
  }, 2000);

  // Enter button click
  enterBtn.addEventListener('click', () => {
    document.getElementById('landing-screen').classList.remove('active');
    document.getElementById('tarot-screen').classList.add('active');
    initTarotReading();
  });
}
```

- [ ] **Step 3: Verify** — Open browser, see cards scattered, animate to center stack, button appears with pulse. Click enters tarot screen.

---

### Task 4: Tarot Card Data & Engine

**Files:**
- Modify: `index.html` — add JS data and TarotEngine class

- [ ] **Step 1: Define all 22 Major Arcana card data**

```javascript
const MAJOR_ARCANA = [
  { id: 0,  name: "愚者",     nameEn: "The Fool",       element: "风", keywords: ["开始","冒险","天真","自由"],
    upright: "新的开始即将来临。你正站在人生旅程的起点，前方充满无限可能。不要畏惧未知，保持天真的信念，勇敢迈出第一步。这是一段充满惊喜的旅途。",
    reversed: "你可能过于冲动，或对未来缺乏清晰的规划。小心不要因为一时兴起而做出错误决定。停下来思考，确认方向再行动。",
    symbol: "✦" },
  { id: 1,  name: "魔术师",   nameEn: "The Magician",   element: "风", keywords: ["创造","技能","意志","显化"],
    upright: "你拥有实现目标所需的一切资源和能力。现在正是行动的最佳时机，集中你的意志力，将想法转化为现实。宇宙的力量与你同在。",
    reversed: "你的能力被浪费或误用了。可能存在欺骗或操纵的情况。审视自己的动机，确保你的行动是正直且有建设性的。",
    symbol: "☿" },
  { id: 2,  name: "女祭司",   nameEn: "The High Priestess", element: "水", keywords: ["直觉","潜意识","神秘","智慧"],
    upright: "答案不在外界，而在你的内心深处。相信你的直觉，聆听内在的声音。有些事情尚未到揭露的时刻，保持耐心，静待真相浮现。",
    reversed: "你忽略了内心的声音，或过于依赖理性分析而忽视了直觉的指引。也可能有人对你隐瞒了重要信息。",
    symbol: "☽" },
  { id: 3,  name: "皇后",     nameEn: "The Empress",    element: "土", keywords: ["丰饶","滋养","创造","母性"],
    upright: "丰收的季节已经到来。无论是感情、事业还是创作，都将迎来丰盛的成果。拥抱你内在的温柔与创造力，允许自己去爱与被爱。",
    reversed: "你可能忽略了自我关怀，或过度依赖他人。创意枯竭、情感匮乏可能是暂时的，回归自然，重新滋养自己的身心。",
    symbol: "♀" },
  { id: 4,  name: "皇帝",     nameEn: "The Emperor",    element: "火", keywords: ["权威","结构","掌控","稳定"],
    upright: "秩序和纪律将带来成功。你需要以理性和果断的态度掌控局面。建立清晰的规则和边界，用领导力引导周围的人走向目标。",
    reversed: "权力滥用或缺乏自律可能导致混乱。你可能过于控制欲强，或反之缺乏决断力。重新审视你对权力的态度。",
    symbol: "♔" },
  { id: 5,  name: "教皇",     nameEn: "The Hierophant", element: "土", keywords: ["传统","信仰","教导","规范"],
    upright: "遵循传统和既定的规则会带来智慧与成长。寻求导师的指导，或在精神领域深耕。这是学习和传承的时刻。",
    reversed: "打破常规或许是必要的。你可能被过时的规则束缚，需要质疑权威，寻找属于自己的真理之路。",
    symbol: "♰" },
  { id: 6,  name: "恋人",     nameEn: "The Lovers",     element: "风", keywords: ["选择","关系","和谐","结合"],
    upright: "一个重要的选择摆在你面前。追随内心真正的渴望，做出基于爱与价值观的决定。与他人的关系将进入更深层次的联结。",
    reversed: "你正面临艰难的选择，或关系中出现了不和谐。价值观的冲突需要正视，不要逃避对自己真正重要的事情。",
    symbol: "☯" },
  { id: 7,  name: "战车",     nameEn: "The Chariot",    element: "水", keywords: ["胜利","意志","掌控","前进"],
    upright: "通过坚强的意志力和决心，你将克服所有障碍。保持专注，驾驭内心对立的力量。胜利在望，不要放弃。",
    reversed: "你失去了对局势的掌控，或方向出现了偏差。内心的冲突可能让你原地踏步。重新调整你的目标和策略。",
    symbol: "♛" },
  { id: 8,  name: "力量",     nameEn: "Strength",       element: "火", keywords: ["勇气","耐心","内在力量","温柔"],
    upright: "真正的力量来自内心。用温柔与耐心驯服你内在的野兽。以柔克刚、以静制动。你比你想象中更强大。",
    reversed: "你可能感到脆弱无力，或被内在的恐惧和欲望所控制。缺乏自信让你错失良机。找回你内在的力量之源。",
    symbol: "♌" },
  { id: 9,  name: "隐士",     nameEn: "The Hermit",     element: "土", keywords: ["内省","独处","智慧","指引"],
    upright: "是时候退后一步，向内探索。独处并不孤独，而是寻找内在智慧的过程。一盏明灯将指引你穿越迷茫，找到真正的方向。",
    reversed: "过度的孤立可能变成逃避。你拒绝了他人的帮助或不愿面对现实。重新与外界建立真诚的联系。",
    symbol: "☾" },
  { id: 10, name: "命运之轮", nameEn: "Wheel of Fortune", element: "火", keywords: ["命运","转折","循环","契机"],
    upright: "命运之轮正在转动。变化是宇宙的常态，好运即将降临。顺应变化的节奏，抓住命运赐予的机遇，一切都在向好发展。",
    reversed: "你正经历一段低谷期，霉运可能让你感到沮丧。但请记住，轮子终将再次转动。从中汲取教训，为下一轮上升做准备。",
    symbol: "◎" },
  { id: 11, name: "正义",     nameEn: "Justice",        element: "风", keywords: ["公正","真理","因果","平衡"],
    upright: "真相将被揭示，公正的裁决即将到来。你的行为和决定将产生相应的后果。做出合乎道德的选择，保持内心的平衡与诚实。",
    reversed: "不公正的情况可能出现，或你正逃避自己行为的后果。偏见和不诚实会带来负面的业力结果。",
    symbol: "⚖" },
  { id: 12, name: "倒吊人",   nameEn: "The Hanged Man", element: "水", keywords: ["牺牲","换个视角","等待","放下"],
    upright: "换个角度看世界，你会发现新的洞见。暂时的停滞和牺牲是有意义的，放手让宇宙接管。在静默中获得智慧。",
    reversed: "你抗拒必要的停顿和牺牲，或陷入了无谓的自我牺牲。僵持不下的局面需要你主动打破。",
    symbol: "⍟" },
  { id: 13, name: "死神",     nameEn: "Death",          element: "水", keywords: ["结束","转变","重生","释放"],
    upright: "一段旧的篇章即将彻底结束。不要恐惧改变——这是新生的前奏。放下不再服务于你的人事物，迎接脱胎换骨的重生。",
    reversed: "你抗拒着不可避免的改变，紧抓着过去不放。这种停滞只会延长痛苦。接受终结，才能迎来新的开始。",
    symbol: "☠" },
  { id: 14, name: "节制",     nameEn: "Temperance",     element: "火", keywords: ["平衡","调和","耐心","中庸"],
    upright: "寻找平衡是当下的关键。避免走极端，通过调和与适应来化解矛盾。耐心一些，宇宙会在最恰当的时机给你回应。",
    reversed: "生活失衡，过度放纵或过度压抑都让你精疲力竭。需要重新调整节奏，找回中庸之道。",
    symbol: "♒" },
  { id: 15, name: "恶魔",     nameEn: "The Devil",      element: "土", keywords: ["束缚","欲望","物质","阴影"],
    upright: "你被某种欲望、关系或模式牢牢束缚。看清这些枷锁——它们可能只是你脑海中的幻象。你拥有挣脱的力量，直面你的阴影。",
    reversed: "觉醒的时刻到了！你终于看清了束缚自己的枷锁，并准备挣脱它们。摆脱不健康的关系和成瘾行为。",
    symbol: "♑" },
  { id: 16, name: "高塔",     nameEn: "The Tower",      element: "火", keywords: ["颠覆","崩塌","觉醒","释放"],
    upright: "突如其来的变化将打破现有的一切。虽然过程痛苦，但这正是必要的清理。建立在虚假基础上的东西必须崩塌，才能重建真实。",
    reversed: "你预感到了即将到来的危机，试图阻止它。虽然减缓了崩塌，但改变仍是不可避免的。接受动荡，从中成长。",
    symbol: "♗" },
  { id: 17, name: "星星",     nameEn: "The Star",       element: "风", keywords: ["希望","疗愈","灵感","信念"],
    upright: "风暴已过，希望之光照亮前方。你的心灵正在被疗愈，宇宙在回应你的祷告。保持信念，灵感将指引你走向更美好的未来。",
    reversed: "你感到希望的破灭和信念的动摇。但星星并未消失——只是暂时被云层遮挡。重新连接你内在的光明。",
    symbol: "⭐" },
  { id: 18, name: "月亮",     nameEn: "The Moon",       element: "水", keywords: ["幻觉","恐惧","潜意识","迷惑"],
    upright: "前路迷雾重重，一切并非表面看起来那样。深入你的潜意识，面对内心深处的恐惧。不要被幻觉迷惑，直觉是你最好的向导。",
    reversed: "迷雾正在消散，真相逐渐浮现。恐惧和迷惑即将过去。你正在从一场精神混乱中清醒过来。",
    symbol: "☽" },
  { id: 19, name: "太阳",     nameEn: "The Sun",        element: "火", keywords: ["喜悦","成功","活力","光明"],
    upright: "阳光普照，一切明媚灿烂！成功、幸福和活力正向你涌来。享受当下的喜悦吧，世界因你的光芒而更加明亮。这是最积极的牌之一。",
    reversed: "阳光暂时被遮挡，但你内在的光芒从未熄灭。可能有一些小事影响了心情，不要让阴霾遮蔽了你本应拥有的快乐。",
    symbol: "☀" },
  { id: 20, name: "审判",     nameEn: "Judgement",      element: "火", keywords: ["觉醒","重生","召唤","清算"],
    upright: "一个重要的觉醒时刻已经到来。过去的努力将得到回报，你被召唤至更高的人生阶段。诚实地面对自己，接受宇宙的审判和祝福。",
    reversed: "你抗拒觉醒的召唤，或沉溺于过去的悔恨中无法自拔。是时候原谅自己，放下包袱，迎接新的篇章。",
    symbol: "†" },
  { id: 21, name: "世界",     nameEn: "The World",      element: "土", keywords: ["完成","圆满","整合","成就"],
    upright: "一个完整的循环圆满结束。你已完成了生命中的重要课题，体验到了与世界融为一体的喜悦。庆祝你的成就，一个新的更高的循环即将开始。",
    reversed: "接近完成了，但还有最后一步需要跨越。不要在半路停下，完成未竟之事，才能迎来真正的圆满。",
    symbol: "☉" }
];
```

- [ ] **Step 2: Implement TarotEngine class**

```javascript
class TarotEngine {
  constructor() { this.cards = [...MAJOR_ARCANA]; }

  shuffle() {
    const arr = [...this.cards];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  draw(count = 3) {
    const shuffled = this.shuffle();
    return shuffled.slice(0, count).map(card => ({
      ...card,
      reversed: Math.random() < 0.5
    }));
  }

  // Element analysis: higher count = dominant energy
  analyzeElements(cards) {
    const count = { 火: 0, 水: 0, 风: 0, 土: 0 };
    cards.forEach(c => count[c.element]++);
    const dominant = Object.entries(count).sort((a, b) => b[1] - a[1])[0][0];
    const missing = Object.entries(count).filter(([,v]) => v === 0).map(([k]) => k);
    return { count, dominant, missing };
  }

  // Generate comprehensive reading
  generateReading(drawnCards) {
    const elements = this.analyzeElements(drawnCards);
    const allKeywords = drawnCards.flatMap(c => c.keywords);
    const majorCount = drawnCards.filter(c => c.id <= 21).length;

    let summary = '';
    // Determine overall theme from elemental balance
    if (elements.missing.length === 0) {
      summary += '四元素齐全，你当前的状态十分平衡，各方面能量和谐运转。';
    } else {
      summary += `缺少${elements.missing.join('、')}元素，提示你需要关注${this._elementAdvice(elements.missing)}。`;
    }
    summary += ` ${elements.dominant}元素力量最强，${this._dominantAdvice(elements.dominant)}`;

    return {
      cards: drawnCards,
      elements,
      allKeywords,
      summary,
      timestamp: new Date().toISOString()
    };
  }

  _elementAdvice(missing) {
    const advice = {
      '火': '行动力和热情的培养',
      '水': '情感表达和直觉的倾听',
      '风': '思维沟通和计划的制定',
      '土': '物质基础和稳定的建设'
    };
    return missing.map(m => advice[m] || m).join('、');
  }

  _dominantAdvice(element) {
    const advice = {
      '火': '现在是行动的最佳时机，你的热情和动力将推动一切向前。但谨防冲动。',
      '水': '情感和直觉是当下的主题。聆听内心的声音，让感受引导你的决定。',
      '风': '思维清晰，沟通顺畅。用智慧解决问题，但别忘了落地执行。',
      '土': '稳固是关键词。注重实际，脚踏实地，财富和稳定正向你走来。'
    };
    return advice[element] || '';
  }
}
```

- [ ] **Step 3: Verify** — In browser console: `const t = new TarotEngine(); console.log(t.draw(3));` confirms random draws.

---

### Task 5: Tarot Card Visuals — CSS Card Faces & Backs

**Files:**
- Modify: `index.html` — add CSS for card faces/backs and 3D arc

- [ ] **Step 1: Add CSS for tarot card slots, card back design, and card faces**

```css
#tarot-stage {
  display: flex; justify-content: center; align-items: center;
  gap: 1.5rem; margin: 3rem auto;
  perspective: 1200px;
  min-height: 360px;
}

.card-slot {
  width: 150px; height: 230px;
  cursor: pointer;
  transition: transform 1.2s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.card-slot.selected { cursor: default; }

/* 3D arc positions when revealed */
#tarot-stage.revealed .card-slot:nth-child(1) {
  transform: translateX(-60px) translateY(-20px) rotateY(-25deg);
}
#tarot-stage.revealed .card-slot:nth-child(2) {
  transform: translateY(10px) rotateY(0deg);
}
#tarot-stage.revealed .card-slot:nth-child(3) {
  transform: translateX(60px) translateY(-20px) rotateY(25deg);
}

.card-inner {
  width: 100%; height: 100%;
  position: relative;
  transform-style: preserve-3d;
  transition: transform 0.8s ease;
}

.card-inner.flipped { transform: rotateY(180deg); }

.card-back, .card-face {
  position: absolute; inset: 0;
  backface-visibility: hidden;
  border-radius: 12px;
}

/* --- Card Back (Sacred Geometry) --- */
.card-back {
  background: linear-gradient(135deg, #1a0040 0%, #2d0060 50%, #1a0040 100%);
  border: 2px solid var(--border);
  box-shadow: 0 0 20px rgba(139,92,246,0.4), inset 0 0 40px rgba(107,33,168,0.2);
  display: flex; align-items: center; justify-content: center;
  overflow: hidden;
}

.card-back::before {
  content: '';
  position: absolute; inset: 8px;
  border: 1px solid rgba(212,168,67,0.4);
  border-radius: 8px;
}

.card-back::after {
  content: '';
  position: absolute;
  width: 80px; height: 80px;
  border: 1.5px solid rgba(192,132,252,0.3);
  border-radius: 50%;
  box-shadow:
    0 0 0 20px rgba(192,132,252,0.05),
    0 0 0 40px rgba(192,132,252,0.03),
    0 0 0 60px rgba(192,132,252,0.02);
}

.card-back-inner {
  position: relative; z-index: 1;
  font-size: 2.5rem; color: rgba(212,168,67,0.6);
  text-shadow: 0 0 20px rgba(192,132,252,0.4);
}

/* --- Card Face --- */
.card-face {
  background: linear-gradient(135deg, #0d0020 0%, #1a0040 50%, #0d0020 100%);
  border: 2px solid var(--gold);
  box-shadow: 0 0 30px rgba(192,132,252,0.5);
  transform: rotateY(180deg);
  display: flex; flex-direction: column; align-items: center;
  padding: 12px;
  overflow: hidden;
}

.card-face .card-symbol {
  font-size: 3rem; color: var(--gold);
  text-shadow: 0 0 30px var(--glow);
  margin-bottom: 6px;
}

.card-face .card-name {
  font-family: 'Cinzel', serif;
  font-size: 1rem; color: var(--gold);
  text-align: center;
  text-shadow: 0 0 10px var(--glow);
}

.card-face .card-name-en {
  font-size: 0.65rem; color: var(--text-muted);
  text-align: center; margin-bottom: 8px;
  font-style: italic;
}

.card-face .card-divider {
  width: 60%; height: 1px;
  background: linear-gradient(90deg, transparent, var(--gold), transparent);
  margin: 6px 0;
}

.card-face .card-element {
  font-size: 0.7rem; color: var(--text-muted);
}

.card-face .card-keywords {
  font-size: 0.65rem; color: var(--text);
  text-align: center; margin-top: 6px;
  line-height: 1.4;
}

.card-face .card-reversed-badge {
  font-size: 0.6rem; color: #ff6b6b;
  margin-top: 4px;
  letter-spacing: 0.1em;
}

/* Floating animation for idle cards */
@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-8px); }
}

.card-slot:not(.selected) .card-inner:not(.flipped) {
  animation: float 3s ease-in-out infinite;
}
.card-slot:nth-child(2) .card-inner:not(.flipped) { animation-delay: 0.5s; }
.card-slot:nth-child(3) .card-inner:not(.flipped) { animation-delay: 1s; }
```

- [ ] **Step 2: Add card creation JS**

```javascript
function createCardHTML(card, index) {
  return `
    <div class="card-slot" id="slot-${index}" onclick="selectCard(${index})">
      <div class="card-inner">
        <div class="card-back">
          <div class="card-back-inner">✦</div>
        </div>
        <div class="card-face">
          <div class="card-symbol">${card.symbol}</div>
          <div class="card-name">${card.name}</div>
          <div class="card-name-en">${card.nameEn}</div>
          <div class="card-divider"></div>
          <div class="card-element">${card.element}元素</div>
          <div class="card-keywords">${card.keywords.slice(0, 3).join(' · ')}</div>
          ${card.reversed ? '<div class="card-reversed-badge">⬇ 逆位</div>' : '<div class="card-reversed-badge" style="color:#5eff6b">⬆ 正位</div>'}
        </div>
      </div>
    </div>`;
}
```

- [ ] **Step 3: Verify** — 3 cards visible face-down with floating animation.

---

### Task 6: Tarot Draw Interaction & 3D Arc Reveal

**Files:**
- Modify: `index.html` — add selectCard() and reveal logic

- [ ] **Step 1: Implement draw interaction**

```javascript
let tarotEngine, drawnCards, cardSelected = false;

function initTarotReading() {
  tarotEngine = new TarotEngine();
  drawnCards = tarotEngine.draw(3);
  cardSelected = false;

  const stage = document.getElementById('tarot-stage');
  stage.classList.remove('revealed');
  stage.innerHTML = drawnCards.map((c, i) => createCardHTML(c, i)).join('');

  document.getElementById('reading-section').innerHTML = '';
  document.getElementById('reading-section').style.opacity = '0';
}

function selectCard(index) {
  if (cardSelected) return;
  cardSelected = true;

  // Gold glow on clicked card
  const clickedSlot = document.getElementById(`slot-${index}`);
  clickedSlot.style.boxShadow = '0 0 40px rgba(212,168,67,0.8)';

  // After brief glow, reveal all
  setTimeout(() => {
    const stage = document.getElementById('tarot-stage');
    stage.classList.add('revealed');

    // Flip all cards
    document.querySelectorAll('.card-inner').forEach((inner, i) => {
      setTimeout(() => inner.classList.add('flipped'), i * 200);
    });

    // Generate and show reading after flip
    setTimeout(() => showReading(), 1500);
  }, 400);
}
```

- [ ] **Step 2: Add reveal CSS transition**

```css
/* Transition for 3D arc */
#tarot-stage .card-slot {
  transition: transform 1.2s cubic-bezier(0.34, 1.56, 0.64, 1),
              box-shadow 0.3s ease;
}

.card-inner {
  transition: transform 0.8s cubic-bezier(0.4, 0, 0.2, 1);
}

/* Glow pulse on selected card */
.card-slot.glow {
  box-shadow: 0 0 40px rgba(212,168,67,0.8);
}
```

- [ ] **Step 3: Verify** — Click a card → gold glow → 3D arc spread → cards flip one by one.

---

### Task 7: Reading Analysis Section

**Files:**
- Modify: `index.html` — add showReading() and reading CSS

- [ ] **Step 1: Add reading section CSS**

```css
#reading-section {
  max-width: 800px; margin: 4rem auto 2rem;
  padding: 2rem;
  background: rgba(18,0,37,0.7);
  border: 1px solid rgba(139,92,246,0.3);
  border-radius: 16px;
  backdrop-filter: blur(10px);
  transition: opacity 0.8s ease;
}

.reading-card-detail {
  margin-bottom: 2rem; padding-bottom: 1.5rem;
  border-bottom: 1px solid rgba(139,92,246,0.2);
}

.reading-card-detail h3 {
  color: var(--gold); font-size: 1.4rem; margin-bottom: 0.5rem;
}

.reading-card-detail .card-detail-name {
  color: var(--text-muted); font-size: 0.9rem; margin-bottom: 0.8rem;
}

.reading-card-detail .card-detail-text {
  color: var(--text); line-height: 1.8; font-size: 1.05rem;
}

.reading-summary {
  background: rgba(107,33,168,0.15);
  border: 1px solid rgba(192,132,252,0.3);
  border-radius: 12px; padding: 1.5rem;
  margin-top: 2rem;
}

.reading-summary h3 {
  color: var(--gold); font-size: 1.3rem; margin-bottom: 1rem;
  text-align: center;
}

.reading-summary .element-analysis {
  display: flex; justify-content: center; gap: 1.5rem;
  margin: 1rem 0;
  flex-wrap: wrap;
}

.element-badge {
  padding: 0.5rem 1rem; border-radius: 20px;
  border: 1px solid var(--border);
  font-size: 0.9rem;
}

.element-badge.dominant {
  border-color: var(--gold);
  background: rgba(212,168,67,0.15);
  box-shadow: 0 0 15px rgba(212,168,67,0.3);
}

.reading-summary .summary-text {
  color: var(--text); line-height: 1.9; font-size: 1.05rem;
  text-align: center; margin-top: 1rem;
}
```

- [ ] **Step 2: Implement showReading() function**

```javascript
function showReading() {
  const reading = tarotEngine.generateReading(drawnCards);
  const section = document.getElementById('reading-section');

  let html = '<h2 style="text-align:center;margin-bottom:2rem;">🔮 你的三牌解读</h2>';

  // Individual card readings
  drawnCards.forEach((card, i) => {
    const readingText = card.reversed ? card.reversed : card.upright;
    html += `
      <div class="reading-card-detail">
        <h3>${card.symbol} ${card.name} (${card.nameEn})</h3>
        <div class="card-detail-name">
          ${card.reversed ? '⬇ 逆位' : '⬆ 正位'} · ${card.element}元素 · 第${i + 1}张
        </div>
        <div class="card-detail-text">${readingText}</div>
      </div>`;
  });

  // Element analysis
  const { count, dominant, missing } = reading.elements;
  html += `<div class="reading-summary">
    <h3>🌟 综合解读</h3>
    <div class="element-analysis">
      ${Object.entries(count).map(([el, n]) => `
        <span class="element-badge ${el === dominant ? 'dominant' : ''}">
          ${el}: ${'●'.repeat(n)}${'○'.repeat(3 - n)}
        </span>
      `).join('')}
    </div>
    <div class="summary-text">${reading.summary}</div>
  </div>`;

  // Keywords cloud
  html += `<div style="text-align:center;margin-top:1.5rem;">
    <p style="color:var(--text-muted);font-size:0.85rem;">关键主题：${[...new Set(reading.allKeywords)].join(' · ')}</p>
  </div>`;

  // "Draw again" button
  html += `<div style="text-align:center;margin-top:2rem;">
    <button onclick="initTarotReading();document.getElementById('reading-section').scrollIntoView({behavior:'smooth'});"
      style="padding:0.7rem 2rem;background:rgba(107,33,168,0.4);border:1px solid var(--border);color:var(--text);border-radius:25px;cursor:pointer;font-family:inherit;">
      🔄 重新抽牌
    </button>
  </div>`;

  section.innerHTML = html;
  setTimeout(() => section.style.opacity = '1', 100);

  // Scroll to reading
  setTimeout(() => section.scrollIntoView({ behavior: 'smooth' }), 800);
}
```

- [ ] **Step 3: Verify** — After card reveal, scroll down to see full reading with individual cards, element analysis, and summary.

---

### Task 8: Star Constellation (星宿) — Lunar Calendar & Data

**Files:**
- Modify: `index.html` — add lunar conversion and 28 星宿 data

- [ ] **Step 1: Add lunar calendar lookup tables and conversion function**

```javascript
// Lunar calendar data: packed integers encoding month lengths and leap months
// Format: each year has a 4-digit hex number
// Upper 12 bits: month lengths (1=30 days, 0=29 days)
// Lower 4 bits: leap month (0 = no leap, 1-12 = leap month position)
const LUNAR_INFO = [
  // 1900-1909
  0x04bd8, 0x04ae0, 0x0a570, 0x054d5, 0x0d260, 0x0d950, 0x16554, 0x056a0, 0x09ad0, 0x055d2,
  // 1910-1919
  0x04ae0, 0x0a5b6, 0x0a4d0, 0x0d250, 0x1d255, 0x0b540, 0x0d6a0, 0x0ada2, 0x095b0, 0x14977,
  // 1920-1929
  0x04970, 0x0a4b0, 0x0b4b5, 0x06a50, 0x06d40, 0x1ab54, 0x02b60, 0x09570, 0x052f2, 0x04970,
  // 1930-1939
  0x06566, 0x0d4a0, 0x0ea50, 0x06e95, 0x05ad0, 0x02b60, 0x186e3, 0x092e0, 0x1c8d7, 0x0c950,
  // 1940-1949
  0x0d4a0, 0x1d8a6, 0x0b550, 0x056a0, 0x1a5b4, 0x025d0, 0x092d0, 0x0d2b2, 0x0a950, 0x0b557,
  // 1950-1959
  0x06ca0, 0x0b550, 0x15355, 0x04da0, 0x0a5b0, 0x14573, 0x052b0, 0x0a9a8, 0x0e950, 0x06aa0,
  // 1960-1969
  0x0aea6, 0x0ab50, 0x04b60, 0x0aae4, 0x0a570, 0x05260, 0x0f263, 0x0d950, 0x05b57, 0x056a0,
  // 1970-1979
  0x096d0, 0x04dd5, 0x04ad0, 0x0a4d0, 0x0d4d4, 0x0d250, 0x0d558, 0x0b540, 0x0b6a0, 0x195a6,
  // 1980-1989
  0x095b0, 0x049b0, 0x0a974, 0x0a4b0, 0x0b27a, 0x06a50, 0x06d40, 0x0af46, 0x0ab60, 0x09570,
  // 1990-1999
  0x04af5, 0x04970, 0x064b0, 0x074a3, 0x0ea50, 0x06b58, 0x05ac0, 0x0ab60, 0x096d5, 0x092e0,
  // 2000-2009
  0x0c960, 0x0d954, 0x0d4a0, 0x0da50, 0x07552, 0x056a0, 0x0abb7, 0x025d0, 0x092d0, 0x0cab5,
  // 2010-2019
  0x0a950, 0x0b4a0, 0x0baa4, 0x0ad50, 0x055d9, 0x04ba0, 0x0a5b0, 0x15176, 0x052b0, 0x0a930,
  // 2020-2029
  0x07954, 0x06aa0, 0x0ad50, 0x05b52, 0x04b60, 0x0a6e6, 0x0a4e0, 0x0d260, 0x0ea65, 0x0d530,
  // 2030-2039
  0x05aa0, 0x076a3, 0x096d0, 0x04afb, 0x04ad0, 0x0a4d0, 0x1d0b6, 0x0d250, 0x0d520, 0x0dd45,
  // 2040-2049
  0x0b5a0, 0x056d0, 0x055b2, 0x049b0, 0x0a577, 0x0a4b0, 0x0aa50, 0x1b255, 0x06d20, 0x0ada0,
  // 2050-2059
  0x14b63, 0x09370, 0x049f8, 0x04970, 0x064b0, 0x168a6, 0x0ea50, 0x06b20, 0x1a6c4, 0x0aae0,
  // 2060-2069
  0x0a2e0, 0x0d2e3, 0x0c960, 0x0d557, 0x0d4a0, 0x0da50, 0x05d55, 0x056a0, 0x0a6d0, 0x055d4,
  // 2070-2079
  0x052d0, 0x0a9b8, 0x0a950, 0x0b4a0, 0x0b6a6, 0x0ad50, 0x055a0, 0x0aba4, 0x0a5b0, 0x052b0,
  // 2080-2089
  0x0b273, 0x06930, 0x07337, 0x06aa0, 0x0ad50, 0x14b55, 0x04b60, 0x0a570, 0x054e4, 0x0d160,
  // 2090-2100
  0x0e968, 0x0d520, 0x0daa0, 0x16aa6, 0x056d0, 0x04ae0, 0x0a9d4, 0x0a4d0, 0x0d150, 0x0f252, 0x0d520
];

const LUNAR_BASE_YEAR = 1900;
// Days from Jan 1, 1900 to Jan 31, 1900 (lunar base date)
const LUNAR_BASE_OFFSET = 30;
// Cumulative days for each month (non-leap year)
const SOLAR_MONTH_DAYS = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];

function solarToLunar(year, month, day) {
  // Calculate days from 1900-01-31
  let offset = 0;
  for (let y = 1900; y < year; y++) {
    offset += isLeapYear(y) ? 366 : 365;
  }
  offset += SOLAR_MONTH_DAYS[month - 1] + day - 1;
  if (month > 2 && isLeapYear(year)) offset++;

  // Find lunar year
  let lunarYear, lunarMonth, lunarDay, isLeap = false;
  for (lunarYear = 1900; lunarYear < 2101 && offset > 0; lunarYear++) {
    const daysInLunarYear = daysInYear(lunarYear);
    if (offset - daysInLunarYear < 0) break;
    offset -= daysInLunarYear;
  }

  // Find lunar month
  const leapMonth = LUNAR_INFO[lunarYear - LUNAR_BASE_YEAR] & 0xf;
  let monthDays;
  for (lunarMonth = 1; lunarMonth <= 12 && offset > 0; lunarMonth++) {
    if (leapMonth > 0 && lunarMonth === leapMonth + 1) {
      isLeap = true;
      monthDays = leapMonthDays(lunarYear);
      if (offset - monthDays < 0) break;
      offset -= monthDays;
      isLeap = false;
    }
    monthDays = monthDaysInLunarYear(lunarYear, lunarMonth);
    if (offset - monthDays < 0) break;
    offset -= monthDays;
  }

  lunarDay = offset + 1;
  return { lunarYear, lunarMonth, lunarDay, isLeap };
}

function isLeapYear(y) {
  return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
}

function daysInYear(year) {
  let sum = 0;
  const info = LUNAR_INFO[year - LUNAR_BASE_YEAR];
  for (let m = 0; m < 12; m++) {
    sum += (info >> (15 - m)) & 1 ? 30 : 29;
  }
  // Add leap month if present
  const leap = info & 0xf;
  if (leap) sum += leapMonthDays(year);
  return sum;
}

function leapMonthDays(year) {
  const info = LUNAR_INFO[year - LUNAR_BASE_YEAR];
  if (info & 0xf) {
    return (info & 0x10000) ? 30 : 29;
  }
  return 0;
}

function monthDaysInLunarYear(year, month) {
  const info = LUNAR_INFO[year - LUNAR_BASE_YEAR];
  return (info >> (16 - month)) & 1 ? 30 : 29;
}
```

- [ ] **Step 2: Define 28 星宿 data**

```javascript
const XINGXIU_DATA = {
  // 东方青龙
  '角': { fullName:'角木蛟', direction:'东', beast:'青龙', element:'木', animal:'蛟',
    personality:'诚恳和谐，福缘深厚，平易近人不拘小节。阅历丰富，擅长决策，有条不紊。',
    career:'教育、艺术、文化领域，易得贵人赏识。',
    fortune:'整体运势幸运，但需注意健康与情感平衡。过于自我时易刚愎自用。' },
  '亢': { fullName:'亢金龙', direction:'东', beast:'青龙', element:'金', animal:'龙',
    personality:'精明果断，有说服力和领导气质，斗志昂扬。',
    career:'适合军警、体育教练等果断型工作。',
    fortune:'注意口舌是非与欺骗，运势偶有反复，需保持心灵坚强。' },
  '氐': { fullName:'氐土貉', direction:'东', beast:'青龙', element:'土', animal:'貉',
    personality:'善解人意，八面玲珑，善于谋略且具有野心。行动果决又不失斯文。',
    career:'商业、金融、投资领域财运较佳。',
    fortune:'注意家庭婚姻问题，职场竞争需增强抗压能力。' },
  '房': { fullName:'房日兔', direction:'东', beast:'青龙', element:'日', animal:'兔',
    personality:'生来幸运具有财运，观察力强办事效率高。',
    career:'文艺、娱乐、传媒，有创作天赋。',
    fortune:'财运佳但需防财务问题和被骗，需低调戒骄。' },
  '心': { fullName:'心月狐', direction:'东', beast:'青龙', element:'月', animal:'狐',
    personality:'坚毅勤奋，嫉恶扬善，不怕吃苦，正义感强烈。属于能者多劳型。',
    career:'管理、组织领导、企业家、政治家。',
    fortune:'注意职场斗争和婚姻人际关系，疑心过重会阻碍发展。' },
  '尾': { fullName:'尾火虎', direction:'东', beast:'青龙', element:'火', animal:'虎',
    personality:'个性严肃，能干谨慎，喜欢竞争。外冷内热，重情义有责任心。',
    career:'营销、销售、宣传，说服力强。',
    fortune:'注意感情困扰、健康及交通事故。' },
  '箕': { fullName:'箕水豹', direction:'东', beast:'青龙', element:'水', animal:'豹',
    personality:'有智慧才干，不畏权威。无拘无束的享受主义者，乐观豁达。',
    career:'医学、法律、科技等专业领域。',
    fortune:'注意财务困难和家庭和谐，需增强心理调节能力。' },
  // 北方玄武
  '斗': { fullName:'斗木獬', direction:'北', beast:'玄武', element:'木', animal:'獬',
    personality:'遇强则强遇弱则弱，情绪变化大。有突破逆境的力量，富有创造力，深藏不露。',
    career:'技术、研究、创新领域。',
    fortune:'注意财务纠纷、法律问题及婚姻和谐。' },
  '牛': { fullName:'牛金牛', direction:'北', beast:'玄武', element:'金', animal:'牛',
    personality:'自尊心强，争强好胜不服输。踏实埋头苦干，不耍心机。',
    career:'商业、金融、策划，财运有突破。',
    fortune:'注意健康和家庭问题，需保持乐观稳健。' },
  '女': { fullName:'女土蝠', direction:'北', beast:'玄武', element:'土', animal:'蝠',
    personality:'乐于助人，思维敏捷。为信念努力奋斗，有独特天赋。',
    career:'人文、社工、教育等领域。',
    fortune:'注意感情困扰和性别歧视，个性刚强易受挫，需保持自信坚定。' },
  '虚': { fullName:'虚日鼠', direction:'北', beast:'玄武', element:'日', animal:'鼠',
    personality:'富贵天生人缘好，坚韧有耐力。对玄学有兴趣，好奇心重。',
    career:'咨询、心理、科技领域，洞察力强。',
    fortune:'注意困苦失落和身体疾病，主观强易争执，需耐心提升自我。' },
  '危': { fullName:'危月燕', direction:'北', beast:'玄武', element:'月', animal:'燕',
    personality:'脾气急躁性情刚硬，本性善良无心机。好坏两个极端明显。',
    career:'文艺、创意、娱乐，舞台才华高。',
    fortune:'注意意外事件和财务损失，人际关系上易吃亏。' },
  '室': { fullName:'室火猪', direction:'北', beast:'玄武', element:'火', animal:'猪',
    personality:'威武刚烈有斗志和竞争心，积极乐观欲望强烈。',
    career:'管理、组织、协调工作。',
    fortune:'注意失败冲突和责难批评，需客观沉着。' },
  '壁': { fullName:'壁水貐', direction:'北', beast:'玄武', element:'水', animal:'貐',
    personality:'内向冷静，心思缜密处事周详。易得上司信任。',
    career:'军警、安保、治安领域。',
    fortune:'注意突发事件，固执孤僻人缘欠佳，需远离是非口舌。' },
  // 西方白虎
  '奎': { fullName:'奎木狼', direction:'西', beast:'白虎', element:'木', animal:'狼',
    personality:'感情丰富，耿直友善热情。追求真善美，人生较幸运。',
    career:'艺术、文化、设计，创造力出色。',
    fortune:'注意感情打击和人际冷落，欠缺胆识和耐力。' },
  '娄': { fullName:'娄金狗', direction:'西', beast:'白虎', element:'金', animal:'狗',
    personality:'思想敏捷办事效率高，精力充沛求知欲强，乐于助人。',
    career:'商业、管理、法律。',
    fortune:'注意家庭不和与财务亏损，有叛逆潜意识。' },
  '胃': { fullName:'胃土雉', direction:'西', beast:'白虎', element:'土', animal:'雉',
    personality:'刚强不屈，不屈不挠可平步青云。',
    career:'医疗、管理、公益。',
    fortune:'人生起落大，需搞好人际关系，注意内心平衡。' },
  '昴': { fullName:'昴日鸡', direction:'西', beast:'白虎', element:'日', animal:'鸡',
    personality:'宽厚慈和，勤奋好学，能言善辩，刚柔并济。',
    career:'工程、科技、研究。',
    fortune:'能力越强越需谦虚，注意失败挫折和诉讼纠纷。' },
  '毕': { fullName:'毕月乌', direction:'西', beast:'白虎', element:'月', animal:'乌',
    personality:'坚毅稳重，安详和谐。较理想主义，有财气懂得计划。',
    career:'金融、投资、咨询。',
    fortune:'注意财务亏损和投资失败，应变能力需提高。' },
  '觜': { fullName:'觜火猴', direction:'西', beast:'白虎', element:'火', animal:'猴',
    personality:'言行谨慎注重原则，善于表达，心地善良充满爱心。',
    career:'艺术、文学、感性领域。',
    fortune:'过度自信易树敌，注意感情折磨和创作困境。' },
  '参': { fullName:'参水猿', direction:'西', beast:'白虎', element:'水', animal:'猿',
    personality:'有才干守信用，临危不乱。',
    career:'医疗、护理、志工。',
    fortune:'注意身心疾病和职业瓶颈，欠缺耐性易冲动。' },
  // 南方朱雀
  '井': { fullName:'井木犴', direction:'南', beast:'朱雀', element:'木', animal:'犴',
    personality:'重感情风趣幽默，本性忠厚性情中人。有双重性格——开朗与沉稳兼具。',
    career:'创意、设计、管理。',
    fortune:'注意失误导致的精神紧张和健康问题，自尊心过强不懂变通。' },
  '鬼': { fullName:'鬼金羊', direction:'南', beast:'朱雀', element:'金', animal:'羊',
    personality:'平易近人正义凛然，感情丰富。一生变化大，很快忘记不愉快。',
    career:'神秘学、哲学、灵性领域。',
    fortune:'讨厌束缚，耐力不足易失良机，注意迷惑和孤独。' },
  '柳': { fullName:'柳土獐', direction:'南', beast:'朱雀', element:'土', animal:'獐',
    personality:'善恶分明个性强烈，表面温柔内心心高气傲。一旦动怒不可收拾。',
    career:'文学、艺术、娱乐。',
    fortune:'以自我为中心易离群孤立，需防冲动受骗。' },
  '星': { fullName:'星日马', direction:'南', beast:'朱雀', element:'日', animal:'马',
    personality:'天资聪敏刻苦耐劳，向往自由变化不定。属于大器晚成型。',
    career:'科学、教育、法律。',
    fortune:'个性高傲不爱巴结讨好，注意失败挫折和人际疏离。' },
  '张': { fullName:'张月鹿', direction:'南', beast:'朱雀', element:'月', animal:'鹿',
    personality:'懂得讨人喜欢有计谋，重视安逸生活，喜欢研究学问。',
    career:'策略、营销、领导。',
    fortune:'若固执好胜则一生波折，需改善人际沟通。' },
  '翼': { fullName:'翼火蛇', direction:'南', beast:'朱雀', element:'火', animal:'蛇',
    personality:'具有艺术气质不喜欢竞争，陶醉在自我世界。外地发展有收获。',
    career:'设计、技术、艺术。',
    fortune:'主观强言辞尖锐易引起是非误会，需注意创作和技术难关。' },
  '轸': { fullName:'轸水蚓', direction:'南', beast:'朱雀', element:'水', animal:'蚓',
    personality:'思想敏捷适应能力强，稳重有内涵。喜欢深藏不露，可成大事。',
    career:'科研、教育、文化，适合幕后或决策性工作。',
    fortune:'处世低调有时过于隐忍，注意批评排挤和孤独。' }
};
```

- [ ] **Step 3: Define the 星宿 lookup matrix (28×12)**

```javascript
// 二十八星宿日期对照表: [month(1-12)][day(1-30)]
// Each entry is the 星宿 short name
const XINGXIU_TABLE = {
  1:  ['室','壁','奎','娄','胃','昴','毕','觜','参','井','鬼','柳','星','张','翼','轸','角','亢','氐','房','心','尾','箕','斗','女','虚','危','室','壁','奎'],
  2:  ['奎','娄','胃','昴','毕','觜','参','井','鬼','柳','星','张','翼','轸','角','亢','氐','房','心','尾','箕','斗','女','虚','危','室','壁','奎','娄','胃'],
  3:  ['胃','昴','毕','觜','参','井','鬼','柳','星','张','翼','轸','角','亢','氐','房','心','尾','箕','斗','女','虚','危','室','壁','奎','娄','胃','昴','毕'],
  4:  ['毕','觜','参','井','鬼','柳','星','张','翼','轸','角','亢','氐','房','心','尾','箕','斗','女','虚','危','室','壁','奎','娄','胃','昴','毕','觜','参'],
  5:  ['参','井','鬼','柳','星','张','翼','轸','角','亢','氐','房','心','尾','箕','斗','女','虚','危','室','壁','奎','娄','胃','昴','毕','觜','参','井','鬼'],
  6:  ['鬼','柳','星','张','翼','轸','角','亢','氐','房','心','尾','箕','斗','女','虚','危','室','壁','奎','娄','胃','昴','毕','觜','参','井','鬼','柳','星'],
  7:  ['张','翼','轸','角','亢','氐','房','心','尾','箕','斗','女','虚','危','室','壁','奎','娄','胃','昴','毕','觜','参','井','鬼','柳','星','张','翼','轸'],
  8:  ['角','亢','氐','房','心','尾','箕','斗','女','虚','危','室','壁','奎','娄','胃','昴','毕','觜','参','井','鬼','柳','星','张','翼','轸','角','亢','氐'],
  9:  ['氐','房','心','尾','箕','斗','女','虚','危','室','壁','奎','娄','胃','昴','毕','觜','参','井','鬼','柳','星','张','翼','轸','角','亢','氐','房','心'],
  10: ['心','尾','箕','斗','女','虚','危','室','壁','奎','娄','胃','昴','毕','觜','参','井','鬼','柳','星','张','翼','轸','角','亢','氐','房','心','尾','箕'],
  11: ['斗','女','虚','危','室','壁','奎','娄','胃','昴','毕','觜','参','井','鬼','柳','星','张','翼','轸','角','亢','氐','房','心','尾','箕','斗','女','虚'],
  12: ['虚','危','室','壁','奎','娄','胃','昴','毕','觜','参','井','鬼','柳','星','张','翼','轸','角','亢','氐','房','心','尾','箕','斗','女','虚','危','室']
};

function getXingXiu(lunarMonth, lunarDay) {
  const monthData = XINGXIU_TABLE[lunarMonth];
  if (!monthData) return null;
  // Handle day 30 for months that only have 29 days
  const index = Math.min(lunarDay - 1, monthData.length - 1);
  const name = monthData[index];
  return { name, ...XINGXIU_DATA[name] };
}
```

---

### Task 9: Star Constellation UI & Interaction

**Files:**
- Modify: `index.html` — add 星宿 form CSS and submit handler

- [ ] **Step 1: Add 星宿 page CSS**

```css
#xingxiu-form {
  max-width: 500px; margin: 4rem auto 2rem;
  padding: 2.5rem;
  background: rgba(18,0,37,0.7);
  border: 1px solid rgba(139,92,246,0.3);
  border-radius: 16px;
  backdrop-filter: blur(10px);
  text-align: center;
}

#xingxiu-form label {
  display: block; color: var(--gold);
  font-size: 1.2rem; margin-bottom: 1.5rem;
  letter-spacing: 0.1em;
}

.date-inputs {
  display: flex; gap: 1rem; justify-content: center;
  margin-bottom: 1.5rem;
}

.date-inputs input {
  width: 90px; padding: 0.8rem;
  background: rgba(10,0,16,0.8);
  border: 1px solid var(--border);
  border-radius: 8px;
  color: var(--text);
  font-size: 1rem; text-align: center;
  font-family: inherit;
  transition: border-color 0.3s;
}

.date-inputs input:focus {
  outline: none; border-color: var(--gold);
  box-shadow: 0 0 15px rgba(192,132,252,0.3);
}

#xin-submit {
  padding: 0.9rem 2.5rem;
  background: linear-gradient(135deg, rgba(107,33,168,0.6), rgba(139,92,246,0.4));
  border: 1.5px solid var(--gold);
  color: var(--gold);
  font-family: 'Cinzel', serif; font-size: 1.1rem;
  border-radius: 50px; cursor: pointer;
  letter-spacing: 0.1em;
  transition: all 0.3s;
}

#xin-submit:hover {
  background: linear-gradient(135deg, rgba(139,92,246,0.8), rgba(192,132,252,0.6));
  box-shadow: 0 0 30px rgba(212,168,67,0.5);
}

/* Result display */
#xingxiu-result {
  max-width: 650px; margin: 2rem auto 3rem;
  padding: 2rem;
  background: rgba(18,0,37,0.7);
  border: 1px solid rgba(139,92,246,0.3);
  border-radius: 16px;
  backdrop-filter: blur(10px);
  opacity: 0; transform: translateY(20px);
  transition: all 0.6s ease;
}

#xingxiu-result.visible { opacity: 1; transform: translateY(0); }

.xingxiu-header {
  text-align: center; margin-bottom: 1.5rem;
}

.xingxiu-symbol {
  font-size: 5rem; margin-bottom: 0.5rem;
  text-shadow: 0 0 40px var(--glow);
}

.xingxiu-name-full {
  font-size: 2rem; color: var(--gold);
  font-family: 'Cinzel', serif;
}

.xingxiu-beast {
  display: inline-block; padding: 0.4rem 1.2rem;
  border-radius: 20px; border: 1px solid var(--border);
  font-size: 0.9rem; margin-top: 0.5rem;
}

.xingxiu-detail {
  margin-top: 1.5rem;
}

.xingxiu-detail .detail-row {
  display: flex; justify-content: space-between;
  padding: 0.7rem 0;
  border-bottom: 1px solid rgba(139,92,246,0.15);
}

.detail-row .label { color: var(--text-muted); }
.detail-row .value { color: var(--text); text-align: right; max-width: 70%; }

.xingxiu-section {
  margin-top: 1.5rem;
}

.xingxiu-section h4 {
  color: var(--gold); font-size: 1.1rem; margin-bottom: 0.5rem;
  display: flex; align-items: center; gap: 0.5rem;
}

.xingxiu-section p {
  color: var(--text); line-height: 1.8;
}
```

- [ ] **Step 2: Implement 星宿 submit handler**

```javascript
function initXingXiu() {
  document.getElementById('xin-submit').addEventListener('click', () => {
    const year = parseInt(document.getElementById('xin-year').value);
    const month = parseInt(document.getElementById('xin-month').value);
    const day = parseInt(document.getElementById('xin-day').value);

    if (!year || !month || !day || year < 1901 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) {
      alert('请输入有效的出生日期（1901-2100年）');
      return;
    }

    try {
      const lunar = solarToLunar(year, month, day);
      const xingxiu = getXingXiu(lunar.lunarMonth, lunar.lunarDay);

      if (!xingxiu) {
        alert('未找到对应的星宿，请检查日期');
        return;
      }

      displayXingXiuResult(xingxiu, lunar);
    } catch (e) {
      alert('计算出错，请检查输入的日期');
      console.error(e);
    }
  });
}

function displayXingXiuResult(xingxiu, lunar) {
  const container = document.getElementById('xingxiu-result');
  const beastEmoji = { '青龙': '🐉', '白虎': '🐯', '朱雀': '🐦', '玄武': '🐢' };
  const directionEmoji = { '东': '🌅', '南': '☀️', '西': '🌄', '北': '🌙' };

  container.innerHTML = `
    <div class="xingxiu-header">
      <div class="xingxiu-symbol">${beastEmoji[xingxiu.beast] || '⭐'}</div>
      <div class="xingxiu-name-full">${xingxiu.fullName}</div>
      <div class="xingxiu-beast">
        ${directionEmoji[xingxiu.direction] || ''} ${xingxiu.direction}方 · ${xingxiu.beast} · ${xingxiu.element}行 · ${xingxiu.animal}
      </div>
    </div>
    <div class="xingxiu-detail">
      <div class="detail-row">
        <span class="label">农历生日</span>
        <span class="value">${lunar.lunarYear}年${lunar.isLeap ? '闰' : ''}${lunar.lunarMonth}月${lunar.lunarDay}日</span>
      </div>
      <div class="detail-row">
        <span class="label">方位</span>
        <span class="value">${xingxiu.direction}方 · ${xingxiu.beast}七宿</span>
      </div>
      <div class="detail-row">
        <span class="label">五行</span>
        <span class="value">${xingxiu.element}行</span>
      </div>
      <div class="detail-row">
        <span class="label">象征</span>
        <span class="value">${xingxiu.animal}</span>
      </div>
    </div>
    <div class="xingxiu-section">
      <h4>🧠 性格特质</h4>
      <p>${xingxiu.personality}</p>
    </div>
    <div class="xingxiu-section">
      <h4>💼 事业方向</h4>
      <p>${xingxiu.career}</p>
    </div>
    <div class="xingxiu-section">
      <h4>🔮 运势提点</h4>
      <p>${xingxiu.fortune}</p>
    </div>
  `;

  container.classList.add('visible');
  container.scrollIntoView({ behavior: 'smooth' });
}
```

- [ ] **Step 3: Verify** — Enter valid date → see correct 星宿 with personality/career/fortune.

---

### Task 10: Navigation, Transitions & Final Polish

**Files:**
- Modify: `index.html` — add screen switching and polish

- [ ] **Step 1: Implement screen navigation controller**

```javascript
function switchScreen(from, to) {
  const fromEl = document.getElementById(from);
  const toEl = document.getElementById(to);

  fromEl.style.opacity = '0';
  fromEl.style.transform = 'scale(0.95)';
  fromEl.style.transition = 'all 0.5s ease';

  setTimeout(() => {
    fromEl.classList.remove('active');
    fromEl.style.opacity = '';
    fromEl.style.transform = '';

    toEl.classList.add('active');
    toEl.style.opacity = '0';
    toEl.style.transform = 'scale(1.05)';
    toEl.style.transition = 'all 0.5s ease';

    requestAnimationFrame(() => {
      toEl.style.opacity = '1';
      toEl.style.transform = 'scale(1)';
    });

    if (to === 'tarot-screen') initTarotReading();
    if (to === 'xingxiu-screen' && !window.xingxiuInit) {
      window.xingxiuInit = true;
      initXingXiu();
    }
  }, 400);
}

// Navigation buttons
document.getElementById('nav-toggle').addEventListener('click', () => {
  switchScreen('tarot-screen', 'xingxiu-screen');
});
document.getElementById('nav-toggle-x').addEventListener('click', () => {
  switchScreen('xingxiu-screen', 'tarot-screen');
});
```

- [ ] **Step 2: Add responsive CSS**

```css
@media (max-width: 768px) {
  .screen { padding: 1rem; }
  .screen-title { font-size: 1.8rem; }

  #tarot-stage {
    gap: 0.8rem; min-height: 280px;
  }

  .card-slot { width: 100px; height: 155px; }

  #tarot-stage.revealed .card-slot:nth-child(1) {
    transform: translateX(-35px) translateY(-15px) rotateY(-20deg);
  }
  #tarot-stage.revealed .card-slot:nth-child(3) {
    transform: translateX(35px) translateY(-15px) rotateY(20deg);
  }

  .date-inputs { flex-direction: column; align-items: center; }
  .date-inputs input { width: 70%; }

  .scatter-card { width: 50px; height: 75px; }
}
```

- [ ] **Step 3: Add entrance animation for landing screen**

```css
#landing-screen.active {
  animation: fadeIn 1s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
```

- [ ] **Step 4: Add all init calls in DOMContentLoaded**

```javascript
document.addEventListener('DOMContentLoaded', () => {
  // Starfield
  const canvas = document.getElementById('starfield');
  new Starfield(canvas);

  // Landing page
  initLandingPage();

  // Start on landing screen
  document.getElementById('landing-screen').classList.add('active');
});
```

---

### Task 11: Final Verification & Bug Fixes

- [ ] **Step 1: Full flow test** — Open in browser, verify:
  - Stars animate from top-right to bottom-left with trails
  - Landing cards scatter → stack → button appears
  - Click "进入占卜" enters tarot screen
  - 3 cards float face-down
  - Click card → gold glow → 3D arc → flip → reading appears
  - Scroll down for full analysis
  - Click "重新抽牌" to draw new cards
  - Click ☆ in top-right → 星宿 page
  - Enter birth date → get correct star sign
  - Click 🔮 to return to tarot
  - All transitions smooth
  - Mobile responsive

- [ ] **Step 2: Console check** — No JS errors, no broken references

- [ ] **Step 3: Edge case test** — Test Feb 29 on leap year, day 30 on 29-day months, min/max year boundaries

- [ ] **Step 4: Fix any issues found**
```

