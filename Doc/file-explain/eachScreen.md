# 各画面説明

## フォルダ構成

```text
src/renderer/
├── App.tsx                      ← ルーティング定義（BrowserRouter + Outlet 構造）
├── main.tsx                     ← Reactエントリーポイント（createRoot）
├── index.css                    ← グローバルスタイル（Tailwind ディレクティブ）
│
├── components/                  ← 複数画面で使い回す UI 部品
│   ├── ProgressBar.tsx          ← プログレスバー（pct / color propsで制御）
│   └── Sidebar.tsx              ← 左サイドバー（ナビゲーション + ロゴ + ログアウト）
│
├── layouts/                     ← ページ共通レイアウト
│   └── AppLayout.tsx            ← サイドバー + スティッキーヘッダー + <Outlet />
│
├── data/                        ← 型定義 + ダミーデータ（将来は IPC 経由で取得）
│   ├── questions.ts             ← Question 型・CATEGORIES・QUESTIONS
│   ├── history.ts               ← HistoryEntry 型・HISTORY_DATA
│   └── tasks.ts                 ← Task 型・TaskStatus 型・TASKS_DATA
│
└── pages/                       ← 各画面コンポーネント（1ファイル = 1ルート）
    ├── HomePage.tsx             ← /
    ├── PracticeSelectPage.tsx   ← /practice/select
    ├── PracticePage.tsx         ← /practice
    ├── ResultPage.tsx           ← /practice/result
    ├── HistoryPage.tsx          ← /history
    ├── TasksPage.tsx            ← /tasks
    ├── ProfilePage.tsx          ← /profile
    └── SettingsPage.tsx         ← /settings
```

---

## 各画面の説明

### ホーム画面 `/`

**ファイル:** `pages/HomePage.tsx`

学習状況をひと目で確認できるダッシュボード画面。

| セクション | 内容 |
| --- | --- |
| 統計カード（4列） | 総回答数・正答率・連続学習日数・残り問題数 |
| 学習進捗 | 全体プログレスバー + カテゴリ別プログレスバー |
| クイックスタート | 学習開始ボタン・今日のヒント表示 |
| 最近の学習履歴 | スコアバッジ付きテーブル（直近3件） |

---

### カテゴリ選択画面 `/practice/select`

**ファイル:** `pages/PracticeSelectPage.tsx`

学習するカテゴリを選ぶ画面。カードをホバーするとカテゴリごとの色で枠が光る。選択すると `/practice` へ `categoryId` を `state` で渡してナビゲート。

---

### コマンド学習画面 `/practice`

**ファイル:** `pages/PracticePage.tsx`

ターミナル風UIでコマンド入力・正誤判定を行うコア画面。

| 要素 | 説明 |
| --- | --- |
| ヘッダー | カテゴリバッジ・難易度バッジ・問題番号（現在/全体） |
| 進捗バー | `ProgressBar` コンポーネントで進行度を表示 |
| 問題文カード | `border-l-4` でアクセントカラーのアクセントライン |
| ターミナル入力 | `user@linuc-lab:~$` プロンプト付き。Enter で判定 |
| 正誤フィードバック | 正解: 緑テキスト / 不正解: 赤テキスト + 正解表示 |
| ヒントボタン | 1回押すと展開（再度隠せない） |
| 次の問題ボタン | 最終問題では「結果を見る」に変化 |

回答データ(`AnswerResult[]`)を蓄積し、最終問題クリア後に `ResultPage` へ `state` で渡す。

---

### 結果画面 `/practice/result`

**ファイル:** `pages/ResultPage.tsx`

コマンド学習完了後の成績確認画面。`location.state` から `AnswerResult[]` を受け取る。直接アクセス時はダミーデータ（全問不正解）を使用。

| セクション | 内容 |
| --- | --- |
| スコアカード | スコア（%）・正答率プログレスバー・正解/不正解/合計の3列 |
| 回答詳細リスト | 各問題の正誤アイコン・問題文・正解・ユーザー入力 |
| アクションボタン | 「もう一度挑戦」（`/practice` へ） / 「ホームに戻る」 |

スコアに応じて色が変化: 80%以上→緑 / 60%以上→黄 / 60%未満→赤

---

### 学習履歴画面 `/history`

**ファイル:** `pages/HistoryPage.tsx`

**データ:** `data/history.ts`

過去の学習セッションを一覧・詳細確認できる画面。

| セクション | 内容 |
| --- | --- |
| サマリーカード（3列） | 総学習回数・平均正答率・総問題数 |
| 履歴テーブル | 日付・カテゴリ・正解数・スコアバッジ・詳細ボタン |
| 詳細モーダル | 行クリックで表示。正解/不正解/スコアを大きく表示 |

`useState<HistoryEntry | null>` でモーダルの開閉を管理。背景クリックで閉じる。

---

### タスク管理画面 `/tasks`

**ファイル:** `pages/TasksPage.tsx`

**データ:** `data/tasks.ts`

学習課題の進捗を管理する画面。データはローカル `useState` で保持（将来は永続化）。

| セクション | 内容 |
| --- | --- |
| サマリーカード（3列） | 完了・進行中・未着手の件数 |
| 全体進捗バー | 完了タスク割合をグリーンバーで表示 |
| フィルタータブ | すべて / 未着手 / 進行中 / 完了 で絞り込み |
| タスクカード | クリックごとにステータスを循環（未着手→進行中→完了→未着手） |

---

### プロフィール画面 `/profile`

**ファイル:** `pages/ProfilePage.tsx`

ユーザー情報の確認・編集画面。データはローカル `useState` で保持（将来は IPC 経由で JSON 保存）。

| モード | 内容 |
| --- | --- |
| 表示モード | アバター（ユーザー名頭文字）・ユーザー名・自己紹介・学習レベルバッジ |
| 編集モード | ユーザー名 input・自己紹介 textarea（140字制限）・学習レベル選択ボタン |

保存完了後に「✓ 保存しました」のフラッシュメッセージを2秒表示。

---

### 設定画面 `/settings`

**ファイル:** `pages/SettingsPage.tsx`

アプリの動作をカスタマイズする画面。データはローカル `useState` で保持（将来は IPC 経由で JSON 保存）。

| セクション | 設定項目 |
| --- | --- |
| 外観 | テーマ（ダーク/ライト）・フォントサイズ（小/中/大） |
| 学習動作 | サウンド（ON/OFF）・自動次問（ON/OFF）・不正解時ヒント表示（ON/OFF） |

ON/OFF はカスタム `Toggle` コンポーネント（`role="switch"` / `aria-checked` 付き）で制御。

---

## データフロー概要

```text
data/questions.ts  →  PracticeSelectPage
                   →  PracticePage  →  ResultPage（state経由）
data/history.ts    →  HistoryPage
                   →  HomePage（直近3件）
data/tasks.ts      →  TasksPage
```

> **注意:** 現在すべてのデータはダミーです。将来的には Electron の IPC (`ipcRenderer.invoke`) 経由でメインプロセスの JSON ファイルから取得・保存する予定です。
