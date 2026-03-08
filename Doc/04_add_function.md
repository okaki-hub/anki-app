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

`fail_count` フィールドは問題ごとの累計不正解回数を記録する（初期値 `0`）。

---

## 問題管理画面（一覧・編集・削除）

### 問題管理の概要

作成済み問題を一覧表示し、編集・削除ができる機能。

| ルート | 機能 |
| --- | --- |
| `/questions` | 問題一覧（カテゴリフィルター付き） |
| `/questions/:id/edit` | 問題編集フォーム |

サイドバーの「問題管理」から `/questions` へ遷移する。`/questions/create`・`/questions/:id/edit` も同じサイドバー項目がアクティブになる（`startsWith` による判定）。

### 問題一覧（QuestionListPage）

- カテゴリ別フィルターボタンを表示（「すべて」＋各カテゴリ）
- 表カラム: ID・カテゴリ・難易度・問題文（truncate）・操作
- 削除はインライン確認UI（「削除しますか？」→ 削除 or 戻る）で誤操作を防止

### 問題編集（QuestionEditPage）

- 問題作成画面と同じフォーム構成。URL パラメーター `:id` で対象を特定し、初期値を設定する
- 保存後は `/questions` へリダイレクト

### useQuestions フックの変更点

| 関数 | 説明 |
| --- | --- |
| `updateQuestion(q)` | 問題を上書き保存。カテゴリが変わった場合は旧カテゴリの `count` を −1、新カテゴリを +1 する |
| `deleteQuestion(id)` | 問題を削除。対応カテゴリの `count` を −1 する |

---

## 失敗回数カウント（fail_count）

### fail_count の概要

練習中に不正解を入力した問題の累計回数をカウントし、`questions.json` に永続化する機能。

### 動作

- `PracticePage` で回答を判定後、不正解の場合に `useQuestions.incrementFailCount(id)` を呼び出す
- `fail_count` をインクリメントした `questions` を `saveQuestions` でファイルに書き込む
- 正解の場合は `fail_count` を変更しない

### ホーム画面での利用

ホーム画面の「残り問題」統計で `fail_count > 0` の問題数を表示する（一度でも失敗した問題 = まだ習得中の問題）。

---

## ホーム画面の統計（実データ連動）

### ホーム画面統計の概要

ホーム画面の統計カードおよびカテゴリ別進捗を、ハードコードのダミーデータから `history.json` / `questions.json` の実データに切り替えた。

### 各統計の計算方法

| 統計 | 計算式 | データソース |
| --- | --- | --- |
| 総回答数 | `Σ history[i].total` | `history.json` |
| 正答率 | `Σ history[i].correct / Σ history[i].total × 100` | `history.json` |
| 連続日数 | 直近の学習日付を降順ソートし、連続する日数をカウント | `history.json` |
| 残り問題 | `questions.filter(q => q.fail_count > 0).length` | `questions.json` |

### カテゴリ別進捗

`history.json` に存在するカテゴリ別に正答率を算出してプログレスバーに表示する。

```text
カテゴリ正答率 = Σ(そのカテゴリの correct) / Σ(そのカテゴリの total) × 100
```

### 連続日数の計算ロジック

```text
1. history の日付を一意化して降順ソート
2. 先頭日付（最も新しい日）から1つ前の日付との差を確認
3. 差が1日ならストリーク +1 を続ける
4. 差が1日でない時点でカウントを停止
```

---

## 学習履歴の自動保存

### 学習履歴保存の概要

練習セッション完了時に、結果を `history.json` へ自動保存する機能。

### 保存タイミング

`ResultPage` が PracticePage からの回答データ（`location.state.results`）を受け取った場合に限り、コンポーネントマウント時に1回だけ保存する。直接 URL アクセスの場合は保存しない。

### 保存データの生成

1. 回答結果（`{ questionId, correct }` の配列）をカテゴリ別に集計
2. カテゴリごとに `HistoryEntry` を生成して新規エントリとする

```text
HistoryEntry = {
  id:       既存の max(id) + 連番
  date:     実行日（YYYY-MM-DD）
  category: 問題のカテゴリ名
  correct:  そのカテゴリの正解数
  total:    そのカテゴリの回答数
  score:    correct / total × 100（整数）
}
```

1. 新エントリを先頭に追加し、`saveHistory([...newEntries, ...history])` で保存

### 変更ファイル一覧

| ファイル | 変更内容 |
| --- | --- |
| `src/renderer/pages/ResultPage.tsx` | `useHistory` を追加し、`useEffect` + `useRef` で1回だけ履歴を保存 |
| `src/renderer/pages/HomePage.tsx` | `useHistory` + `useQuestions` を使って実データから統計を計算 |
