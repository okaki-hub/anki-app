# エントリーポイントの関連ファイルの解説

## 下記のエントリーポイントを作成

| ファイル               | 役割                                    |
| ---------------------- | --------------------------------------- |
| index.html             | Viteのエントリー（HTMLテンプレート）    |
| src/main/index.ts      | Eletronメインプロセル（ウィンドウ生成） |
| src/preload/index.ts   | IPC橋渡しスクリプト                     |
| src/renderer/main.tsx  | Reactアプリのマウントポイント           |
| src/renderer/App.tsx   | ルートコンポーネント                    |
| src/renderer/index.css | Tailwindディレクティブ                  |

## index.html の解説

Vite起動
↓
index.html を読み込む
↓
`<script src="/src/renderer/main.tsx">` を実行
↓
`<div id="root">` にReactアプリをマウント

### 各パートの説明

Content Security Policy（CSP）
Electronアプリ特有のセキュリティ設定です。外部からの悪意あるスクリプトの読み込みをブロックします。
script-src 'self' → 同一オリジンのJSのみ実行
style-src 'unsafe-inline' → TailwindのインラインCSSを許可

`<div id="root">`
Reactのマウントポイントです。src/renderer/main.tsx がこの要素を取得してReactアプリを描画します。

`<script type="module">`
ViteがESモジュールとして main.tsx を読み込み、開発時はHMR（ホットリロード）が有効になります。
