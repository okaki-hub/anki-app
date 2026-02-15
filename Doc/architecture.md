# アーキテクチャ設計書

## システム構成

```
[Renderer (UI)] <---> [Preload (安全橋渡し)] <---> [Main (OS操作/DB)]
           \
           JSON/DB
```

## 技術スタック

### フロントエンド

* React 18, Tailwind CSS
* TypeScript 5.x

### バックエンド（Electronメインプロセス）

* Node.js, Electron 26.x
* JSONファイル初期保存、将来的にSQLite/PostgreSQL

### データベース

* JSONファイル（初期）
* 将来的に PostgreSQL / SQLite

### インフラ

* Electronアプリケーション
* ビルド: Electron Builder / Vite

## ディレクトリ構成

```
project/
├── package.json         # プロジェクト定義、依存関係
├── node_modules         # npmライブラリ
├── resources/           # 静的リソース（画像、問題データ）
└── src/
    ├── main/            # メインプロセス (OS操作、DB操作、ウィンドウ管理)
    ├── preload/         # Preloadスクリプト (RendererとMainの安全な橋渡し)
    ├── renderer/        # UI・画面表示 (React, Tailwind)
    └── tools/           # ビジネスロジック・共通ユーティリティ
```

### 各フォルダの役割

* `main`: Electron起動処理、ウィンドウ生成、OS・DB操作、IPC受信
* `preload`: mainとrenderer間の安全なAPI橋渡し
* `renderer`: ユーザーインターフェース、画面描画、入力処理
* `tools`: コマンド判定・スコア計算・学習履歴管理などの共通ロジック
* `resources`: JSON問題データや画像などの静的リソース

## セキュリティ

* 認証: JWT（必要に応じて）
* 通信: Electron内部通信はIPC / preload経由
* データ保護: JSON/DBアクセスはmainプロセスのみ、rendererから直接アクセス不可

---
