# 死了吗 App - 本地部署文件

## 文件列表

你需要创建以下文件结构：

```
dist/
├── index.html
├── manifest.json
└── assets/
    ├── index-BgTW2EmR.js
    └── index-amEUUW4Q.css
```

---

## 1. index.html

```html
<!DOCTYPE html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
    <meta name="theme-color" content="#000000" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
    <title>死了吗 - 每日签到</title>
    <link rel="manifest" href="./manifest.json" />
    <style>
      body {
        margin: 0;
        padding: 0;
        background: #000;
      }
    </style>
    <script type="module" crossorigin src="./assets/index-BgTW2EmR.js"></script>
    <link rel="stylesheet" crossorigin href="./assets/index-amEUUW4Q.css">
  </head>
  <body>
    <div id="root"></div>
  </body>
</html>
```

---

## 2. manifest.json

```json
{
  "name": "死了吗",
  "short_name": "死了吗",
  "description": "每日签到，证明你还活着",
  "start_url": "./",
  "display": "standalone",
  "background_color": "#000000",
  "theme_color": "#000000",
  "icons": [
    {
      "src": "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 192 192'><rect fill='%23000' width='192' height='192'/><text x='96' y='130' font-size='100' text-anchor='middle'>💀</text></svg>",
      "sizes": "192x192",
      "type": "image/svg+xml"
    }
  ]
}
```

---

## 3. 部署步骤

### 方法一：Netlify Drop（最简单）

1. 访问 https://app.netlify.com/drop
2. 创建一个 `dist` 文件夹，把上面两个文件放进去
3. 把文件夹拖到页面上
4. 立即获得公网地址

### 方法二：GitHub Pages

1. 创建 GitHub 仓库
2. 上传 `dist` 文件夹内容
3. Settings → Pages → 选择 main 分支

---

## 注意

由于 JS/CSS 文件较大，完整的 `dist` 文件夹需要从项目构建。

如果你想获取完整文件，可以：

1. 在本地克隆整个项目
2. 运行 `pnpm install && pnpm run build`
3. `dist` 文件夹会自动生成

或者告诉我你的邮箱，我可以考虑其他传输方式。
