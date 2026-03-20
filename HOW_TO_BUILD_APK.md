# 死了吗 App - 快速生成APK

## 方法一：PWABuilder 在线打包（推荐，最简单）

### 步骤1：部署前端到公网

你可以使用以下任一平台免费部署：

```bash
# 使用 Vercel 部署
cd /workspace/dead-check-app/client
npx vercel

# 或使用 Netlify 部署
npx netlify deploy --prod --dir=dist
```

### 步骤2：使用 PWABuilder 打包

1. 访问 https://www.pwabuilder.com/
2. 输入你部署的网址（如 https://dead-check.vercel.app）
3. 点击 "Start" 分析
4. 选择 "Android" 平台
5. 点击 "Generate" 下载 APK

---

## 方法二：本地构建 APK

### 前提条件

确保你的电脑已安装：
- Node.js 18+
- Java JDK 17
- Android Studio（包含 Android SDK）

### 构建命令

```bash
# 1. 进入项目目录
cd /workspace/dead-check-app

# 2. 构建前端
cd client
pnpm install
pnpm run build

# 3. 初始化 Capacitor
cd ../capacitor
pnpm install
npx cap add android
npx cap sync

# 4. 打开 Android Studio
npx cap open android

# 5. 在 Android Studio 中构建
# Build → Build Bundle(s) / APK(s) → Build APK(s)
# APK 位置: android/app/build/outputs/apk/debug/app-debug.apk
```

---

## 方法三：导出项目到本地构建

### 步骤1：下载项目代码

将 `/workspace/dead-check-app` 整个目录下载到本地。

### 步骤2：本地构建

```bash
# 安装依赖
cd dead-check-app
pnpm install
cd client && pnpm install && cd ..
cd server && pnpm install && cd ..
cd capacitor && pnpm install && cd ..

# 构建前端
cd client && pnpm run build && cd ..

# 同步并构建 APK
cd capacitor
npx cap sync
npx cap open android
```

---

## 当前服务状态

| 服务 | 地址 | 状态 |
|------|------|------|
| 前端 | http://localhost:5173 | ✅ 运行中 |
| 后端 | http://localhost:3003 | ✅ 运行中 |

---

## 注意事项

⚠️ **服务器地址配置**

如果后端不在本地，需要修改 `client/.env`:

```env
VITE_API_URL=http://你的服务器IP:3003/api
```

然后重新构建前端：

```bash
cd client && pnpm run build
```

---

## 需要帮助？

如果遇到问题，请提供以下信息：
1. 错误日志截图
2. 你的操作系统版本
3. Java 版本 (`java -version`)
4. Node.js 版本 (`node -v`)
