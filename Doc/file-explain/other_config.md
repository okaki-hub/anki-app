# その他設定ファイルの説明

## tsconfig.json（Renderer用）

| 設定    | 値                          | 理由                              |
| ------- | --------------------------- | --------------------------------- |
| target  | [[ES2020]]                  | Electron 26のChromium対応         |
| jsx     | [[react-jsx]]               | React 18の自動JSXトランスフォーム |
| lib     | ES2020, DOM                 | ブラウザAPI利用可能               |
| strict  | true                        | 厳密な型チェック                  |
| include | `src/renderer`, `src/tools` | UI・共通ロジック                  |

## tsconfig.node.json（Main + Preload用）

| 設定      | 値                        | 理由                   |
| --------- | ------------------------- | ---------------------- |
| types     | node                      | Node.js APIの型定義    |
| lib       | ES2020                    | DOM不要（Node.js環境） |
| composite | true                      | プロジェクト参照で使用 |
| include   | `src/main`, `src/preload` | Electron本体側         |

## tailwind.config.js

モックのカラーテーマをTailwindのカスタムカラーとして登録しています。

```tsx
// 使用例
<div className="bg-app-bg text-text font-sans">
  <aside className="bg-app-sidebar border-app-border">
    <span className="text-accent">LinuC</span>
  </aside>
  <code className="font-mono text-success">ls -la</code>
</div>
```

| Tailwindクラス | モックの対応色   |
| -------------- | ---------------- |
| `bg-app-bg`    | `#0a0e17`        |
| `bg-app-card`  | `#111827`        |
| `text-accent`  | `#22d3ee`        |
| `text-success` | `#34d399`        |
| `text-danger`  | `#f87171`        |
| `font-mono`    | JetBrains Mono等 |
| `font-sans`    | Noto Sans JP等   |

## postcss.config.js

Tailwind CSSとAutoprefixerをパイプラインに登録

| ファイル             | 役割                                                                 |
| -------------------- | -------------------------------------------------------------------- |
| `tailwind.config.js` | Tailwindの対象ファイル指定、テーマカスタマイズ（カラー・フォント等） |
| `postcss.config.js`  | CSSのビルドパイプライン設定（Tailwind + Autoprefixer を通す）        |

## それぞれの役割

**`tailwind.config.js`** - 「どのファイルに対して、どんなスタイルを使うか」を定義

- `src/renderer/` 内の `.tsx` ファイルをスキャン対象に指定
- モックで使っているカラーやフォント（JetBrains Mono等）をテーマに登録

**`postcss.config.js`** - 「CSSをどう変換するか」を定義

- Tailwind CSSのユーティリティクラスを実際のCSSに変換
- Autoprefixerでブラウザ互換性のプレフィックスを自動付与

## 利用の流れ

```txt
src/renderer/index.css   (Tailwindディレクティブを記述)
        ↓
  postcss.config.js      (Tailwind + Autoprefixerで変換)
        ↓
  ブラウザで表示可能なCSS
```

## .eslintrc.json

|設定|内容|
|---|---|
|parser|TypeScript対応（`@typescript-eslint/parser`）|
|extends|ESLint推奨 + TypeScript推奨 + React + React Hooks|
|`react-in-jsx-scope: off`|React 18ではimport不要のため無効化|
|`prop-types: off`|TypeScriptで型定義するため無効化|
|`no-unused-vars`|未使用変数はwarn、`_`プレフィックスは許可|
|ignorePatterns|`dist`, `node_modules`, 設定ファイルを除外|

## .prettierrc

|設定|値|説明|
|---|---|---|
|semi|`true`|セミコロンあり|
|singleQuote|`false`|ダブルクォート（モックに合わせて）|
|tabWidth|`2`|インデント2スペース|
|trailingComma|`"all"`|末尾カンマあり|
|printWidth|`100`|1行の最大文字数|
|endOfLine|`"auto"`|Windows/Linux混在環境に対応|

以下の2ファイルを作成します。

|ファイル|役割|
|---|---|
|`.eslintrc.json`|コード品質チェックのルール定義（構文エラー、未使用変数、React Hooks規約等）|
|`.prettierrc`|コードフォーマットのルール定義（インデント、クォート、セミコロン等）|

## それぞれの役割２

**`.eslintrc.json`** - 「コードの書き方が正しいか」をチェック

- TypeScript + Reactに対応したルールセット
- React Hooksの依存配列チェック
- 未使用変数・未使用importの検出
- `src/` 以下の `.ts`, `.tsx` ファイルが対象

**`.prettierrc`** - 「コードの見た目を統一する」

- インデント幅、セミコロンの有無、クォートの種類等
- ESLintとの競合を避けるためフォーマット系はPrettierに任せる

## 使い分け

```txt
ESLint   → コードの「品質」（バグの元になる書き方を防ぐ）
Prettier → コードの「見た目」（スタイルを統一する）
```

```bash
make lint       # ESLintでチェック
make lint-fix   # ESLintで自動修正
make format     # Prettierでフォーマット
```
