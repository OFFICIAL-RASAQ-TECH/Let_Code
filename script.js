/* ── DATE ── */
const dateChip = document.getElementById('dateChip');
const now = new Date();
dateChip.textContent = now.toLocaleDateString('en-US', { weekday:'short', month:'short', day:'numeric', year:'numeric' });

/* ── COUNTER ANIMATION ── */
function animateCount(el, target, prefix='', suffix='', duration=1200) {
  const start = performance.now();
  const isFloat = typeof target === 'number' && !Number.isInteger(target);
  (function tick(t) {
    const p = Math.min((t - start) / duration, 1);
    const ease = 1 - Math.pow(1 - p, 3);
    const val = isFloat ? (target * ease).toFixed(1) : Math.round(target * ease);
    el.textContent = prefix + (isFloat ? val : val.toLocaleString()) + suffix;
    if (p < 1) requestAnimationFrame(tick);
  })(start);
}
setTimeout(() => {
  animateCount(document.getElementById('kv1'), 284500, '$');
  animateCount(document.getElementById('kv2'), 18240);
  animateCount(document.getElementById('kv3'), 3.7, '', '%');
  animateCount(document.getElementById('kv4'), 127);
}, 400);

/* ── LINE CHART ── */
(function() {
  const svg = document.getElementById('lineChart');
  const W = 560, H = 160, PAD = { top:10, right:10, bottom:30, left:40 };
  const iW = W - PAD.left - PAD.right;
  const iH = H - PAD.top - PAD.bottom;

  const datasets = [
    { label:'Revenue',  color:'#00e5ff', data:[42,55,48,70,65,90,85,100,92,112,108,130] },
    { label:'Expenses', color:'#7b5ea7', data:[30,35,28,42,40,55,50,60,55,65,62,70] },
  ];
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const shown  = datasets.map(d => d.data.slice(0,7));

  const allVals = shown.flatMap(d => d);
  const minV = Math.min(...allVals) * .9;
  const maxV = Math.max(...allVals) * 1.1;

  function xPos(i) { return PAD.left + (i / (shown[0].length-1)) * iW; }
  function yPos(v) { return PAD.top + iH - ((v - minV) / (maxV - minV)) * iH; }
  function makePath(data) { return data.map((v,i) => `${i===0?'M':'L'}${xPos(i)},${yPos(v)}`).join(' '); }
  function makeArea(data) {
    const line = makePath(data);
    const base = `L${xPos(data.length-1)},${PAD.top+iH} L${xPos(0)},${PAD.top+iH} Z`;
    return line + ' ' + base;
  }

  const defs = document.createElementNS('http://www.w3.org/2000/svg','defs');
  datasets.forEach((ds, idx) => {
    const grad = document.createElementNS('http://www.w3.org/2000/svg','linearGradient');
    grad.setAttribute('id', `lg${idx}`);
    grad.setAttribute('x1','0'); grad.setAttribute('y1','0');
    grad.setAttribute('x2','0'); grad.setAttribute('y2','1');
    grad.innerHTML = `<stop offset="0%" stop-color="${ds.color}" stop-opacity=".35"/>
                      <stop offset="100%" stop-color="${ds.color}" stop-opacity="0"/>`;
    defs.appendChild(grad);
  });
  svg.appendChild(defs);

  // Grid lines
  for (let i = 0; i <= 4; i++) {
    const y = PAD.top + (iH / 4) * i;
    const line = document.createElementNS('http://www.w3.org/2000/svg','line');
    line.setAttribute('x1', PAD.left); line.setAttribute('x2', W - PAD.right);
    line.setAttribute('y1', y); line.setAttribute('y2', y);
    line.setAttribute('stroke', 'rgba(255,255,255,0.05)');
    line.setAttribute('stroke-width', '1');
    svg.appendChild(line);
    const label = document.createElementNS('http://www.w3.org/2000/svg','text');
    label.setAttribute('x', PAD.left - 6);
    label.setAttribute('y', y + 4);
    label.setAttribute('text-anchor','end');
    label.setAttribute('font-size','9');
    label.setAttribute('fill','#5a6e85');
    label.setAttribute('font-family','DM Mono, monospace');
    label.textContent = Math.round(maxV - (maxV - minV) / 4 * i);
    svg.appendChild(label);
  }

  // Month labels
  shown[0].forEach((_, i) => {
    const text = document.createElementNS('http://www.w3.org/2000/svg','text');
    text.setAttribute('x', xPos(i));
    text.setAttribute('y', H - 6);
    text.setAttribute('text-anchor','middle');
    text.setAttribute('font-size','9');
    text.setAttribute('fill','#5a6e85');
    text.setAttribute('font-family','DM Mono, monospace');
    text.textContent = months[i];
    svg.appendChild(text);
  });

  // Areas + Lines
  datasets.forEach((ds, idx) => {
    const area = document.createElementNS('http://www.w3.org/2000/svg','path');
    area.setAttribute('d', makeArea(shown[idx]));
    area.setAttribute('fill', `url(#lg${idx})`);
    svg.appendChild(area);

    const path = document.createElementNS('http://www.w3.org/2000/svg','path');
    path.setAttribute('d', makePath(shown[idx]));
    path.setAttribute('fill','none');
    path.setAttribute('stroke', ds.color);
    path.setAttribute('stroke-width','2');
    path.setAttribute('stroke-linecap','round');
    path.setAttribute('stroke-linejoin','round');
    const len = path.getTotalLength?.() || 800;
    path.style.strokeDasharray = len;
    path.style.strokeDashoffset = len;
    path.style.transition = `stroke-dashoffset 1.2s cubic-bezier(.4,0,.2,1) ${.2+idx*.15}s`;
    svg.appendChild(path);
    setTimeout(() => { path.style.strokeDashoffset = '0'; }, 300);

    // Dots
    shown[idx].forEach((v, i) => {
      const circle = document.createElementNS('http://www.w3.org/2000/svg','circle');
      circle.setAttribute('cx', xPos(i));
      circle.setAttribute('cy', yPos(v));
      circle.setAttribute('r','3');
      circle.setAttribute('fill', ds.color);
      circle.setAttribute('stroke', '#111a27');
      circle.setAttribute('stroke-width','1.5');
      circle.style.opacity = '0';
      circle.style.transition = `opacity .3s ${.8+i*.05+idx*.1}s`;
      svg.appendChild(circle);
      setTimeout(() => { circle.style.opacity = '1'; }, 300);
    });
  });
})();

/* ── SPARK BARS ── */
(function() {
  const container = document.getElementById('sparkBars');
  const vals = [40,55,35,70,65,90,85,100,92,112,108,130];
  const max  = Math.max(...vals);
  vals.forEach((v, i) => {
    const bar = document.createElement('div');
    bar.className = 'spark-bar' + (i === vals.length-1 ? ' highlight' : '');
    bar.style.height = (v / max * 100) + '%';
    bar.title = `$${(v * 2185).toLocaleString()}`;
    container.appendChild(bar);
  });
})();

/* ── DONUT CHART ── */
(function() {
  const svg = document.getElementById('donutChart');
  const legend = document.getElementById('donutLegend');
  const CX = 70, CY = 70, R = 50, stroke = 22;
  const C = 2 * Math.PI * R;

  const segments = [
    { label:'Organic',  val:38, color:'#00e5ff' },
    { label:'Paid Ads', val:27, color:'#7b5ea7' },
    { label:'Referral', val:20, color:'#43e97b' },
    { label:'Direct',   val:15, color:'#ff6b6b' },
  ];
  const total = segments.reduce((a,s) => a + s.val, 0);

  let offset = 0;
  segments.forEach((seg, i) => {
    const frac = seg.val / total;
    const dash = frac * C;
    const gap  = C - dash;

    const bg = document.createElementNS('http://www.w3.org/2000/svg','circle');
    bg.setAttribute('cx', CX); bg.setAttribute('cy', CY); bg.setAttribute('r', R);
    bg.setAttribute('fill','none');
    bg.setAttribute('stroke','rgba(255,255,255,0.04)');
    bg.setAttribute('stroke-width', stroke);

    const circle = document.createElementNS('http://www.w3.org/2000/svg','circle');
    circle.setAttribute('cx', CX); circle.setAttribute('cy', CY); circle.setAttribute('r', R);
    circle.setAttribute('fill','none');
    circle.setAttribute('stroke', seg.color);
    circle.setAttribute('stroke-width', stroke - 3);
    circle.setAttribute('stroke-dasharray', `${dash} ${gap}`);
    circle.setAttribute('stroke-dashoffset', C * .25 - offset * C);
    circle.setAttribute('stroke-linecap','round');
    circle.style.transition = `stroke-dasharray .8s ${.2 + i * .12}s ease, opacity .4s ${.2+i*.12}s`;
    circle.style.opacity = '0';
    svg.appendChild(circle);

    setTimeout(() => { circle.style.opacity = '1'; }, 100);

    offset += frac;

    // Legend
    const item = document.createElement('div');
    item.className = 'legend-item';
    item.innerHTML = `
      <div class="legend-dot" style="background:${seg.color}"></div>
      <span class="legend-label">${seg.label}</span>
      <span class="legend-val">${seg.val}%</span>`;
    legend.appendChild(item);
  });

  // Centre label
  const txt = document.createElementNS('http://www.w3.org/2000/svg','text');
  txt.setAttribute('x', CX); txt.setAttribute('y', CY - 4);
  txt.setAttribute('text-anchor','middle');
  txt.setAttribute('font-size','18'); txt.setAttribute('font-weight','800');
  txt.setAttribute('fill','#e8f0f8');
  txt.setAttribute('font-family','Syne, sans-serif');
  txt.textContent = '18.2k';
  svg.appendChild(txt);
  const sub = document.createElementNS('http://www.w3.org/2000/svg','text');
  sub.setAttribute('x', CX); sub.setAttribute('y', CY + 13);
  sub.setAttribute('text-anchor','middle');
  sub.setAttribute('font-size','7'); sub.setAttribute('fill','#5a6e85');
  sub.setAttribute('font-family','DM Mono, monospace');
  sub.textContent = 'SESSIONS';
  svg.appendChild(sub);
})();

/* ── CUSTOMER TABLE ── */
(function() {
  const colors = ['#00e5ff','#7b5ea7','#43e97b','#ff6b6b','#ffe500'];
  const rows = [
    { name:'Mia Reynolds',   initials:'MR', color:colors[0], plan:'Enterprise', rev:'$48,200', status:'active',  joined:'Jan 12' },
    { name:'Jordan Lee',     initials:'JL', color:colors[1], plan:'Pro',        rev:'$31,500', status:'active',  joined:'Feb 03' },
    { name:'Sam Park',       initials:'SP', color:colors[2], plan:'Business',   rev:'$22,800', status:'pending', joined:'Mar 17' },
    { name:'Taylor Brooks',  initials:'TB', color:colors[3], plan:'Pro',        rev:'$18,400', status:'active',  joined:'Apr 05' },
    { name:'Casey Ortiz',    initials:'CO', color:colors[4], plan:'Starter',    rev:'$9,600',  status:'inactive',joined:'May 01' },
  ];
  const tbody = document.getElementById('customerTable');
  rows.forEach(r => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><div class="td-name">
        <div class="td-avatar" style="background:${r.color}22;color:${r.color}">${r.initials}</div>
        ${r.name}
      </div></td>
      <td style="color:#5a6e85;font-family:'DM Mono',monospace;font-size:.7rem">${r.plan}</td>
      <td style="font-family:'DM Mono',monospace;font-weight:600">${r.rev}</td>
      <td><span class="status-pill ${r.status}">${r.status}</span></td>
      <td style="color:#5a6e85;font-family:'DM Mono',monospace;font-size:.7rem">${r.joined}</td>`;
    tbody.appendChild(tr);
  });
})();

/* ── ACTIVITY FEED ── */
(function() {
  const events = [
    { color:'#00e5ff', text:'<strong>Mia Reynolds</strong> upgraded to Enterprise', time:'2 min ago' },
    { color:'#43e97b', text:'New signup from <strong>Berlin, DE</strong>', time:'8 min ago' },
    { color:'#ff6b6b', text:'Payment failed for <strong>Casey Ortiz</strong>', time:'15 min ago' },
    { color:'#7b5ea7', text:'Report <strong>#1042</strong> generated', time:'32 min ago' },
    { color:'#ffe500', text:'Server response time <strong>spike</strong> detected', time:'1 hr ago' },
  ];
  const feed = document.getElementById('activityFeed');
  events.forEach((e, i) => {
    const item = document.createElement('div');
    item.className = 'feed-item';
    const isLast = i === events.length - 1;
    item.innerHTML = `
      <div class="feed-line">
        <div class="feed-dot" style="--c2:${e.color}"></div>
        ${!isLast ? '<div class="feed-connector"></div>' : ''}
      </div>
      <div class="feed-text">
        ${e.text}
        <div class="feed-time">${e.time}</div>
      </div>`;
    feed.appendChild(item);
  });
})();

/* ── TAB INTERACTION ── */
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', function() {
    this.closest('.tab-group').querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    this.classList.add('active');
  });
});

/* ── NAV INTERACTION ── */
document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', function() {
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    this.classList.add('active');
  });
});
