# 追加機能説明書

このドキュメントは、要件定義・サイトマップに定義された基本機能に加えて実装した追加機能を説明する。

---

## 問題作成画面

### 概要

JSON ファイルを手作業で編集せずに、アプリ画面上から問題を投入できる機能。

- ルート: `/questions/create`
- サイドバーの「問題作成」から遷移

### 画面の構成

| 入力項目 | 入力形式 | 説明 |
| --- | --- | --- |
| カテゴリ | プルダウン | `questions.json` に登録されているカテゴリ一覧から選択 |
| 難易度 | プルダウン | 「初級」「中級」「上級」の3択 |
| 問題文 | テキストエリア | 出題する問題の本文 |
| 解答（コマンド） | テキスト入力 | 正解コマンド文字列（モノスペースフォント表示） |
| ヒント | テキスト入力 | 受験者に表示するヒント |

全項目が必須。未入力のまま送信するとエラーメッセージを表示する。

### ID の採番

`id` はユーザーが入力する項目ではなく、保存時に自動採番する。

```text
新しい id = 既存の全問題の max(id) + 1
```

問題が 0 件の場合は `id = 1` から開始する。

### 保存後の動作

- 成功時：フォームをリセット（カテゴリ・難易度は直前の選択を保持）し、成功メッセージを表示する。続けて問題を追加できる。
- 「問題一覧へ」ボタンを押すと `/practice/select`（カテゴリ選択画面）へ遷移する。

---

## データの保存先と保存の仕組み

### 保存先ファイル

```text
Windows: C:\Users\<name>\AppData\Roaming\<appName>\data\questions.json
Linux:   ~/.config/<appName>/data/questions.json
```

`userData` 配下に保存されるため、アプリをアンインストールしない限りデータは保持される。

### 初回起動時の初期化

アプリ起動時に `userData/data/questions.json` が存在しない場合、アプリにバンドルされた `resources/data/questions.json` を自動コピーする（既に存在する場合はスキップ）。

```text
初回起動
  → userData/data/questions.json が存在しない
    → resources/data/questions.json をコピー
2回目以降
  → userData/data/questions.json が存在する
    → そのまま読み込む（追加済み問題は消えない）
```

### 保存の流れ（IPC通信）

```text
① フォームで「問題を追加」を押す
        ↓
② useQuestions.addQuestion() を実行
   - max(id) + 1 で ID を自動採番
   - カテゴリの count を +1 更新
   - { categories, questions } を組み立てる
        ↓
③ window.electronAPI.saveQuestions(data) を呼び出す
        ↓  (contextBridge 経由)
④ ipcRenderer.invoke("data:saveQuestions", data)
        ↓  (IPC 通信)
⑤ ipcMain.handle("data:saveQuestions") が受け取る
        ↓
⑥ fs.writeFile(userData/data/questions.json, JSON文字列)
        ↓
⑦ React の state (questions / categories) を同時更新
   → 画面の表示も即時反映
```

### 各レイヤーの変更点

| ファイル | 変更内容 |
| --- | --- |
| `src/main/index.ts` | `data:getQuestions` を `userData` 経由に変更（書き込み可能化）。`data:saveQuestions` ハンドラーを追加 |
| `src/preload/index.ts` | `saveQuestions` を contextBridge API に追加 |
| `src/renderer/env.d.ts` | `saveQuestions` の型宣言を追加 |
| `src/renderer/hooks/useQuestions.ts` | `addQuestion` 関数を追加（ID採番・count更新・IPC呼び出し・state更新） |
| `src/renderer/pages/QuestionCreatePage.tsx` | 問題作成フォーム画面（新規作成） |
| `src/renderer/App.tsx` | `/questions/create` ルートを追加 |
| `src/renderer/components/Sidebar.tsx` | 「問題作成」ナビ項目を追加 |
| `src/renderer/layouts/AppLayout.tsx` | `/questions/create` のページタイトルを追加 |

---

## questions.json の構造

`userData/data/questions.json` のフォーマットは以下の通り。

```json
{
  "categories": [
    {
      "id": 1,
      "name": "ファイル操作",
      "icon": "📁",
      "count": 25,
      "color": "#22d3ee"
    }
  ],
  "questions": [
    {
      "id": 1,
      "category": "ファイル操作",
      "question": "カレントディレクトリのファイルを詳細表示するコマンドは？",
      "answer": "ls -la",
      "hint": "ls コマンドにオプションを付けます",
      "difficulty": "初級"
    }
  ]
}
```

問題を追加すると `questions` 配列に要素が追記され、対応するカテゴリの `count` が +1 される。
