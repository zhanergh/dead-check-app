# 🪦 死了吗 App - 一键部署指南

## 快速部署方案

### 方案一：Vercel 部署（推荐）

1. **注册 Vercel 账号**
   - 访问 https://vercel.com
   - 使用 GitHub 账号登录

2. **下载项目代码**
   - 将 `/workspace/dead-check-app/client` 目录打包下载

3. **上传部署**
   - 打开 https://vercel.com/new
   - 拖拽 `client` 文件夹到页面
   - 等待部署完成
   - 获得网址如: `https://dead-check.vercel.app`

---

### 方案二：Netlify 部署

1. **访问 Netlify**
   - 打开 https://app.netlify.com/drop

2. **拖拽部署**
   - 将 `client/dist` 文件夹拖拽到页面
   - 立即获得公网地址

---

### 方案三：GitHub Pages 部署

```bash
# 1. 创建 GitHub 仓库
# 2. 上传代码

# 3. 在 GitHub 仓库设置中：
#    Settings → Pages → Source: main branch /dist folder
```

---

## 🔑 重要：配置后端地址

部署后，需要修改后端API地址：

编辑 `client/src/utils/api.ts`:

```typescript
// 将这行：
baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3003/api',

// 改为你的后端地址，例如：
baseURL: 'https://your-backend-url.com/api',
```

**或者**部署后端到公网：
- 使用 Railway、Render、Fly.io 等平台
- 获取后端地址后更新前端配置

---

## 📱 生成 APK（PWABuilder）

前端部署到公网后：

1. 访问 https://www.pwabuilder.com/
2. 输入你的前端网址（如 `https://dead-check.vercel.app`）
3. 点击 **Start**
4. 选择 **Android** 平台
5. 点击 **Generate** 下载 APK
6. 安装到安卓手机即可使用！

---

## 📋 当前项目状态

| 文件 | 路径 | 说明 |
|------|------|------|
| 前端构建 | `/workspace/dead-check-app/client/dist/` | 已构建完成 |
| 后端代码 | `/workspace/dead-check-app/server/` | 可部署到公网 |

---

## ⚡ 最快方法

**如果你只需要演示：**

1. 打开 https://app.netlify.com/drop
2. 将 `/workspace/dead-check-app/client/dist` 文件夹拖进去
3. 立即获得公网地址
4. 用PWABuilder生成APK

**如果需要完整功能：**

需要同时部署前端和后端到公网服务器。
