/* ============================================================
   scene.js — 千禧年卧室书桌 3D 场景
   每件物件独立建模、独立材质；统一入口 createRoom(canvas)
   ============================================================ */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { OBJECTS } from './data.js';

const P = {
  pink: 0xff4fa3, hot: 0xff2e88, cyan: 0x79f0ff, cream: 0xfff1e4,
  wood: 0x6d3f2b, woodDark: 0x3a211b, metal: 0xd9c7cf, purple: 0x8f7bff,
  black: 0x140b16, green: 0x9dffb0
};

/* ---------- 程序化贴图工具 ---------- */
function canvasTex(w, h, draw, { repeat } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}
function woodTex() {
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#5d3828'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 190; i++) {
      const y = Math.random() * h;
      g.strokeStyle = `rgba(${20 + Math.random() * 60},${10 + Math.random() * 30},5,${.08 + Math.random() * .22})`;
      g.lineWidth = .4 + Math.random() * 2.2;
      g.beginPath(); g.moveTo(0, y);
      for (let x = 0; x <= w; x += 24) g.lineTo(x, y + Math.sin(x * .02 + i) * 3 + (Math.random() - .5) * 4);
      g.stroke();
    }
    for (let i = 0; i < 6; i++) {
      const x = Math.random() * w, y = Math.random() * h, r = 6 + Math.random() * 20;
      g.strokeStyle = 'rgba(30,14,8,.35)'; g.lineWidth = 1.5;
      g.beginPath(); g.ellipse(x, y, r, r * .45, Math.random(), 0, Math.PI * 2); g.stroke();
    }
  }, { repeat: [2, 2] });
}
function wallTex() {
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#f0a8cf'; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,.28)';
    for (let y = 0; y < h; y += 32) for (let x = (y / 32 % 2) * 16; x < w; x += 32) g.fillRect(x, y, 16, 16);
    g.strokeStyle = 'rgba(180,60,120,.16)'; g.lineWidth = 2;
    for (let i = 0; i < h; i += 64) { g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); }
  }, { repeat: [3, 2] });
}
function floorTex() {
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#2a1620'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 64) {
      g.fillStyle = (y / 64) % 2 ? '#301a26' : '#24131e'; g.fillRect(0, y, w, 62);
      g.strokeStyle = 'rgba(255,120,190,.07)'; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke();
      for (let x = (y / 64 % 2) * 64; x < w; x += 128) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 64); g.stroke(); }
    }
  }, { repeat: [4, 4] });
}
function labelTex(title, sub, color = '#ff8ac8') {
  return canvasTex(512, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = color; g.font = 'bold 44px sans-serif'; g.textAlign = 'center';
    g.fillText(title, w / 2, 92);
    g.fillStyle = 'rgba(255,255,255,.72)'; g.font = '24px monospace';
    g.fillText(sub || '', w / 2, 142);
  });
}
function posterTex() {
  return canvasTex(512, 680, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, w, h);
    grd.addColorStop(0, '#12061a'); grd.addColorStop(.5, '#5a0e3c'); grd.addColorStop(1, '#ff4fa3');
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 2;
    for (let i = 0; i < 12; i++) { g.beginPath(); g.arc(w / 2, h / 2, 30 + i * 26, 0, Math.PI * 2); g.stroke(); }
    g.fillStyle = '#fff'; g.font = 'bold 72px Arial'; g.textAlign = 'center';
    g.fillText('STAY', w / 2, 250); g.fillText('SEXY', w / 2, 330);
    g.font = '20px monospace'; g.fillStyle = '#79f0ff';
    g.fillText('ZHANG YIYAN · 2000', w / 2, 410);
    for (let i = 0; i < 30; i++) {
      g.fillStyle = `rgba(255,255,255,${Math.random()})`;
      g.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }
  });
}
function bookCoverTex(title, c1, c2) {
  return canvasTex(400, 560, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, w, h);
    grd.addColorStop(0, c1); grd.addColorStop(1, c2);
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 3;
    g.strokeRect(24, 24, w - 48, h - 48);
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = 'bold 52px serif';
    title.split('').forEach((ch, i) => g.fillText(ch, w / 2, 150 + i * 62));
    g.fillStyle = 'rgba(255,255,255,.7)'; g.font = '18px monospace';
    g.fillText('RECOMMENDED BOOK', w / 2, 500);
  });
}
function resumeTex() {
  return canvasTex(512, 720, (g, w, h) => {
    g.fillStyle = '#fff9f0'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(120,80,90,.18)'; g.lineWidth = 1;
    for (let y = 60; y < h; y += 26) { g.beginPath(); g.moveTo(28, y); g.lineTo(w - 28, y); g.stroke(); }
    g.textAlign = 'left'; g.fillStyle = '#2b1520';
    g.font = 'bold 42px sans-serif'; g.fillText('章亦颜', 40, 62);
    g.font = '18px monospace'; g.fillStyle = '#ff2e88';
    g.fillText('RESUME / 2026', 40, 92);
    g.fillStyle = '#3a2430'; g.font = '19px sans-serif';
    ['西北大学 新闻传播学院', '网络与新媒体（智能传播）', '大二 · 2025106071', '', '✦ 交互网页 / 3D 叙事', '✦ AI 辅助创作', '✦ 视觉设计 / 视频'].forEach((s, i) => g.fillText(s, 40, 145 + i * 34));
    g.strokeStyle = '#ff4fa3'; g.lineWidth = 2; g.strokeRect(24, 24, w - 48, h - 48);
  });
}

/* ---------- 材质工厂 ---------- */
const M = {
  wood: () => new THREE.MeshStandardMaterial({ map: woodTex(), roughness: .62, metalness: .04 }),
  woodDark: () => new THREE.MeshStandardMaterial({ color: P.woodDark, roughness: .5 }),
  metal: () => new THREE.MeshStandardMaterial({ color: P.metal, metalness: .92, roughness: .18 }),
  pinkMetal: () => new THREE.MeshStandardMaterial({ color: P.pink, metalness: .7, roughness: .22 }),
  plastic: (c) => new THREE.MeshStandardMaterial({ color: c, roughness: .34, metalness: .06 }),
  paper: () => new THREE.MeshStandardMaterial({ color: P.cream, roughness: .92, side: THREE.DoubleSide }),
  glass: (c) => new THREE.MeshPhysicalMaterial({ color: c, transmission: .92, thickness: .6, roughness: .06, ior: 1.45, transparent: true, opacity: .92, metalness: 0, clearcoat: 1, clearcoatRoughness: .05 }),
  glow: (c, i = 1.6) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false }) && new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: i, roughness: .3 }),
};

function mesh(geo, mat, parent, pos, rot) {
  const m = new THREE.Mesh(geo, mat);
  if (pos) m.position.set(...pos);
  if (rot) m.rotation.set(...rot);
  m.castShadow = true; m.receiveShadow = true;
  (parent || scene).add(m);
  return m;
}

let scene, camera, renderer, composer, controls, clock;
let room = new THREE.Group(), picks = [], animators = [], hovered = null, focusTarget = null;
let bloom, messageGroup;
const state = { quality: 'high', mobile: false, focused: null };

/* ---------- 房间 ---------- */
function buildRoom() {
  scene.add(room);
  // 地板
  mesh(new THREE.PlaneGeometry(24, 24), new THREE.MeshStandardMaterial({ map: floorTex(), roughness: .8 }), room, [0, 0, 0], [-Math.PI / 2, 0, 0]);
  // 后墙
  mesh(new THREE.PlaneGeometry(24, 12), new THREE.MeshStandardMaterial({ map: wallTex(), roughness: .95 }), room, [0, 6, -5.2]);
  // 左墙
  mesh(new THREE.PlaneGeometry(16, 12), new THREE.MeshStandardMaterial({ color: 0x2a1224, roughness: .9 }), room, [-8, 6, 0], [0, Math.PI / 2, 0]);
  // 右墙
  mesh(new THREE.PlaneGeometry(16, 12), new THREE.MeshStandardMaterial({ color: 0x1b0e1a, roughness: .9 }), room, [8, 6, 0], [0, -Math.PI / 2, 0]);

  // 窗户 + 城市夜景
  const win = new THREE.Group(); win.position.set(-4.4, 3.7, -5.12); room.add(win);
  mesh(new RoundedBoxGeometry(3.6, 3.2, .12, 4, .06), M.woodDark(), win, [0, 0, .02]);
  const city = canvasTex(512, 512, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, 0, h);
    grd.addColorStop(0, '#120a2a'); grd.addColorStop(.55, '#3b1440'); grd.addColorStop(1, '#7a2455');
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) {
      const x = Math.random() * w, bw = 12 + Math.random() * 34, bh = 40 + Math.random() * 200;
      g.fillStyle = `rgba(${20 + Math.random() * 40},${8 + Math.random() * 20},${30 + Math.random() * 40},.95)`;
      g.fillRect(x, h - bh, bw, bh);
      for (let y = h - bh + 8; y < h - 6; y += 12) for (let xx = x + 4; xx < x + bw - 4; xx += 9) {
        if (Math.random() > .55) { g.fillStyle = Math.random() > .3 ? '#ffd98a' : '#79f0ff'; g.fillRect(xx, y, 3, 5); }
      }
    }
    g.fillStyle = '#fff'; for (let i = 0; i < 24; i++) { g.beginPath(); g.arc(Math.random() * w, Math.random() * h * .5, Math.random() * 1.4, 0, 7); g.fill(); }
  });
  mesh(new THREE.PlaneGeometry(3.3, 2.9), new THREE.MeshBasicMaterial({ map: city, toneMapped: false }), win, [0, 0, .1]);
  mesh(new THREE.BoxGeometry(.1, 3.2, .16), M.metal(), win, [0, 0, .13]);
  mesh(new THREE.BoxGeometry(3.6, .1, .16), M.metal(), win, [0, 0, .13]);
  // 窗台霓虹
  const neon = mesh(new THREE.TorusGeometry(.42, .035, 12, 48), M.glow(P.pink, 2.4), win, [1.05, -.85, .16]);
  animators.push(t => { neon.rotation.z = t * .3; });

  // 墙上海报
  const poster = mesh(new THREE.PlaneGeometry(2, 2.65), new THREE.MeshStandardMaterial({ map: posterTex(), roughness: .8 }), room, [2.6, 4.2, -5.1]);
  poster.rotation.z = .03;
  mesh(new THREE.BoxGeometry(2.1, .05, .05), M.pinkMetal(), room, [2.6, 5.58, -5.07]);

  // 灯串
  const stringGroup = new THREE.Group(); room.add(stringGroup);
  for (let i = 0; i < 14; i++) {
    const x = -7 + i * 1.03, y = 5.5 + Math.sin(i * .5) * .25;
    const bulb = mesh(new THREE.SphereGeometry(.055, 10, 10), M.glow(i % 3 === 0 ? P.cyan : P.pink, 2.2), stringGroup, [x, y, -4.9]);
    animators.push(t => { bulb.material.emissiveIntensity = 1.4 + Math.sin(t * 2 + i) * .9; });
  }

  // 床（背景）
  const bed = new THREE.Group(); bed.position.set(5.4, 0, -2.6); room.add(bed);
  mesh(new RoundedBoxGeometry(3.4, .5, 5, 4, .12), M.wood(), bed, [0, .55, 0]);
  mesh(new RoundedBoxGeometry(3.3, .34, 4.9, 4, .14), new THREE.MeshStandardMaterial({ color: 0xf7c7de, roughness: .95 }), bed, [0, .94, 0]);
  mesh(new RoundedBoxGeometry(3.1, .2, 1, 4, .1), new THREE.MeshStandardMaterial({ color: 0xfff1e4, roughness: .95 }), bed, [0, 1.16, -1.8]);
  mesh(new RoundedBoxGeometry(1.15, .34, .62, 4, .16), new THREE.MeshStandardMaterial({ color: 0xffd9ec, roughness: .9 }), bed, [-.8, 1.22, -1.55]);
  mesh(new RoundedBoxGeometry(1.15, .34, .62, 4, .16), new THREE.MeshStandardMaterial({ color: 0xffd9ec, roughness: .9 }), bed, [.8, 1.22, -1.55]);

  // 地毯
  mesh(new THREE.CircleGeometry(3.2, 48), new THREE.MeshStandardMaterial({ color: 0x3d1240, roughness: 1 }), room, [-.5, .012, .6], [-Math.PI / 2, 0, 0]);
  mesh(new THREE.RingGeometry(2.5, 2.62, 48), new THREE.MeshStandardMaterial({ color: P.pink, emissive: P.pink, emissiveIntensity: .5, side: THREE.DoubleSide }), room, [-.5, .016, .6], [-Math.PI / 2, 0, 0]);

  // 灯光
  scene.add(new THREE.AmbientLight(0xffd8ec, .38));
  const hemi = new THREE.HemisphereLight(0xff8ac8, 0x1b0e1a, .38); scene.add(hemi);
  const key = new THREE.DirectionalLight(0xffe4f2, .95);
  key.position.set(-4, 9, 6); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); key.shadow.camera.left = -12; key.shadow.camera.right = 12;
  key.shadow.camera.top = 12; key.shadow.camera.bottom = -12; key.shadow.bias = -.0004;
  scene.add(key);
  const pinkLight = new THREE.PointLight(P.pink, 22, 18, 2); pinkLight.position.set(-3, 3, -2); scene.add(pinkLight);
  const cyanLight = new THREE.PointLight(P.cyan, 14, 16, 2); cyanLight.position.set(3.5, 2.4, -3); scene.add(cyanLight);
  const deskLight = new THREE.PointLight(0xffd2a8, 12, 8, 2); deskLight.position.set(0, 3.2, 1.5); scene.add(deskLight);
}

/* ---------- 书桌 ---------- */
function buildDesk() {
  const desk = new THREE.Group(); desk.position.set(0, 0, 0); room.add(desk);
  // 桌面
  mesh(new RoundedBoxGeometry(8.2, .22, 3.4, 5, .08), M.wood(), desk, [0, 1.42, 0]);
  mesh(new THREE.BoxGeometry(8.25, .06, 3.45), M.pinkMetal(), desk, [0, 1.29, 0]);
  // 桌腿
  [[-3.7, -1.4], [3.7, -1.4], [-3.7, 1.4], [3.7, 1.4]].forEach(([x, z]) => {
    mesh(new RoundedBoxGeometry(.24, 1.32, .24, 3, .05), M.metal(), desk, [x, .66, z]);
  });
  // 抽屉柜（右侧）
  const cab = new THREE.Group(); cab.position.set(2.75, .68, .2); desk.add(cab);
  mesh(new RoundedBoxGeometry(2.1, 1.3, 2.5, 4, .08), M.wood(), cab, [0, 0, 0]);
  for (let i = 0; i < 3; i++) {
    const y = .42 - i * .42;
    mesh(new RoundedBoxGeometry(1.92, .38, .08, 3, .04), M.woodDark(), cab, [0, y, 1.28]);
    mesh(new RoundedBoxGeometry(.44, .07, .07, 2, .03), M.metal(), cab, [0, y, 1.34]);
  }
  // 抽屉里的书（可抽出）
  const bookGroup = new THREE.Group(); bookGroup.position.set(2.75, 1.58, .1); desk.add(bookGroup);
  const o = OBJECTS.find(x => x.id === 'book');
  bookGroup.userData.pick = o.id;
  const bk = mesh(new RoundedBoxGeometry(.9, 1.16, .24, 3, .04),
    new THREE.MeshStandardMaterial({ map: bookCoverTex('红楼梦', '#8d1538', '#ff4fa3'), roughness: .7 }), bookGroup, [0, .05, 0], [0, .1, -.06]);
  mesh(new THREE.BoxGeometry(.14, 1.16, .25), new THREE.MeshStandardMaterial({ color: P.cream, roughness: .95 }), bookGroup, [-.48, .05, 0]);
  mesh(new THREE.BoxGeometry(.9, .1, .26), M.metal(), bookGroup, [0, .63, 0]);
  mesh(new THREE.BoxGeometry(.9, .1, .26), M.metal(), bookGroup, [0, -.53, 0]);
  picks.push(bookGroup);
  animators.push(t => { bookGroup.position.y = 1.58 + Math.sin(t * 1.3) * .015; });
  labelSprite(o, bookGroup, [0, .95, 0]);

  return desk;
}

/* 标签精灵（hover 时显示） */
function labelSprite(o, parent, pos) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: labelTex(o.title, o.kicker), transparent: true, opacity: 0, depthTest: false }));
  s.scale.set(1.7, .85, 1); if (pos) s.position.set(...pos);
  s.userData.isLabel = true; parent.add(s); parent.userData.label = s;
  return s;
}

/* ---------- 相册 / PPT ---------- */
function buildAlbum() {
  const g = new THREE.Group(); g.position.set(-2.35, 1.58, .1); g.rotation.y = .22; room.add(g);
  const o = OBJECTS.find(x => x.id === 'ppt'); g.userData.pick = o.id;
  // 封面与翻开的内页
  const coverMat = new THREE.MeshStandardMaterial({ color: 0x1a0d1e, roughness: .55, metalness: .1 });
  mesh(new RoundedBoxGeometry(2.5, .1, 1.9, 4, .05), coverMat, g, [0, 0, 0]);
  const pageMat = new THREE.MeshStandardMaterial({ color: 0xfff6ec, roughness: .96, side: THREE.DoubleSide });
  const left = mesh(new THREE.PlaneGeometry(1.18, 1.7), pageMat, g, [-.62, .075, 0], [-Math.PI / 2, 0, 0]);
  const right = mesh(new THREE.PlaneGeometry(1.18, 1.7), pageMat, g, [.62, .075, 0], [-Math.PI / 2, 0, 0]);
  // 内页装饰：照片方块 + 文字条
  const photoTex = canvasTex(300, 380, (cx, w, h) => {
    const grd = cx.createLinearGradient(0, 0, w, h); grd.addColorStop(0, '#ff8ac8'); grd.addColorStop(1, '#8f7bff');
    cx.fillStyle = grd; cx.fillRect(0, 0, w, h);
    cx.fillStyle = 'rgba(255,255,255,.8)'; cx.font = 'bold 38px serif'; cx.textAlign = 'center';
    cx.fillText('LIZZIE', w / 2, 170); cx.fillText('BORDEN', w / 2, 220);
    cx.fillStyle = '#2a1020'; cx.fillRect(30, 270, w - 60, 6); cx.fillRect(50, 290, w - 100, 4);
  });
  mesh(new THREE.PlaneGeometry(.82, 1.05), new THREE.MeshBasicMaterial({ map: photoTex }), left, [0, 0, .002], [0, 0, 0]);
  for (let i = 0; i < 5; i++) mesh(new THREE.PlaneGeometry(.82 - i * .04, .045), new THREE.MeshBasicMaterial({ color: 0x775566 }), right, [0, 0, .36 - i * .16]);
  // 相册绑带
  mesh(new THREE.BoxGeometry(.12, .12, 2), M.pinkMetal(), g, [0, .11, 0]);
  // 小装饰：贴纸心
  const heart = mesh(new THREE.SphereGeometry(.12, 16, 16), M.glow(P.pink, 1.5), g, [.9, .14, -.7]);
  heart.scale.set(1, .85, .5);
  picks.push(g); labelSprite(o, g, [0, 1, 0]);
}

/* ---------- 水晶球 / 世界模型 ---------- */
function buildOrb(id, x, z, color, inner) {
  const g = new THREE.Group(); g.position.set(x, 1.95, z); room.add(g);
  const o = OBJECTS.find(v => v.id === id); g.userData.pick = o.id;
  // 底座
  mesh(new THREE.CylinderGeometry(.55, .68, .22, 32), M.metal(), g, [0, -.85, 0]);
  mesh(new THREE.CylinderGeometry(.6, .6, .05, 32), M.pinkMetal(), g, [0, -.72, 0]);
  // 玻璃球
  const ball = mesh(new THREE.SphereGeometry(.72, 32, 32), M.glass(color), g, [0, 0, 0]);
  ball.castShadow = false;
  // 内部世界：微缩岛 / 城市
  const innerG = new THREE.Group(); innerG.scale.setScalar(.62); g.add(innerG);
  inner(innerG);
  // 高光与粒子
  const shine = mesh(new THREE.SphereGeometry(.035, 12, 12), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .55, depthWrite: false }), g, [-.26, .36, .6]);
  const ring = mesh(new THREE.TorusGeometry(.78, .018, 8, 64), M.glow(color, 2), g, [0, 0, 0], [Math.PI / 2.6, .2, 0]);
  animators.push(t => {
    innerG.rotation.y = t * .22;
    ring.rotation.z = t * .3;
    g.position.y = 1.95 + Math.sin(t * 1.1 + x) * .04;
    shine.material.opacity = .4 + Math.sin(t * 2.3) * .18;
  });
  picks.push(g); labelSprite(o, g, [0, 1.25, 0]);
  return g;
}
function tinyIsland(g) {
  mesh(new THREE.ConeGeometry(.62, .5, 12), new THREE.MeshStandardMaterial({ color: 0xffe0c8, roughness: .9 }), g, [0, -.4, 0]);
  mesh(new THREE.CylinderGeometry(.6, .42, .18, 12), new THREE.MeshStandardMaterial({ color: 0x7fe0a0, roughness: .85 }), g, [0, -.05, 0]);
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * Math.PI * 2, r = .3 + Math.random() * .2;
    const h = .3 + Math.random() * .5;
    mesh(new RoundedBoxGeometry(.16, h, .16, 2, .03), new THREE.MeshStandardMaterial({ color: i % 2 ? P.cyan : P.pink, roughness: .5, metalness: .2 }), g, [Math.cos(a) * r, h / 2, Math.sin(a) * r]);
  }
  mesh(new THREE.TorusGeometry(.3, .03, 8, 32), M.glow(P.pink, 2), g, [0, .55, 0], [Math.PI / 2, 0, 0]);
}
function tinyCity(g) {
  mesh(new THREE.CylinderGeometry(.6, .6, .08, 16), new THREE.MeshStandardMaterial({ color: 0x2a1b40, roughness: .8 }), g, [0, -.4, 0]);
  for (let i = 0; i < 14; i++) {
    const a = Math.random() * Math.PI * 2, r = Math.random() * .48;
    const h = .2 + Math.random() * .7;
    const c = mesh(new THREE.BoxGeometry(.1 + Math.random() * .1, h, .1 + Math.random() * .1),
      new THREE.MeshStandardMaterial({ color: 0x6b5ac0, emissive: 0x3322aa, emissiveIntensity: .6, roughness: .5 }), g, [Math.cos(a) * r, h / 2 - .36, Math.sin(a) * r]);
    if (Math.random() > .5) mesh(new THREE.SphereGeometry(.025, 8, 8), M.glow(P.cyan, 2), c, [0, h / 2 + .03, .06]);
  }
  mesh(new THREE.TorusGeometry(.42, .02, 8, 40), M.glow(P.purple, 2), g, [0, .3, 0], [Math.PI / 2.4, .3, 0]);
}

/* ---------- 纸雕立体书 ---------- */
function buildPopUp() {
  const g = new THREE.Group(); g.position.set(-.2, 1.56, .72); g.rotation.y = -.18; room.add(g);
  const o = OBJECTS.find(x => x.id === 'paper'); g.userData.pick = o.id;
  const baseMat = new THREE.MeshStandardMaterial({ color: 0xd9c5a3, roughness: .95, side: THREE.DoubleSide });
  mesh(new THREE.PlaneGeometry(2.5, 1.8), baseMat, g, [0, 0, 0], [-Math.PI / 2, 0, 0]);
  // 立体纸片
  for (let i = 0; i < 5; i++) {
    const x = -1 + i * .5;
    const h = .5 + Math.random() * .5;
    const card = mesh(new THREE.PlaneGeometry(.44, h), new THREE.MeshStandardMaterial({ color: i % 2 ? 0x7b2a24 : 0xc9a24a, roughness: .9, side: THREE.DoubleSide }), g, [x, h / 2, (i % 2 ? .2 : -.2)], [0, 0, (Math.random() - .5) * .2]);
    card.userData.baseY = h / 2;
  }
  mesh(new THREE.BoxGeometry(.1, .55, .1), M.metal(), g, [0, .27, -.55]);
  const moon = mesh(new THREE.SphereGeometry(.28, 24, 24), M.glow(0x9fb0c4, 1.2), g, [-.75, .72, -.5]);
  picks.push(g); labelSprite(o, g, [0, 1.2, 0]);
}

/* ---------- 简历纸 ---------- */
function buildResume() {
  const g = new THREE.Group(); g.position.set(.85, 1.57, .82); g.rotation.y = -.1; room.add(g);
  const o = OBJECTS.find(x => x.id === 'resume'); g.userData.pick = o.id;
  mesh(new THREE.PlaneGeometry(1.5, 2.05), new THREE.MeshStandardMaterial({ map: resumeTex(), roughness: .95, side: THREE.DoubleSide }), g, [0, 0, 0], [-Math.PI / 2, 0, 0]);
  mesh(new THREE.BoxGeometry(.1, .1, .1), M.pinkMetal(), g, [.74, .05, -.98]);
  picks.push(g); labelSprite(o, g, [0, .9, 0]);
}

/* ---------- 信纸 + 笔 ---------- */
function buildLetter() {
  const g = new THREE.Group(); g.position.set(-3.35, 1.58, .95); g.rotation.y = .3; room.add(g);
  const o = OBJECTS.find(x => x.id === 'message'); g.userData.pick = o.id;
  mesh(new RoundedBoxGeometry(1.55, .06, 1.2, 3, .03), new THREE.MeshStandardMaterial({ color: 0xfff0e0, roughness: .95 }), g, [0, 0, 0], [0, 0, .04]);
  for (let i = 0; i < 5; i++) mesh(new THREE.BoxGeometry(1.1, .01, .012), new THREE.MeshBasicMaterial({ color: 0xe4a9c6 }), g, [0, .035, -.36 + i * .18], [0, .04, 0]);
  // 信封
  const env = mesh(new THREE.PlaneGeometry(.9, .55), new THREE.MeshStandardMaterial({ color: 0xffb8d8, roughness: .9, side: THREE.DoubleSide }), g, [.3, .05, -.55], [-Math.PI / 2, 0, .12]);
  // 心形封蜡
  const seal = mesh(new THREE.SphereGeometry(.1, 16, 16), M.glow(P.hot, 1.4), g, [.3, .1, -.55]); seal.scale.set(1, .45, 1);
  // 笔
  const pen = new THREE.Group(); pen.position.set(-.35, .12, .3); pen.rotation.z = -.18; g.add(pen);
  mesh(new THREE.CylinderGeometry(.035, .035, .85, 12), M.pinkMetal(), pen, [0, 0, 0], [0, 0, Math.PI / 2]);
  mesh(new THREE.ConeGeometry(.04, .16, 12), M.metal(), pen, [.5, 0, 0], [0, 0, -Math.PI / 2]);
  // 小玩具：泰迪熊
  const toy = new THREE.Group(); toy.position.set(.75, .22, .55); g.add(toy);
  const fur = new THREE.MeshStandardMaterial({ color: 0xc98a5e, roughness: 1 });
  mesh(new THREE.SphereGeometry(.24, 20, 20), fur, toy, [0, 0, 0]);
  mesh(new THREE.SphereGeometry(.16, 18, 18), fur, toy, [0, .28, 0]);
  mesh(new THREE.SphereGeometry(.07, 12, 12), fur, toy, [-.14, .43, 0]);
  mesh(new THREE.SphereGeometry(.07, 12, 12), fur, toy, [.14, .43, 0]);
  const bow = mesh(new THREE.TorusGeometry(.08, .025, 8, 20), M.glow(P.pink, 1), toy, [0, .28, .14]); bow.scale.set(1.4, .6, 1);
  picks.push(g); labelSprite(o, g, [0, .95, 0]);
}

/* ---------- 圣诞树（留言挂件） ---------- */
function buildTree() {
  const g = new THREE.Group(); g.position.set(-6.2, 0, -1.2); room.add(g);
  const pot = mesh(new THREE.CylinderGeometry(.55, .42, .7, 20), M.pinkMetal(), g, [0, .35, 0]);
  for (let i = 0; i < 4; i++) {
    const y = .9 + i * .62, r = 1.15 - i * .24;
    mesh(new THREE.ConeGeometry(r, 1.15, 9), new THREE.MeshStandardMaterial({ color: i % 2 ? 0x135c3c : 0x0f4a30, roughness: .95, flatShading: true }), g, [0, y, 0], [0, i * .4, 0]);
  }
  mesh(new THREE.SphereGeometry(.16, 16, 16), M.glow(P.pink, 2.4), g, [0, 3.5, 0]);
  // 装饰球与灯
  for (let i = 0; i < 16; i++) {
    const y = .9 + Math.random() * 2.6, r = (3.5 - y) / 2.6 * 1.1 * Math.random();
    const a = Math.random() * Math.PI * 2;
    const c = [P.pink, P.cyan, 0xffd98a, P.purple][i % 4];
    const b = mesh(new THREE.SphereGeometry(.055 + Math.random() * .035, 10, 10), M.glow(c, 2), g, [Math.cos(a) * r, y, Math.sin(a) * r]);
    animators.push(t => { b.material.emissiveIntensity = 1 + Math.sin(t * 3 + i) * .8; });
  }
  messageGroup = new THREE.Group(); g.add(messageGroup);
  return g;
}

/* 留言卡片挂上树 */
export function addMessageCard(text, hasDrawing) {
  if (!messageGroup) return;
  const idx = messageGroup.children.length;
  const tex = canvasTex(256, 320, (g2, w, h) => {
    g2.fillStyle = hasDrawing ? '#fff' : '#fff0e6'; g2.fillRect(0, 0, w, h);
    g2.strokeStyle = '#ff4fa3'; g2.lineWidth = 6; g2.strokeRect(10, 10, w - 20, h - 20);
    if (hasDrawing) return;
    g2.fillStyle = '#4a2038'; g2.font = '22px sans-serif';
    const line = text.length > 10 ? text.slice(0, 10) : text;
    g2.fillText(line, 22, 70);
    g2.fillStyle = '#ff2e88'; g2.font = '16px serif'; g2.fillText('♥', w - 50, h - 30);
  });
  const card = mesh(new THREE.PlaneGeometry(.45, .56), new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: .9 }), messageGroup,
    [(Math.random() - .5) * 1.4, 1.3 + (idx % 6) * .32, .6 + Math.random() * .25], [0, (Math.random() - .5) * .4, (Math.random() - .5) * .25]);
  const base = card.rotation.z;
  animators.push(t => { card.rotation.z = base + Math.sin(t * 1.5 + idx) * .07; });
}

/* ---------- 桌面氛围小物 ---------- */
function buildProps() {
  //  CRT 小电视（左后）
  const crt = new THREE.Group(); crt.position.set(-5.6, 1.8, -1.2); crt.rotation.y = .4; room.add(crt);
  const blogObj = OBJECTS.find(x => x.id === 'blog'); crt.userData.pick = blogObj.id;
  mesh(new RoundedBoxGeometry(1.5, 1.25, 1.2, 4, .12), M.plastic(0xe8d8e4), crt, [0, 0, 0]);
  const screenTex = canvasTex(256, 200, (g, w, h) => {
    g.fillStyle = '#160a1a'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#ff4fa3'; g.lineWidth = 4; g.strokeRect(20, 20, w - 40, h - 40);
    g.fillStyle = '#79f0ff'; g.font = 'bold 30px monospace'; g.textAlign = 'center';
    g.fillText('YIYAN', w / 2, 78); g.fillText('BLOG', w / 2, 118);
    g.fillStyle = '#ff8ac8'; g.font = '14px monospace'; g.fillText('PRESS TO WATCH', w / 2, 152);
  });
  const screen = mesh(new THREE.PlaneGeometry(1.16, .88), new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false, transparent: true }), crt, [0, .06, .61]);
  mesh(new THREE.CylinderGeometry(.035, .035, .3, 10), M.metal(), crt, [.5, .85, 0]);
  picks.push(crt); labelSprite(blogObj, crt, [0, 1.05, 0]);
  animators.push(t => { screen.material.opacity = .88 + Math.sin(t * 4) * .12; });
  // 磁带
  const tape = new THREE.Group(); tape.position.set(1.75, 1.56, 1.1); tape.rotation.y = -.3; room.add(tape);
  mesh(new RoundedBoxGeometry(.9, .12, .58, 3, .03), M.plastic(0x241326), tape, [0, 0, 0]);
  mesh(new THREE.PlaneGeometry(.7, .34), new THREE.MeshBasicMaterial({ color: 0xff8ac8 }), tape, [0, .065, 0], [-Math.PI / 2, 0, 0]);
  // 花瓶与花（玻璃材质 + 花瓣）
  const vase = new THREE.Group(); vase.position.set(3.6, 1.55, -.7); room.add(vase);
  mesh(new THREE.CylinderGeometry(.24, .3, .5, 24), M.glass(0xffc7e0), vase, [0, .25, 0]);
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * Math.PI * 2;
    mesh(new THREE.CylinderGeometry(.012, .012, .65, 6), new THREE.MeshStandardMaterial({ color: 0x4a7c50 }), vase, [Math.cos(a) * .08, .75, Math.sin(a) * .08], [0, 0, Math.cos(a) * .22]);
    const petalMat = new THREE.MeshStandardMaterial({ color: i % 2 ? P.pink : 0xffe1ef, roughness: .65, side: THREE.DoubleSide });
    for (let j = 0; j < 5; j++) {
      const pet = mesh(new THREE.SphereGeometry(.1, 12, 12), petalMat, vase, [Math.cos(a) * .16 + Math.cos(j * 1.2) * .06, 1.08, Math.sin(a) * .16 + Math.sin(j * 1.2) * .06]);
      pet.scale.set(1, .35, .7);
    }
  }
  // 台灯
  const lamp = new THREE.Group(); lamp.position.set(-5.1, 1.55, .6); room.add(lamp);
  mesh(new THREE.CylinderGeometry(.28, .34, .08, 20), M.metal(), lamp, [0, .04, 0]);
  mesh(new THREE.CylinderGeometry(.035, .035, 1.2, 12), M.metal(), lamp, [0, .62, 0]);
  const shade = mesh(new THREE.ConeGeometry(.55, .55, 24, 1, true), new THREE.MeshStandardMaterial({ color: P.pink, side: THREE.DoubleSide, roughness: .6 }), lamp, [0, 1.32, 0], [Math.PI, 0, 0]);
  const bulb = mesh(new THREE.SphereGeometry(.12, 16, 16), M.glow(0xffd2a8, 2), lamp, [0, 1.12, 0]);
  const lampLight = new THREE.PointLight(0xffcf9a, 18, 6, 2); lampLight.position.set(0, 1.05, 0); lamp.add(lampLight);
  animators.push(t => { bulb.material.emissiveIntensity = 1.6 + Math.sin(t * 1.7) * .3; });
  // 悬浮灰尘/闪光粒子
  const cnt = 52, pos = new Float32Array(cnt * 3);
  for (let i = 0; i < cnt; i++) { pos[i * 3] = (Math.random() - .5) * 14; pos[i * 3 + 1] = Math.random() * 6; pos[i * 3 + 2] = (Math.random() - .5) * 8; }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dust = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xffd6ef, size: .035, transparent: true, opacity: .65, depthWrite: false }));
  scene.add(dust);
  animators.push(t => { dust.rotation.y = t * .01; });
}

/* ---------- 交互：raycaster ---------- */
const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
let pointerDown = null;
function pickAt(clientX, clientY) {
  const r = renderer.domElement.getBoundingClientRect();
  mouse.x = ((clientX - r.left) / r.width) * 2 - 1;
  mouse.y = -((clientY - r.top) / r.height) * 2 + 1;
  ray.setFromCamera(mouse, camera);
  const hits = ray.intersectObjects(picks, true);
  for (const h of hits) {
    let n = h.object;
    while (n && !n.userData.pick) n = n.parent;
    if (n) return n;
  }
  return null;
}
function setHover(obj) {
  if (hovered === obj) return;
  if (hovered && hovered.userData.label) hovered.userData.label.material.opacity = 0;
  hovered = obj;
  if (obj && obj.userData.label) obj.userData.label.material.opacity = 1;
  document.body.style.cursor = obj ? 'pointer' : 'grab';
  window.dispatchEvent(new CustomEvent('room:hover', { detail: obj ? OBJECTS.find(o => o.id === obj.userData.pick) : null }));
}

/* ---------- 相机聚焦 ---------- */
function focusOn(obj) {
  if (!obj) return;
  const box = new THREE.Box3().setFromObject(obj), c = box.getCenter(new THREE.Vector3());
  state.focused = obj;
  focusTarget = { pos: new THREE.Vector3(c.x + 1.2, c.y + 1.7, c.z + 3.0), look: c };
}
function resetFocus() { state.focused = null; focusTarget = { pos: new THREE.Vector3(0, 6.4, 8.8), look: new THREE.Vector3(0, 1.5, -.2) }; }

/* ---------- 主入口 ---------- */
export function createRoom(canvas) {
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0d0810);
  scene.fog = new THREE.FogExp2(0x14091a, .017);
  camera = new THREE.PerspectiveCamera(48, innerWidth / innerHeight, .1, 100);
  camera.position.set(0, 6.4, 8.8);
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = innerWidth >= 900; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .92;

  clock = new THREE.Clock();
  controls = new OrbitControls(camera, canvas);
  controls.target.set(0, 1.55, -.2);
  controls.enableDamping = true; controls.dampingFactor = .06;
  controls.minDistance = 3.5; controls.maxDistance = 15;
  controls.minPolarAngle = .5; controls.maxPolarAngle = Math.PI / 2.05;
  controls.maxAzimuthAngle = Math.PI / 3; controls.minAzimuthAngle = -Math.PI / 3;
  controls.enablePan = false;

  buildRoom(); buildDesk(); buildAlbum();
  buildOrb('world-cream', -.95, -.85, 0xff7ac6, tinyIsland);
  buildOrb('world-spiral', .15, -1.05, 0xa896ff, tinyCity);
  buildPopUp(); buildResume(); buildLetter(); buildTree(); buildProps();

  composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), .34, .42, 1.05);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  // 事件
  canvas.addEventListener('pointermove', e => {
    if (pointerDown && Math.hypot(e.clientX - pointerDown.x, e.clientY - pointerDown.y) > 6) return;
    setHover(pickAt(e.clientX, e.clientY));
    window.dispatchEvent(new CustomEvent('room:pointer', { detail: { x: e.clientX, y: e.clientY } }));
  });
  canvas.addEventListener('pointerdown', e => { pointerDown = { x: e.clientX, y: e.clientY }; });
  canvas.addEventListener('pointerup', e => {
    if (!pointerDown) return;
    const moved = Math.hypot(e.clientX - pointerDown.x, e.clientY - pointerDown.y);
    pointerDown = null;
    if (moved > 8) return;
    const o = pickAt(e.clientX, e.clientY);
    if (o) { focusOn(o); window.dispatchEvent(new CustomEvent('room:select', { detail: OBJECTS.find(v => v.id === o.userData.pick) })); }
  });
  canvas.addEventListener('pointerleave', () => setHover(null));
  window.addEventListener('resize', onResize);
  onResize();

  function onResize() {
    const w = innerWidth, h = innerHeight;
    state.mobile = w < 900;
    camera.aspect = w / h; camera.fov = state.mobile ? 56 : 48; camera.updateProjectionMatrix();
    if (state.mobile && !focusTarget) { camera.position.set(0, 4.4, 6.2); controls.target.set(0, 1.8, -.2); }
    renderer.setSize(w, h); composer.setSize(w, h);
    renderer.setPixelRatio(Math.min(devicePixelRatio, state.mobile ? 1.6 : 2));
    bloom.strength = state.mobile ? .26 : .34;
  }

  let loaded = 0;
  function tick() {
    const t = clock.getElapsedTime();
    animators.forEach(fn => fn(t));
    if (focusTarget) {
      camera.position.lerp(focusTarget.pos, .055);
      controls.target.lerp(focusTarget.look, .075);
      if (camera.position.distanceTo(focusTarget.pos) < .12) focusTarget = null;
    }
    controls.update();
    composer.render();
    requestAnimationFrame(tick);
    if (loaded++ === 3) window.dispatchEvent(new Event('room:ready'));
  }
  resetFocus(); tick();
  return { resetFocus, addMessageCard, renderer, scene, camera };
}
