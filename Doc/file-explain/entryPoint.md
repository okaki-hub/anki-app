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

## src/main/index.tsの説明

app.whenReady()
      ↓
createWindow()  ← BrowserWindowを生成
      ↓
開発時: Vite開発サーバー(localhost:5173)を読み込む
本番時: dist/renderer/index.html を読み込む

## src/preload/index.tsの説明

Renderer (window.electronAPI.getAppVersion())
         ↓
preload/index.ts   ← contextBridge が橋渡し
         ↓
main/index.ts      ← ipcMain.handle("app:getVersion")

### contextBridge の役割

contextBridge.exposeInMainWorld は「Rendererに公開する許可リスト」です。

```ts
// NG: Electron APIをそのまま渡してしまう（危険）
contextBridge.exposeInMainWorld("electron", ipcRenderer);

// OK: 呼び出し先だけを限定して公開する（安全）
contextBridge.exposeInMainWorld("electronAPI", {
  getAppVersion: () => ipcRenderer.invoke("app:getVersion"),
});
```

### 機能を追加するときのパターン

今後、学習履歴保存などを実装する際は以下のように拡張します。

```ts
// preload/index.ts に追加
contextBridge.exposeInMainWorld("electronAPI", {
  getAppVersion: () => ipcRenderer.invoke("app:getVersion"),
  history: {
    getAll: ()       => ipcRenderer.invoke("history:getAll"),
    save:   (data)   => ipcRenderer.invoke("history:save", data),
  },
});

// main/index.ts に対応するハンドラーを追加
ipcMain.handle("history:getAll", async () => { /* ... */ });
ipcMain.handle("history:save",   async (_, data) => { /* ... */ });
```
