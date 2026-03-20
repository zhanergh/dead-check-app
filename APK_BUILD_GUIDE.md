# 死了吗 App - APK 打包完整指南

## 📱 项目概述

**死了吗** 是一个每日签到App，证明你还活着。

- **包名**: `com.deadcheck.app`
- **应用名**: 死了吗
- **版本**: 1.0.0
- **最低SDK**: 22 (Android 5.1)
- **目标SDK**: 34 (Android 14)

---

## 🚀 快速开始

### 环境要求

| 工具 | 版本要求 |
|------|---------|
| Node.js | 18+ |
| Java JDK | 17+ |
| Android Studio | 最新版 |
| Android SDK | API 34 |

### 一键构建命令

```bash
# 进入项目目录
cd /workspace/dead-check-app

# 安装依赖
pnpm install
cd client && pnpm install && cd ..
cd server && pnpm install && cd ..
cd capacitor && pnpm install && cd ..

# 构建前端
cd client && pnpm run build && cd ..

# 添加Android平台（首次）
cd capacitor
npx cap add android

# 同步项目
npx cap sync

# 打开Android Studio（推荐）
npx cap open android

# 或命令行构建
cd android
./gradlew assembleDebug
```

---

## 📁 项目结构

```
dead-check-app/
├── client/              # React前端
│   ├── src/
│   │   ├── pages/      # 页面组件
│   │   ├── contexts/   # React Context
│   │   └── utils/      # 工具函数
│   └── dist/           # 构建输出
├── server/             # Express后端
│   └── src/
│       ├── routes/     # API路由
│       └── index.ts    # 入口
└── capacitor/          # Capacitor配置
    ├── android/        # Android原生项目
    └── capacitor.config.json
```

---

## 🔧 详细步骤

### 第一步：安装环境

#### 1. 安装 Node.js
```bash
# 使用 nvm 安装
nvm install 20
nvm use 20
```

#### 2. 安装 Java JDK 17
```bash
# Ubuntu/Debian
sudo apt install openjdk-17-jdk

# macOS
brew install openjdk@17

# Windows
# 下载并安装: https://adoptium.net/
```

#### 3. 安装 Android Studio
1. 下载: https://developer.android.com/studio
2. 安装后打开，进入 SDK Manager
3. 安装 SDK Platform 34
4. 安装 Android SDK Build-Tools
5. 设置环境变量：
```bash
export ANDROID_HOME=$HOME/Android/Sdk
export PATH=$PATH:$ANDROID_HOME/emulator
export PATH=$PATH:$ANDROID_HOME/platform-tools
```

### 第二步：构建前端

```bash
cd /workspace/dead-check-app/client
pnpm install
pnpm run build
```

构建成功后，会在 `dist/` 目录生成静态文件。

### 第三步：初始化 Capacitor

```bash
cd /workspace/dead-check-app/capacitor
pnpm install

# 添加Android平台
npx cap add android

# 同步前端资源
npx cap sync
```

### 第四步：构建 APK

#### 方式一：使用 Android Studio（推荐）

```bash
npx cap open android
```

1. 等待 Gradle 同步完成
2. 菜单: Build → Build Bundle(s) / APK(s) → Build APK(s)
3. APK 位置: `android/app/build/outputs/apk/debug/app-debug.apk`

#### 方式二：命令行构建

```bash
cd android

# Debug版本
./gradlew assembleDebug

# Release版本（需要签名）
./gradlew assembleRelease
```

---

## 🔐 签名发布版 APK

### 1. 创建签名密钥

```bash
keytool -genkey -v \
  -keystore deadcheck.keystore \
  -alias deadcheck \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000
```

按提示输入信息，记住密码。

### 2. 配置签名

在 `android/` 目录创建 `key.properties`:

```properties
storePassword=你的密钥库密码
keyPassword=你的密钥密码
keyAlias=deadcheck
storeFile=../deadcheck.keystore
```

### 3. 修改 build.gradle

编辑 `android/app/build.gradle`，在 `android {}` 块前添加：

```gradle
def keystorePropertiesFile = rootProject.file("key.properties")
def keystoreProperties = new Properties()
if (keystorePropertiesFile.exists()) {
    keystoreProperties.load(new FileInputStream(keystorePropertiesFile))
}
```

在 `android {}` 块中添加：

```gradle
signingConfigs {
    release {
        keyAlias keystoreProperties['keyAlias']
        keyPassword keystoreProperties['keyPassword']
        storeFile keystoreProperties['storeFile'] ? file(keystoreProperties['storeFile']) : null
        storePassword keystoreProperties['storePassword']
    }
}
buildTypes {
    release {
        signingConfig signingConfigs.release
        minifyEnabled false
        proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
    }
}
```

### 4. 构建签名 APK

```bash
cd android
./gradlew assembleRelease
```

输出位置: `app/build/outputs/apk/release/app-release.apk`

---

## 🎨 自定义应用图标

### 方法一：使用 Image Asset Studio

1. 打开 Android Studio
2. 右键 `app/src/main/res` → New → Image Asset
3. 选择图片，自动生成各尺寸图标

### 方法二：手动替换

将图标放入对应目录：

| 目录 | 尺寸 |
|------|------|
| mipmap-mdpi | 48x48px |
| mipmap-hdpi | 72x72px |
| mipmap-xhdpi | 96x96px |
| mipmap-xxhdpi | 144x144px |
| mipmap-xxxhdpi | 192x192px |

图标文件命名: `ic_launcher.png`

---

## 🌐 配置服务器地址

App 需要连接后端服务器，修改 `client/.env`:

```env
VITE_API_URL=http://你的服务器IP:3003/api
```

或者部署到公网：

```env
VITE_API_URL=https://your-domain.com/api
```

修改后重新构建：

```bash
cd client && pnpm run build
cd ../capacitor && npx cap sync
```

---

## 📲 安装到手机

### 方法一：ADB 安装

```bash
adb install app-debug.apk
```

### 方法二：直接传输

1. 将 APK 文件传输到手机
2. 手机设置 → 安全 → 允许安装未知来源应用
3. 点击 APK 文件安装

### 方法三：扫码安装

使用蒲公英等平台上传APK，生成二维码供扫描下载。

---

## 🐛 常见问题

### Q: Gradle 下载太慢？
A: 修改 `gradle-wrapper.properties`，使用国内镜像：
```properties
distributionUrl=https\://mirrors.cloud.tencent.com/gradle/gradle-8.5-bin.zip
```

### Q: 依赖下载失败？
A: 在 `build.gradle` 中添加阿里云镜像：
```gradle
repositories {
    maven { url 'https://maven.aliyun.com/repository/public' }
    maven { url 'https://maven.aliyun.com/repository/google' }
    google()
    mavenCentral()
}
```

### Q: 安装提示解析包错误？
A: 确保手机系统版本 >= 5.1，且允许安装未知来源应用。

### Q: App 打开是空白页？
A: 检查 `capacitor.config.json` 中的 `server.url` 配置，或确保后端服务正在运行。

---

## 📄 项目文件

| 文件 | 说明 |
|------|------|
| `capacitor.config.json` | Capacitor 主配置 |
| `android/app/build.gradle` | Android 构建配置 |
| `android/variables.gradle` | SDK 版本配置 |
| `android/key.properties` | 签名配置（需创建） |

---

## 🚀 快速命令汇总

```bash
# 开发模式（前后端同时启动）
cd /workspace/dead-check-app
pnpm run dev

# 构建前端
cd client && pnpm run build

# 同步到 Capacitor
cd ../capacitor && npx cap sync

# 打开 Android Studio
npx cap open android

# 构建 Debug APK
cd android && ./gradlew assembleDebug

# 构建 Release APK
cd android && ./gradlew assembleRelease
```

---

**🎉 完成！现在你可以在安卓手机上安装使用"死了吗"App了！**
