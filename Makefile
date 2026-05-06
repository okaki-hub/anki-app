# Makefile for LinuC Learning App (Electron + React + TypeScript)

.PHONY: help install dev build test lint format clean setup start dist package reset-counts-linuc1 reset-counts-linuc2 reset-counts

# Default target
.DEFAULT_GOAL := help

# Variables
NPM := npm
NODE := node
ELECTRON := npx electron
USERDATA_DIR := $(APPDATA)/linuc-learning-app/data
LINUC1_QUESTIONS := $(USERDATA_DIR)/linuc1/questions.json
LINUC2_QUESTIONS := $(USERDATA_DIR)/linuc2/questions.json

# Help
help: ## Show available commands
	@echo "LinuC Learning App - Development Makefile"
	@echo ""
	@echo "Available commands:"
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | \
		awk 'BEGIN {FS = ":.*?## "}; {printf "  make %-15s %s\n", $$1, $$2}'

# Initial setup
setup: ## Run initial project setup
	@echo "[setup] Starting project setup..."
	@if [ ! -f package.json ]; then \
		echo "[ERROR] package.json not found. Run npm init first."; \
		exit 1; \
	fi
	$(MAKE) install
	@echo "[setup] Done!"

# Install dependencies
install: ## Install dependencies
	@echo "[install] Installing dependencies..."
	$(NPM) install
	@echo "[install] Done!"

# Clean install
install-clean: ## Remove node_modules and reinstall
	@echo "[install-clean] Removing node_modules and package-lock.json..."
	rm -rf node_modules package-lock.json
	$(MAKE) install

# Dev server
dev: ## Start dev server
	@echo "[dev] Starting dev server..."
	$(NPM) run dev

# Start Electron app
start: ## Start Electron app in dev mode
	@echo "[start] Starting Electron app..."
	$(NPM) start

# Build
build: ## Build for production
	@echo "[build] Building..."
	$(NPM) run build
	@echo "[build] Done!"

# Create distribution package
dist: build ## Create distribution package (Windows, Linux)
	@echo "[dist] Creating distribution package..."
	$(NPM) run dist
	@echo "[dist] Done!"

# Windows package
dist-win: build ## Create Windows package
	@echo "[dist-win] Creating Windows package..."
	$(NPM) run dist:win
	@echo "[dist-win] Done!"

# Linux package
dist-linux: build ## Create Linux package
	@echo "[dist-linux] Creating Linux package..."
	$(NPM) run dist:linux
	@echo "[dist-linux] Done!"

# Run tests
test: ## Run tests
	@echo "[test] Running tests..."
	$(NPM) test

# Watch mode tests
test-watch: ## Run tests in watch mode
	@echo "[test-watch] Running tests in watch mode..."
	$(NPM) run test:watch

# Test coverage
test-coverage: ## Generate test coverage
	@echo "[test-coverage] Generating test coverage..."
	$(NPM) run test:coverage

# Lint
lint: ## Run linter
	@echo "[lint] Running linter..."
	$(NPM) run lint

# Lint fix
lint-fix: ## Auto-fix lint errors
	@echo "[lint-fix] Fixing lint errors..."
	$(NPM) run lint:fix

# Format
format: ## Format code
	@echo "[format] Formatting code..."
	$(NPM) run format

# Format check
format-check: ## Check code formatting
	@echo "[format-check] Checking code formatting..."
	$(NPM) run format:check

# Type check
typecheck: ## Run TypeScript type check
	@echo "[typecheck] Running type check..."
	$(NPM) run typecheck

# Clean build artifacts
clean: ## Remove build artifacts
	@echo "[clean] Cleaning..."
	rm -rf dist
	rm -rf dist-electron
	rm -rf out
	rm -rf build
	rm -rf .vite
	@echo "[clean] Done!"

# Full clean
clean-all: clean ## Remove all generated files (including node_modules)
	@echo "[clean-all] Full cleanup..."
	rm -rf node_modules
	rm -rf package-lock.json
	@echo "[clean-all] Done!"

# Check dev environment
check-env: ## Check development environment
	@echo "[check-env] Checking development environment..."
	@echo ""
	@echo "Node.js version:"
	@$(NODE) --version || echo "  [NG] Node.js is not installed"
	@echo ""
	@echo "npm version:"
	@$(NPM) --version || echo "  [NG] npm is not installed"
	@echo ""
	@echo "package.json:"
	@if [ -f package.json ]; then \
		echo "  [OK] package.json exists"; \
	else \
		echo "  [NG] package.json not found"; \
	fi

# Create resource directories
init-dirs: ## Create required directories
	@echo "[init-dirs] Creating directories..."
	@mkdir -p src/main
	@mkdir -p src/preload
	@mkdir -p src/renderer
	@mkdir -p src/tools
	@mkdir -p resources
	@echo "[init-dirs] Done!"

# Run all checks
check-all: lint typecheck test ## Run lint, typecheck, and tests
	@echo "[check-all] All checks passed!"

# Pre-release check
pre-release: clean-all install check-all build ## Full check and build for release
	@echo "[pre-release] Ready for release!"

# Reset question counts
reset-counts-linuc1: ## Reset fail_count and answer_count to 0 (LinuC1)
	@echo "[reset] Resetting counts for LinuC1..."
	@sed -i -E 's/"fail_count": [0-9]+/"fail_count": 0/g' "$(LINUC1_QUESTIONS)"
	@sed -i -E 's/"answer_count": [0-9]+/"answer_count": 0/g' "$(LINUC1_QUESTIONS)"
	@echo "[reset] Done!"

reset-counts-linuc2: ## Reset fail_count and answer_count to 0 (LinuC2)
	@echo "[reset] Resetting counts for LinuC2..."
	@sed -i -E 's/"fail_count": [0-9]+/"fail_count": 0/g' "$(LINUC2_QUESTIONS)"
	@sed -i -E 's/"answer_count": [0-9]+/"answer_count": 0/g' "$(LINUC2_QUESTIONS)"
	@echo "[reset] Done!"

reset-counts: reset-counts-linuc1 reset-counts-linuc2 ## Reset all counts to 0 (LinuC1 + LinuC2)
