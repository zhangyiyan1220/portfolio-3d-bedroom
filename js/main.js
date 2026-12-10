/* main.js — UI / 交互调度 / 留言系统 */
import { createRoom, addMessageCard } from './scene.js';
import { SITE, RESUME, OBJECTS } from './data.js';

const $ = s => document.querySelector(s);
const panel = $('#panel'), panelBody = $('#panel-body'), panelTitle = $('#panel-title'),
      panelKicker = $('#panel-kicker'), panelOpen = $('#panel-open'), tooltip = $('#tooltip'),
      focusLabel = $('#focus-label'), hintText = $('#hint-text'), helpModal = $('#help-modal');
let room, current = null, mode = 'iframe';

/* ---------- loader ---------- */
const loader = $('#loader'), num = $('#load-num');
let p = 0;
const loadTimer = setInterval(() => {
  p = Math.min(94, p + 7 + Math.random() * 14); num.textContent = Math.round(p);
}, 130);
window.addEventListener('room:ready', () => {
  clearInterval(loadTimer); num.textContent = 100;
  setTimeout(() => { loader.classList.add('off'); setTimeout(() => { loader.style.display = 'none'; }, 1200); }, 420);
});

/* ---------- 场景启动 ---------- */
try {
  room = createRoom($('#scene'));
} catch (err) {
  console.error(err);
  loader.querySelector('.loader-sub').textContent = '当前设备不支持 WebGL，正在切换静态模式';
  setTimeout(() => { loader.classList.add('off'); openSimple(); }, 900);
}

/* ---------- hover 提示 ---------- */
window.addEventListener('room:pointer', e => {
  if (!e.detail || !tooltip.classList.contains('on')) return;
  tooltip.style.left = e.detail.x + 'px';
  tooltip.style.top = e.detail.y + 'px';
});
/* scene 派发的 hover 事件 */
window.addEventListener('room:hover', e => {
  const o = e.detail;
  if (o) {
    tooltip.innerHTML = `${o.label}<small>${o.kicker}</small>`;
    tooltip.classList.add('on');
    hintText.textContent = '点击打开：' + o.title;
  } else {
    tooltip.classList.remove('on');
    hintText.textContent = '拖动环视 · 滚轮缩放 · 点击桌上的物件';
  }
});

/* ---------- 打开物件 ---------- */
window.addEventListener('room:select', e => { if (e.detail) openObject(e.detail); });

function openObject(o) {
  current = o;
  panelKicker.textContent = o.kicker || 'COLLECTION';
  panelTitle.textContent = o.title;
  panelOpen.style.display = o.url ? '' : 'none';
  focusLabel.textContent = o.title;
  focusLabel.classList.add('on');
  setTimeout(() => focusLabel.classList.remove('on'), 1800);
  panel.classList.add('on'); panel.setAttribute('aria-hidden', 'false');

  if (o.type === 'resume') renderResume();
  else if (o.type === 'message') renderMessage();
  else renderProject(o);
  document.querySelectorAll('.nav button').forEach(b => b.classList.remove('on'));
}
function closePanel() {
  panel.classList.remove('on'); panel.setAttribute('aria-hidden', 'true');
  panelBody.innerHTML = '';
  if (room) room.resetFocus();
  current = null;
}
$('#panel-close').addEventListener('click', closePanel);
panelOpen.addEventListener('click', () => { if (current?.url) window.open(current.url, '_blank', 'noopener'); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closePanel(); helpModal.classList.remove('on'); }
});
$('#btn-home').addEventListener('click', closePanel);
document.querySelectorAll('.nav button').forEach(b => b.addEventListener('click', () => {
  const n = b.dataset.nav;
  if (n === 'help') { helpModal.classList.add('on'); return; }
  const id = ({ resume: 'resume', works: 'ppt', message: 'message' })[n];
  const o = OBJECTS.find(x => x.id === id);
  if (o) { document.querySelectorAll('.nav button').forEach(x => x.classList.toggle('on', x === b)); openObject(o); }
}));
helpModal.querySelector('.modal-close').addEventListener('click', () => helpModal.classList.remove('on'));
helpModal.addEventListener('click', e => { if (e.target === helpModal) helpModal.classList.remove('on'); });

/* ---------- 项目面板 ---------- */
function renderProject(o) {
  panelBody.innerHTML = `
    <div class="frame">
      <iframe src="${o.url}" title="${o.title}" loading="lazy" referrerpolicy="no-referrer"></iframe>
    </div>
    <p class="desc">${o.desc}</p>
    <div class="tags">${(o.tags || []).map(t => `<span class="tag">${t}</span>`).join('')}</div>`;
}

/* ---------- 简历面板 ---------- */
function renderResume() {
  const facts = RESUME.facts.map(f => `<div><b>${f.n}</b>${f.t}</div>`).join('');
  const sections = RESUME.sections.map(s => `
    <section><h4>${s.h}</h4>${s.h === '我会的工具'
      ? `<div class="tools">${RESUME.tools.map(t => `<i>${t}</i>`).join('')}</div>`
      : `<ul>${s.items.map(i => `<li>${i}</li>`).join('')}</ul>`}</section>`).join('');
  panelBody.innerHTML = `<div class="resume">
    <h3>${SITE.name}</h3>
    <div class="role">${SITE.major}</div>
    <p>${RESUME.intro}</p>
    <div class="stat">${facts}</div>
    ${sections}
    <section><h4>个人主页</h4><ul><li><a href="${SITE.home}" target="_blank" rel="noopener">${SITE.home} ↗</a></li></ul></section>
  </div>`;
}

/* ---------- 留言系统（localStorage） ---------- */
const KEY = 'yiyuan_guestbook_v1';
const getMsgs = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; } };
const addMsg = m => { const a = getMsgs(); a.unshift(m); localStorage.setItem(KEY, JSON.stringify(a.slice(0, 60))); };
const BAD = ['http://', 'https://', '<script', '<img', 'onerror=', 'javascript:'];
const clean = s => { let r = s.trim().slice(0, 200); BAD.forEach(b => { if (r.toLowerCase().includes(b)) r = r.replace(new RegExp(b.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), ''); }); return r; };

function renderMessage() {
  panelBody.innerHTML = `
    <div class="msg-form">
      <div class="msg-tabs">
        <button type="button" class="on" data-mode="type">打字留言</button>
        <button type="button" data-mode="draw">手写留言</button>
      </div>
      <div id="type-box">
        <textarea id="msg-text" rows="4" maxlength="200" placeholder="写点什么吧，我会把它挂到圣诞树上…"></textarea>
        <input id="msg-name" maxlength="20" placeholder="你的名字（可不填）">
      </div>
      <div id="draw-box" style="display:none">
        <div class="sketch-wrap"><canvas id="sketch"></canvas></div>
        <div class="sketch-tools">
          <span>颜色</span><input type="color" id="ink" value="#ff2e88">
          <button type="button" id="clear-sketch">清空</button>
          <button type="button" id="draw-name">加名字</button>
          <span>写完后用下方按钮提交</span>
        </div>
        <input id="msg-name2" maxlength="20" placeholder="你的名字（可不填）" style="display:none">
      </div>
      <button class="submit" id="msg-submit" type="button">✦ 挂到圣诞树上 ✦</button>
      <div class="msg-list"><h4>树上的留言 · ${getMsgs().length}</h4><div id="msg-items"></div></div>
    </div>`;
  renderMsgList();
  setupSketch();
  panelBody.querySelectorAll('.msg-tabs button').forEach(b => b.addEventListener('click', () => {
    mode = b.dataset.mode;
    panelBody.querySelectorAll('.msg-tabs button').forEach(x => x.classList.toggle('on', x === b));
    $('#type-box').style.display = mode === 'type' ? '' : 'none';
    $('#draw-box').style.display = mode === 'draw' ? '' : 'none';
  }));
  $('#msg-submit').addEventListener('click', submitMessage);
}

function renderMsgList() {
  const box = $('#msg-items'); if (!box) return;
  const msgs = getMsgs();
  if (!msgs.length) { box.innerHTML = '<p class="msg-empty">树上还空着。第一句话，留给你。</p>'; return; }
  box.innerHTML = msgs.map(m => `<div class="msg-card">
    <p>${m.text ?escapeHtml(m.text) : '✎ 一张手写的画'}${m.name ? ` <small>— ${escapeHtml(m.name)}</small>` : ''}</p>
    ${m.drawing ? `<img src="${m.drawing}" alt="手写留言">` : ''}
    <time>${m.time}</time>
  </div>`).join('');
}
function escapeHtml(s) { return String(s).replace(/[<>]/g, c => ({ '<': '&lt;', '>': '&gt;' })[c]); }

function submitMessage() {
  const name = clean((mode === 'type' ? $('#msg-name')?.value : $('#msg-name2')?.value) || '');
  let m;
  if (mode === 'type') {
    const text = clean($('#msg-text')?.value || '');
    if (!text) { alert('先写点什么吧 ✦'); return; }
    m = { text, name, drawing: '', time: new Date().toLocaleString('zh-CN', { hour12: false }) };
  } else {
    if (!window.__sketchDirty) { alert('先用笔在纸上画点什么 ✦'); return; }
    m = { text: '', name, drawing: $('#sketch').toDataURL('image/png'), time: new Date().toLocaleString('zh-CN', { hour12: false }) };
  }
  addMsg(m);
  addMessageCard(m.text || '手写', !!m.drawing);
  renderMsgList();
  const sub = $('#msg-submit'); if (sub) { sub.textContent = '✦ 已挂上圣诞树 ✦'; setTimeout(() => { if (sub.isConnected) sub.textContent = '✦ 挂到圣诞树上 ✦'; }, 1800); }
  if (mode === 'type') $('#msg-text').value = '';
}

function setupSketch() {
  const cv = $('#sketch'); if (!cv) return;
  const r = cv.getBoundingClientRect();
  cv.width = r.width * 2; cv.height = 180 * 2;
  const g = cv.getContext('2d'); g.scale(2, 2); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width / 2, cv.height / 2);
  g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 3;
  let drawing = false; window.__sketchDirty = false;
  const pos = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left), (e.clientY - b.top)]; };
  cv.addEventListener('pointerdown', e => { drawing = true; g.beginPath(); g.moveTo(...pos(e)); cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => {
    if (!drawing) return; window.__sketchDirty = true;
    g.strokeStyle = $('#ink').value; g.lineTo(...pos(e)); g.stroke();
  });
  cv.addEventListener('pointerup', () => { drawing = false; });
  $('#clear-sketch').addEventListener('click', () => { g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width / 2, cv.height / 2); window.__sketchDirty = false; });
  $('#draw-name').addEventListener('click', () => { const i = $('#msg-name2'); i.style.display = i.style.display === 'none' ? '' : 'none'; if (i.style.display) i.focus(); });
}

/* ---------- 无 WebGL 降级：可点目录 ---------- */
function openSimple() {
  panelKicker.textContent = 'COLLECTION';
  panelTitle.textContent = '作品目录';
  panelBody.innerHTML = OBJECTS.filter(o => o.url).map(o => `
    <div class="msg-card"><p><b>${o.title}</b></p><p class="desc">${o.desc}</p>
    <button class="ghost-btn" onclick="window.open('${o.url}','_blank')">打开 ↗</button></div>`).join('') +
    `<div class="msg-card"><p><b>我的简历</b></p><button class="ghost-btn" onclick="window.open('${SITE.home}','_blank')">个人主页 ↗</button></div>`;
  panel.classList.add('on');
}

/* ---------- dock 快捷按钮 ---------- */
const dock = $('#dock');
[['⌂', '回到房间', () => closePanel()], ['✉', '留言', () => openObject(OBJECTS.find(o => o.id === 'message'))], ['?', '帮助', () => helpModal.classList.add('on')]]
  .forEach(([icon, title, fn]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = icon; b.title = title; b.setAttribute('aria-label', title); b.addEventListener('click', fn); dock.appendChild(b); });

/* 深链：#ppt / #resume / #message 等直接打开 */
const hashId = location.hash.replace('#', '');
if (hashId && OBJECTS.some(o => o.id === hashId)) setTimeout(() => openObject(OBJECTS.find(o => o.id === hashId)), 600);

/* 恢复已有留言卡片到树 */
getMsgs().slice(0, 12).forEach(m => addMessageCard(m.text || '手写', !!m.drawing));
