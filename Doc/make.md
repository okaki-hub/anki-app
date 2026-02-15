# 主な機能

📦 セットアップ・インストール
make help - 利用可能なコマンド一覧を表示
make setup - プロジェクトの初期セットアップ
make install - 依存関係をインストール
make init-dirs - 必要なディレクトリ構造を作成
🚀 開発
make dev - 開発サーバー起動
make start - Electronアプリを開発モードで起動
🔨 ビルド・パッケージング
make build - プロダクション用ビルド
make dist - 配布用パッケージ作成（Windows & Linux）
make dist-win - Windows用パッケージ
make dist-linux - Linux用パッケージ
🧪 テスト・品質チェック
make test - テスト実行
make lint - リント実行
make format - コードフォーマット
make typecheck - TypeScript型チェック
make check-all - すべてのチェックを実行
🧹 クリーンアップ
make clean - ビルド成果物を削除
make clean-all - すべて削除（node_modules含む）
使い方

## コマンド一覧を確認

make help

## 開発環境チェック

make check-env

## 必要なディレクトリ構造を作成

make init-dirs
