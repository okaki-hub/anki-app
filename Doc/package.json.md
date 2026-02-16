# 実装内容

## 1. package.json の構成

{
  "name": "linuc-learning-app",
  "version": "0.1.0",
  "description": "LinuC学習アプリ - ターミナルコマンド学習ツール",
  "main": "dist/main/index.js",
  "type": "module"
}

### プロジェクトメタデータ

name: linuc-learning-app（スネークケース）
version: 0.1.0（セマンティックバージョニング）
author: 空欄（ユーザー側で設定）
license: MIT
main: Electronメインプロセスのエントリーポイント

## 2. 依存関係（dependencies）

### コア依存関係

{
  "react": "^18.3.1",
  "react-dom": "^18.3.1",
  "react-router-dom": "^6.27.0",
  "jsonwebtoken": "^9.0.2"
}
React 18（最新安定版）
React Router v6（画面遷移管理）
jsonwebtoken（JWT認証）

## 3. 開発依存関係（devDependencies）

### Electron関連

{
  "electron": "^26.6.10",
  "electron-builder": "^24.13.3"
}

### TypeScript & 型定義

{
  "typescript": "^5.6.3",
  "@types/react": "^18.3.12",
  "@types/react-dom": "^18.3.1",
  "@types/node": "^20.17.6",
  "@types/jsonwebtoken": "^9.0.7"
}

### ビルドツール（Vite）

{
  "vite": "^5.4.11",
  "@vitejs/plugin-react": "^4.3.3",
  "vite-plugin-electron": "^0.28.8",
  "vite-plugin-electron-renderer": "^0.14.6"
}

### Tailwind CSS

{
  "tailwindcss": "^3.4.15",
  "postcss": "^8.4.49",
  "autoprefixer": "^10.4.20"
}

### リント & フォーマット

{
  "eslint": "^8.57.1",
  "@typescript-eslint/eslint-plugin": "^6.21.0",
  "@typescript-eslint/parser": "^6.21.0",
  "eslint-plugin-react": "^7.37.2",
  "eslint-plugin-react-hooks": "^4.6.2",
  "prettier": "^3.3.3"
}

### テスト

{
  "vitest": "^1.6.0",
  "@testing-library/react": "^14.3.1",
  "@testing-library/jest-dom": "^6.6.3",
  "jsdom": "^24.1.3"
}

### その他

{
  "concurrently": "^8.2.2"
}

## 4. npm scripts

### Makefileと連携する形で、以下のスクリプトを定義

{
  "scripts": {
    "dev": "vite",
    "start": "concurrently \"npm run dev\" \"wait-on http://localhost:5173 && electron .\"",
    "build": "tsc && vite build",
    "build:main": "tsc -p tsconfig.main.json",
    "build:renderer": "vite build",
    "dist": "npm run build && electron-builder",
    "dist:win": "npm run build && electron-builder --win",
    "dist:linux": "npm run build && electron-builder --linux",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:coverage": "vitest run --coverage",
    "lint": "eslint . --ext .ts,.tsx,.js,.jsx",
    "lint:fix": "eslint . --ext .ts,.tsx,.js,.jsx --fix",
    "format": "prettier --write \"src/**/*.{ts,tsx,js,jsx,json,css,md}\"",
    "format:check": "prettier --check \"src/**/*.{ts,tsx,js,jsx,json,css,md}\"",
    "typecheck": "tsc --noEmit"
  }
}

### スクリプトの役割

dev: Vite開発サーバー起動（HMR有効）
start: 開発サーバー + Electron同時起動
build: TypeScript + Viteでビルド
dist*: Electron Builderでパッケージング
test*: Vitestでテスト実行
lint*: ESLintでコードチェック
format*: Prettierでフォーマット
typecheck: TypeScript型チェック

## 5. Electron Builder設定

{
  "build": {
    "appId": "com.linuc.learning.app",
    "productName": "LinuC学習アプリ",
    "directories": {
      "output": "release",
      "buildResources": "resources"
    },
    "files": [
      "dist/**/*",
      "package.json"
    ],
    "win": {
      "target": ["nsis"],
      "icon": "resources/icon.ico"
    },
    "linux": {
      "target": ["AppImage", "deb"],
      "icon": "resources/icon.png",
      "category": "Education"
    }
  }
}

## 作成するファイル

### 必須ファイル

package.json - プロジェクト定義ファイル（本体）

### 推奨される追加ファイル（別タスクとして）

.npmrc - npm設定
tsconfig.json - TypeScript設定（メイン）
tsconfig.main.json - Mainプロセス用
tsconfig.renderer.json - Rendererプロセス用
vite.config.ts - Vite設定
tailwind.config.js - Tailwind CSS設定
postcss.config.js - PostCSS設定
.eslintrc.json - ESLint設定
.prettierrc - Prettier設定
vitest.config.ts - Vitest設定

### バージョン選定の根拠

Electron 26.x: architecture.mdで指定、Node.js 18系互換
React 18.3: 最新安定版、Concurrent機能利用可能
TypeScript 5.6: 最新安定版、パフォーマンス改善
Vite 5.4: 高速ビルド、HMR、ESMネイティブサポート
Tailwind CSS 3.4: 最新安定版、JITモード標準
検証方法
package.json作成後、以下の手順で動作確認：

### 依存関係のインストール

`make install`または `npm install`

### 環境チェック

`make check-env`

### ディレクトリ構造の初期化

`make init-dirs`

### スクリプト動作確認

```cmd
npm run typecheck  # 型チェック
npm run lint       # リント
npm run format     # フォーマット
```

### 作成内容

- ✅ プロジェクト設定

  package.json - Node.jsプロジェクト定義ファイル  
  Electron 26.x + React 18 + TypeScript 5.x + Vite構成  
  完全な依存関係定義（22パッケージ）  

- ✅ npm scripts定義

  開発: npm run dev, npm start  
  ビルド: npm run build, npm run dist  
  テスト: npm test, npm run test:watch  
  品質チェック: npm run lint, npm run format, npm run typecheck  

- ✅ Electron Builder設定

  Windows（NSIS）、Linux（AppImage, deb）対応
  リリース用パッケージング準備完了
