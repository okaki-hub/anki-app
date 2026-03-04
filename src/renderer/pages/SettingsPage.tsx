import { useState } from "react";

type Settings = {
  theme: "dark" | "light";
  fontSize: "sm" | "md" | "lg";
  soundEnabled: boolean;
  autoAdvance: boolean;
  showHintOnFail: boolean;
};

const INITIAL_SETTINGS: Settings = {
  theme: "dark",
  fontSize: "md",
  soundEnabled: false,
  autoAdvance: false,
  showHintOnFail: true,
};

function Toggle({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={[
        "relative w-10 h-5 rounded-full transition-colors duration-200",
        checked ? "bg-accent" : "bg-app-input border border-app-border",
      ].join(" ")}
    >
      <span
        className={[
          "absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform duration-200",
          checked ? "translate-x-5" : "translate-x-0.5",
        ].join(" ")}
      />
    </button>
  );
}

export function SettingsPage() {
  const [settings, setSettings] = useState<Settings>(INITIAL_SETTINGS);
  const [saved, setSaved] = useState(false);

  function update<K extends keyof Settings>(key: K, value: Settings[K]) {
    setSettings((s) => ({ ...s, [key]: value }));
    setSaved(false);
  }

  function handleSave() {
    // TODO: IPC経由で設定をJSONファイルに保存
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div>
      <h2 className="text-2xl font-extrabold mb-2">設定</h2>
      <p className="text-text-dim text-sm mb-7">アプリの動作をカスタマイズできます</p>

      <div className="max-w-lg flex flex-col gap-4">

        {/* 外観 */}
        <section className="bg-app-card border border-app-border rounded-xl p-6">
          <div className="text-xs font-semibold text-text-dim uppercase tracking-widest mb-4">外観</div>

          {/* テーマ */}
          <div className="flex items-center justify-between mb-5">
            <div>
              <div className="text-sm font-medium">テーマ</div>
              <div className="text-xs text-text-dim mt-0.5">アプリの配色を選択します</div>
            </div>
            <div className="flex gap-2">
              {(["dark", "light"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => update("theme", t)}
                  className={[
                    "px-3 py-1 rounded-full text-xs font-semibold border transition-colors",
                    settings.theme === t
                      ? "bg-accent border-accent text-app-bg"
                      : "bg-transparent border-app-border text-text-dim hover:text-text",
                  ].join(" ")}
                >
                  {t === "dark" ? "ダーク" : "ライト"}
                </button>
              ))}
            </div>
          </div>

          {/* フォントサイズ */}
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-medium">フォントサイズ</div>
              <div className="text-xs text-text-dim mt-0.5">ターミナル入力欄のサイズ</div>
            </div>
            <div className="flex gap-2">
              {([["sm", "小"], ["md", "中"], ["lg", "大"]] as const).map(([v, label]) => (
                <button
                  key={v}
                  onClick={() => update("fontSize", v)}
                  className={[
                    "px-3 py-1 rounded-full text-xs font-semibold border transition-colors",
                    settings.fontSize === v
                      ? "bg-accent border-accent text-app-bg"
                      : "bg-transparent border-app-border text-text-dim hover:text-text",
                  ].join(" ")}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 学習動作 */}
        <section className="bg-app-card border border-app-border rounded-xl p-6">
          <div className="text-xs font-semibold text-text-dim uppercase tracking-widest mb-4">学習動作</div>

          {[
            {
              key: "soundEnabled" as const,
              label: "サウンド",
              description: "正解・不正解時に効果音を鳴らします",
            },
            {
              key: "autoAdvance" as const,
              label: "自動次問",
              description: "正解後に自動で次の問題へ進みます",
            },
            {
              key: "showHintOnFail" as const,
              label: "不正解時にヒントを表示",
              description: "不正解の際に自動でヒントを展開します",
            },
          ].map((item) => (
            <div key={item.key} className="flex items-center justify-between py-3 border-b border-app-border last:border-0">
              <div>
                <div className="text-sm font-medium">{item.label}</div>
                <div className="text-xs text-text-dim mt-0.5">{item.description}</div>
              </div>
              <Toggle
                checked={settings[item.key]}
                onChange={(v) => update(item.key, v)}
              />
            </div>
          ))}
        </section>

        {/* 保存ボタン */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleSave}
            className="px-6 py-2.5 rounded-lg bg-accent text-app-bg font-bold text-sm hover:bg-accent/90 transition-colors"
          >
            設定を保存
          </button>
          {saved && (
            <span className="text-xs text-success">✓ 保存しました</span>
          )}
        </div>
      </div>
    </div>
  );
}
