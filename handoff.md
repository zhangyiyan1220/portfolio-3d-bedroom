# 交接说明 · handoff.md

这份文档说明你（作者）以后如何自己维护、扩展和重新发布这个网站。

## 一、日常维护：改文字 / 改作品

### 改简历
打开 `js/data.js`，修改 `SITE` 和 `RESUME` 两个对象里的文字。保存后刷新即可。无需改 HTML。

### 新增一个作品
1. 把作品文件放到 `projects/` 下新建一个文件夹，入口命名为 `index.html`。
2. 打开 `js/data.js`，在 `OBJECTS` 数组里加一条：
   ```js
   {
     id: 'my-new-work', kind: 'orb', type: 'world', color: 0xff0000,
     title: '作品标题', kicker: 'WORLD / 3D',
     desc: '一句话介绍', tags: ['标签1','标签2'],
     url: './projects/my-new-work/index.html', label: '点击提示'
   }
   ```
3. 如果只是想让作品出现在导航/深链里，到此为止；如果想让它在 3D 场景里也有一个可点的物件，需要在 `js/scene.js` 里仿照 `buildAlbum()` 写一个建模函数，并把它的 group 加入 `picks` 数组。

### 删除作品
从 `js/data.js` 的 `OBJECTS` 里删掉对应条目即可（场景里的 3D 物件也需同步删掉建模函数中的注册）。

## 二、重新发布到 GitHub Pages

本项目已在仓库 `zhangyiyan1220/portfolio-3d-bedroom` 的 `main` 分支，使用 GitHub Pages 发布。以后改完文件后：

```bash
cd portfolio
git add .
git commit -m "更新作品/简历"
git push origin main
```

推送后 GitHub Pages 会自动重新构建，约 1~2 分钟后线上生效。地址见 readme.md。

**注意**：提交前确认 `other/` 目录下只是验证截图，不影响运行；若要精简仓库体积可删除。

## 三、留言系统说明

留言保存在访客自己浏览器的 `localStorage`，不会同步到你的邮箱或云端。这是为了零后端成本与合规简洁。

如果以后需要跨设备查看留言，可以：
1. 接入云数据库（如 Supabase / 腾讯云开发），把 `js/main.js` 中 `getMsgs` / `addMsg` 改为调用云端 API；
2. 增加审核开关，新留言先进入待审核状态。

## 四、小程序后续

本次只做网站。若后续要做微信小程序，按已确认的 A 路线：
- 小程序端用 CSS 3D 做简化版房间（不用 WebGL / three.js / xr-frame）；
- 共用 `js/data.js` 的数据；
- 项目页用 `web-view` 打开已部署的 https 页面；
- 主包控制在 2MB 内，大体积影音走 CDN。

## 五、常见问题

- **本地打开是黑屏？** 必须用本地服务器（`python -m http.server`），不能直接双击 HTML。
- **某个作品打不开？** 检查 `projects/` 对应文件夹里的 `index.html` 及其依赖文件是否齐全。
- **画面卡？** 在 `js/scene.js` 的 `onResize()` 里进一步降低 `renderer.setPixelRatio` 和 `bloom.strength`。
- **想换配色？** 在 `css/style.css` 顶部的 `:root` 里改 CSS 变量，在 `js/scene.js` 顶部的 `P` 对象里改 3D 场景配色。
