#!/bin/bash

# 死了吗 App APK 构建脚本
# 使用方法: ./build-apk.sh [debug|release]

set -e

cd "$(dirname "$0")"

echo "🪦 死了吗 App - APK 构建脚本"
echo "=============================="

# 检查参数
BUILD_TYPE=${1:-debug}

if [[ "$BUILD_TYPE" != "debug" && "$BUILD_TYPE" != "release" ]]; then
    echo "❌ 无效的构建类型: $BUILD_TYPE"
    echo "用法: $0 [debug|release]"
    exit 1
fi

echo ""
echo "📱 开始构建 $BUILD_TYPE 版本..."

# 1. 构建前端
echo ""
echo "📦 步骤 1/4: 构建前端..."
cd ../client
pnpm run build

# 2. 同步到 Capacitor
echo ""
echo "📦 步骤 2/4: 同步到 Capacitor..."
cd ../capacitor
npx cap sync

# 3. 构建 APK
echo ""
echo "📦 步骤 3/4: 构建 Android APK..."
cd android

if [[ "$BUILD_TYPE" == "debug" ]]; then
    ./gradlew assembleDebug
    APK_PATH="app/build/outputs/apk/debug/app-debug.apk"
else
    ./gradlew assembleRelease
    APK_PATH="app/build/outputs/apk/release/app-release.apk"
fi

# 4. 输出结果
echo ""
echo "📦 步骤 4/4: 完成!"
echo ""

if [[ -f "$APK_PATH" ]]; then
    APK_SIZE=$(du -h "$APK_PATH" | cut -f1)
    echo "✅ APK 构建成功!"
    echo ""
    echo "📁 APK 位置: $(pwd)/$APK_PATH"
    echo "📊 APK 大小: $APK_SIZE"
    echo ""
    echo "💡 提示: 将此 APK 文件传输到安卓手机即可安装"
else
    echo "❌ APK 构建失败，请检查日志"
    exit 1
fi
