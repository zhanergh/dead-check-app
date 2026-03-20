# 死了吗 App - APK 打包指南

## 一、打包前准备

### 1. 环境要求
- Node.js 18+
- Java JDK 17+
- Android Studio (最新版)
- Android SDK (API 33+)

### 2. 安装依赖
```bash
cd /workspace/dead-check-app/capacitor
pnpm install
```

## 二、构建步骤

### 1. 构建前端
```bash
cd /workspace/dead-check-app/client
pnpm run build
```

### 2. 添加 Android 平台
```bash
cd /workspace/dead-check-app/capacitor
npx cap add android
```

### 3. 同步项目
```bash
npx cap sync
```

### 4. 打开 Android Studio
```bash
npx cap open android
```

## 三、生成 APK

### 方式一：Android Studio (推荐)
1. 打开项目后，等待 Gradle 同步完成
2. 菜单: Build → Build Bundle(s) / APK(s) → Build APK(s)
3. APK 输出位置: `android/app/build/outputs/apk/debug/app-debug.apk`

### 方式二：命令行
```bash
cd android
./gradlew assembleDebug
```

## 四、生成签名 APK (发布版)

### 1. 创建签名密钥
```bash
keytool -genkey -v -keystore deadcheck.keystore -alias deadcheck -keyalg RSA -keysize 2048 -validity 10000
```

### 2. 创建签名配置文件
在 `android/` 目录创建 `key.properties`:
```properties
storePassword=你的密钥库密码
keyPassword=你的密钥密码
keyAlias=deadcheck
storeFile=../deadcheck.keystore
```

### 3. 修改 `android/app/build.gradle`
在 `android {}` 块中添加:
```gradle
def keystorePropertiesFile = rootProject.file("key.properties")
def keystoreProperties = new Properties()
if (keystorePropertiesFile.exists()) {
    keystoreProperties.load(new FileInputStream(keystorePropertiesFile))
}

android {
    ...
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
}
```

### 4. 构建签名 APK
```bash
cd android
./gradlew assembleRelease
```
输出位置: `android/app/build/outputs/apk/release/app-release.apk`

## 五、一键打包脚本

项目根目录运行:
```bash
# 开发版 APK
pnpm run build:android:debug

# 发布版 APK
pnpm run build:android:release
```

## 六、应用图标设置

### 图标要求
- 吹图: 512x512px (Google Play)
- 小图标: 
  - mipmap-mdpi: 48x48px
  - mipmap-hdpi: 72x72px
  - mipmap-xhdpi: 96x96px
  - mipmap-xxhdpi: 144x144px
  - mipmap-xxxhdpi: 192x192px

### 替换图标
将图标文件放入:
```
android/app/src/main/res/
├── mipmap-mdpi/ic_launcher.png
├── mipmap-hdpi/ic_launcher.png
├── mipmap-xhdpi/ic_launcher.png
├── mipmap-xxhdpi/ic_launcher.png
└── mipmap-xxxhdpi/ic_launcher.png
```

## 七、常见问题

### Q: Gradle 同步失败？
A: 检查网络，或配置国内镜像源。

### Q: 构建报错？
A: 确保 Java 版本为 JDK 17，Android SDK 已安装。

### Q: 安装到手机失败？
A: 手机开启"USB调试"和"允许安装未知来源应用"。

## 八、应用信息

- **包名**: com.deadcheck.app
- **应用名**: 死了吗
- **版本**: 1.0.0
- **最低 SDK**: 22 (Android 5.1)
- **目标 SDK**: 34 (Android 14)
