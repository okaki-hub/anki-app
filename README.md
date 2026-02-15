# README.md

# LinuC学習アプリ

## 概要

LinuC学習アプリは、Linuxコマンドの学習を効率化するデスクトップアプリケーションです。
ターミナルコマンド問題を出題し、ユーザー入力を判定、履歴を記録して学習進捗を管理できます。

**対象ユーザー:** Linux学習者（初学者～中級者）

---

## 主要機能

* コマンド問題出題
* コマンド正誤判定
* 学習履歴の保存（JSON/将来的にDB）
* ユーザープロフィール編集
* 学習タスク作成・進捗管理

---

## フォルダ構成

```
project/
├── package.json         # プロジェクト定義、依存関係
├── node_modules         # npmライブラリ
├── resources/           # 静的リソース（画像、JSON問題データ）
└── src/
    ├── main/            # メインプロセス (OS操作・DB操作・ウィンドウ管理)
    ├── preload/         # Preloadスクリプト (RendererとMainの橋渡し)
    ├── renderer/        # UI・画面描画 (React, Tailwind)
    └── tools/           # 共通ロジック（コマンド判定、履歴管理）
```

---

## 技術スタック

* **フロントエンド:** React 18, Tailwind CSS, TypeScript 5.x
* **バックエンド:** Electron 26.x, Node.js
* **データ保存:** JSONファイル（初期）、将来的にSQLite/PostgreSQL
* **ビルド:** Electron Builder, Vite

---

## 開発環境構築

### 必須条件

* Node.js 20.x以上
* npm 10.x以上
* Git

### 手順

```bash
# リポジトリをクローン
git clone <リポジトリURL>
cd project

# 依存ライブラリをインストール
npm install

# 開発サーバー起動
npm run dev
```

---

## ビルド方法

```bash
# Windows用ビルド
npm run build:win

# macOS用ビルド
npm run build:mac

# Linux用ビルド
npm run build:linux
```

※ ビルドスクリプトは `package.json` に設定済み

---

## セキュリティ

* rendererは直接OS/DBアクセス不可
* mainプロセスを通じてのみ安全に操作
* 必要に応じてJWTでユーザー認証

---

## 貢献方法

1. Forkリポジトリ
2. 新しいブランチ作成 (`feature/xxxx`)
3. コード変更
4. プルリクエスト作成

---

## ライセンス

MIT License

