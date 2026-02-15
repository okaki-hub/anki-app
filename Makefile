# Makefile for LinuC学習アプリ (Electron + React + TypeScript)

.PHONY: help install dev build test lint format clean seutp start dist package

# デフォルトターゲット
.DEFAULT_GOAL := help

# 変数定義
NPM := npm
NODE := node
ELECTRON := npx electron

# ヘルプメッセージ
help: ## ヘルプメッセージを表示
	@echo "LinuC学習アプリ - 開発用Makefile"
	@echo ""
	@echo "使用可能なコマンド:"
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | \
		awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36mmake %-15s\033[0m %s\n", $$1, $$2}'

# 初期セットアップ
setup: ## プロジェクトの初期セットアップを実行
	@echo "📦 プロジェクトのセットアップを開始..."
	@if [ ! -f package.json ]; then \
		echo "package.jsonが見つかりません。npm init を実行してください。"; \
		exit 1; \
	fi
	$(MAKE) install
	@echo "✅ セットアップ完了！"

# 依存関係のインストール
install: ## 依存関係をインストール
	@echo "📥 依存関係をインストール中..."
	$(NPM) install
	@echo "✅ インストール完了！"

# クリーンインストール
install-clean: ## node_modulesを削除してクリーンインストール
	@echo "🧹 node_modulesとpackage-lock.jsonを削除中..."
	rm -rf node_modules package-lock.json
	$(MAKE) install

# 開発サーバー起動
dev: ## 開発モードでアプリを起動
	@echo "🚀 開発サーバーを起動中..."
	$(NPM) run dev

# 開発モードでElectronを起動
start: ## Electronアプリを開発モードで起動
	@echo "⚡ Electronアプリを起動中..."
	$(NPM) start

# ビルド
build: ## プロダクション用にビルド
	@echo "🔨 ビルドを開始..."
	$(NPM) run build
	@echo "✅ ビルド完了！"

# 配布用パッケージ作成
dist: build ## 配布用パッケージを作成（Windows, Linux）
	@echo "📦 配布用パッケージを作成中..."
	$(NPM) run dist
	@echo "✅ パッケージ作成完了！"

# Windows用パッケージ
dist-win: build ## Windows用パッケージを作成
	@echo "🪟 Windows用パッケージを作成中..."
	$(NPM) run dist:win
	@echo "✅ Windows用パッケージ作成完了！"

# Linux用パッケージ
dist-linux: build ## Linux用パッケージを作成
	@echo "🐧 Linux用パッケージを作成中..."
	$(NPM) run dist:linux
	@echo "✅ Linux用パッケージ作成完了！"

# テスト実行
test: ## テストを実行
	@echo "🧪 テストを実行中..."
	$(NPM) test

# テスト（ウォッチモード）
test-watch: ## テストをウォッチモードで実行
	@echo "👀 テストをウォッチモードで実行中..."
	$(NPM) run test:watch

# テストカバレッジ
test-coverage: ## テストカバレッジを生成
	@echo "📊 テストカバレッジを生成中..."
	$(NPM) run test:coverage

# リント実行
lint: ## コードのリントを実行
	@echo "🔍 リントを実行中..."
	$(NPM) run lint

# リント自動修正
lint-fix: ## リントエラーを自動修正
	@echo "🔧 リントエラーを自動修正中..."
	$(NPM) run lint:fix

# フォーマット
format: ## コードをフォーマット
	@echo "✨ コードをフォーマット中..."
	$(NPM) run format

# フォーマットチェック
format-check: ## フォーマットをチェック
	@echo "🔍 フォーマットをチェック中..."
	$(NPM) run format:check

# 型チェック
typecheck: ## TypeScriptの型チェックを実行
	@echo "📝 型チェックを実行中..."
	$(NPM) run typecheck

# クリーンアップ
clean: ## ビルド成果物を削除
	@echo "🧹 クリーンアップ中..."
	rm -rf dist
	rm -rf out
	rm -rf build
	rm -rf .vite
	@echo "✅ クリーンアップ完了！"

# 完全クリーンアップ
clean-all: clean ## すべての生成ファイルを削除（node_modules含む）
	@echo "🧹 完全クリーンアップ中..."
	rm -rf node_modules
	rm -rf package-lock.json
	@echo "✅ 完全クリーンアップ完了！"

# 開発環境チェック
check-env: ## 開発環境をチェック
	@echo "🔍 開発環境をチェック中..."
	@echo "Node.js バージョン:"
	@$(NODE) --version || echo "❌ Node.jsがインストールされていません"
	@echo ""
	@echo "npm バージョン:"
	@$(NPM) --version || echo "❌ npmがインストールされていません"
	@echo ""
	@echo "package.json:"
	@if [ -f package.json ]; then \
		echo "✅ package.jsonが存在します"; \
	else \
		echo "❌ package.jsonが見つかりません"; \
	fi

# リソースディレクトリ作成
init-dirs: ## 必要なディレクトリを作成
	@echo "📁 ディレクトリを作成中..."
	@mkdir -p src/main
	@mkdir -p src/preload
	@mkdir -p src/renderer
	@mkdir -p src/tools
	@mkdir -p resources
	@echo "✅ ディレクトリ作成完了！"

# すべてのチェックを実行
check-all: lint typecheck test ## リント、型チェック、テストをすべて実行
	@echo "✅ すべてのチェックが完了しました！"

# リリース前チェック
pre-release: clean-all install check-all build ## リリース前のフルチェックとビルド
	@echo "🎉 リリース準備完了！"
