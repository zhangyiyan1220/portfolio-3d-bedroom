/* 内容数据 — 新增作品只需在此加一条，场景会自动生成对应交互物件 */
export const SITE = {
  name: '章亦颜',
  studentId: '2025106071',
  home: 'https://zhangyiyan1220.github.io/blog-astro',
  major: '西北大学新闻传播学院 · 网络与新媒体（智能传播）方向 · 大二'
};

export const RESUME = {
  headline: '把想法做成能点、能逛、能玩的东西',
  intro: '我是章亦颜，西北大学新闻传播学院网络与新媒体（智能传播）方向大二学生。比起只写下来，我更喜欢把一个念头做成一个可以被点开、被拖动、被逛一遍的东西——一张会发光的纸雕、一个能走进去的小岛、一本可以翻的相册。我相信好的传播不止是"说明",也包括"让人亲自体验"。',
  tools: ['HTML / CSS / JavaScript', 'Three.js / WebGL', 'Astro + Markdown', 'AI 辅助创作与提示词设计', 'Figma / 视觉排版', '剪映 / 视频剪辑', 'PPT / 信息可视化', 'GitHub Pages 部署', 'Obsidian / 知识管理'],
  facts: [
    { n: '5+', t: '可交互作品' },
    { n: '3D', t: '场景与纸雕' },
    { n: '∞', t: '好奇心' }
  ],
  sections: [
    { h: '我正在做', items: [
      '用 Three.js 把叙事做成可漫游的空间：奶油云岛、沉默的螺旋、立体纸雕日记。',
      '用 Astro + Markdown 维护个人博客，持续记录生活随笔与创作笔记。',
      '探索 AI 辅助创作工作流：从提示词到成品的完整链路。'
    ]},
    { h: '我会的工具', items: [] },
    { h: '联系我', items: [
      '个人主页：<a href="https://zhangyiyan1220.github.io/blog-astro" target="_blank" rel="noopener">zhangyiyan1220.github.io/blog-astro ↗</a>',
      '留言方式：点桌上的信纸，打字或手写，我会把你的话挂在这棵圣诞树上。'
    ]}
  ]
};

/* type: ppt | blog | world | book | paper | resume | message
   action: iframe 打开 / resume 面板 / message 面板 */
export const OBJECTS = [
  {
    id: 'ppt', kind: 'album', type: 'ppt',
    title: '丽兹·波顿：一场世纪审判',
    kicker: 'PHOTO ALBUM / PPT WEB',
    desc: '一本可以翻开的相册——把课堂 PPT 重做成可交互网页。人物、时间线与案件细节以排版与动效重新组织，像翻一本旧相册那样把故事看完。',
    tags: ['交互排版', '信息可视化', '网页叙事'],
    url: './projects/ppt/index.html',
    label: '翻开相册 · PPT 作品'
  },
  {
    id: 'blog', kind: 'crt', type: 'blog',
    title: '个人博客 · 生活随笔',
    kicker: 'CRT TV / ASTRO BLOG',
    desc: '书桌上那台老电视，调到了我的个人博客频道。用 Astro + Markdown 写的站点，收集生活随笔、创作笔记和一路上的各种小心思。可以在面板里直接逛，也可以点右上角在新标签页打开。',
    tags: ['Astro', 'Markdown', '生活随笔', 'GitHub Pages'],
    url: 'https://zhangyiyan1220.github.io/blog-astro/',
    label: '打开电视 · 个人博客'
  },
  {
    id: 'world-cream', kind: 'orb', type: 'world', color: 0xff5db1,
    title: '奶油云岛',
    kicker: 'CRYSTAL BALL / 3D WORLD',
    desc: '一颗粉色水晶球，里面是奶油色的蒸汽波小岛。拖拽旋转、滚轮缩放，按 V 进入第一人称，在你的房间中拥有一座可以走进去的世界。',
    tags: ['Three.js', '第一人称', '蒸汽波'],
    url: './projects/world-cream/index.html',
    label: '奶油云岛 · 可漫游世界'
  },
  {
    id: 'world-spiral', kind: 'orb', type: 'world', color: 0x8f7bff,
    title: '沉默的螺旋',
    kicker: 'CRYSTAL BALL / 3D CITY',
    desc: '另一颗紫色水晶球：一座由"沉默"生长出来的城市。用空间表达传播学里的螺旋理论，灯火与楼宇会随你的视角悄悄改变。',
    tags: ['Three.js', '传播理论', '3D 城市'],
    url: './projects/world-spiral/index.html',
    label: '沉默的螺旋 · 3D 城市'
  },
  {
    id: 'book', kind: 'drawer', type: 'book',
    title: '红楼梦 · 推荐书目',
    kicker: 'DRAWER / BOOK RECOMMENDATION',
    desc: '抽屉里那本翻旧了的书。把《红楼梦》的人物关系、阅读路径与推荐理由做成一个可以沉浸浏览的网页，附带影像与配乐。',
    tags: ['名著推荐', '沉浸阅读', '影音'],
    url: './projects/books/index.html',
    label: '拉开抽屉 · 推荐书目'
  },
  {
    id: 'paper', kind: 'pop-up', type: 'paper',
    title: '邪恶力量 · 猎人的日记',
    kicker: 'PAPERCRAFT / POP-UP BOOK',
    desc: '桌上摊开的立体日记。纸雕、光影与章节旁白合成一本会自动翻开的手工书，拖拽环视，像把一整个故事拿在手里。',
    tags: ['纸雕立体书', 'Three.js', '叙事'],
    url: './projects/papercraft/index.html',
    label: '展开纸雕 · 立体日记'
  },
  {
    id: 'resume', kind: 'note', type: 'resume',
    title: '我的简历',
    kicker: 'A SHEET OF PAPER / RESUME',
    desc: '', tags: [], url: '',
    label: '拿起这张纸 · 简历'
  },
  {
    id: 'message', kind: 'letter', type: 'message',
    title: '给我留个言',
    kicker: 'STATIONERY / GUESTBOOK',
    desc: '', tags: [], url: '',
    label: '写信 · 打字或手写'
  }
];
