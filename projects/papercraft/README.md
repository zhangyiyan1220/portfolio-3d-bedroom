# 邪恶力量 · 猎人的日记

一本以《邪恶力量》为主题的纸雕立体书风格交互网页。父亲约翰·温彻斯特的猎人之日记被翻开，五段跨页沿一条纸艺公路展开：夜路、墓园、教堂、地堡、终章。

## 本地运行

不能直接双击 `index.html`（ES module + import map 需要 HTTP 服务）。在项目目录执行：

```bash
python -m http.server 8000
```

然后打开 <http://localhost:8000/>。

## 部署到 GitHub Pages

1. 把 `supernatural-journal` 整个目录推到仓库（例如 `gh-pages` 分支，或主仓库的 `docs/` 目录）。
2. 仓库设置 → Pages → Source 选择对应分支 / 目录。
3. 所有资源均为相对路径，无需构建步骤、无需后端。

> 提示：项目包含少量演员面孔剪贴照与重绘字标。若仓库公开，请注意第三方肖像与 IP 的使用边界。

## 交互

- 拖拽环视，滚轮缩放
- 点击画面 / 「合上」按钮：合上或展开日记
- 「重播」：从开场重新播放
- 「入夜」：在琥珀与月光之间切换
- 左侧 01–05：直接跳到任意章节（带翻页转场）

## 项目结构

```
supernatural-journal/
├── index.html                 页面、UI、翻页转场样式
├── scene.js                   场景、纸艺结构、电影时间线、交互（主要创作文件）
├── harness.js                 papercraft 3D harness（铰链、光照、镜头、声音）
├── lib/                       paperkit 2D/3D、motion、sound、music、life
├── vendor/                    three.module.js + three.core.js
└── assets/
    ├── faces/                 剪贴照（已降饱和、暖调处理）
    ├── logo/                  透明金色纸艺字标
    └── impala_*.png           黑车参考素材
```

## 技术实现

基于 `papercraft` agent skill 的材料与运动规范，复用已验证的 three.js + papercraft harness，未改动底层库。视觉层重写了调色板、地面印刷、纸艺结构、镜头关键帧与灯光 mood：

- **材料**：所有物体均为有厚度的卡纸，层叠拼贴、暗切边、受光侧高光、世界色阴影
- **运动**：铰链绕折痕升起、overshoot 与轻微 quiver；车辆沿公路行驶；翻页转场
- **光照**：Maillard 琥珀 → 月光蓝，暖黄灯光与发光窗格由 mood 系统驱动
- **生命**：飘落纸屑、鸦群、雾与微弱风摆
