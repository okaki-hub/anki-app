import { useState } from "react";

type Profile = {
  username: string;
  bio: string;
  level: string;
};

const INITIAL_PROFILE: Profile = {
  username: "linuc_user",
  bio: "Linuxコマンドを学習中です。",
  level: "初級",
};

const LEVELS = ["入門", "初級", "中級", "上級"] as const;

export function ProfilePage() {
  const [profile, setProfile] = useState<Profile>(INITIAL_PROFILE);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Profile>(INITIAL_PROFILE);
  const [saved, setSaved] = useState(false);

  function startEdit() {
    setDraft({ ...profile });
    setEditing(true);
    setSaved(false);
  }

  function cancelEdit() {
    setEditing(false);
  }

  function saveEdit() {
    setProfile({ ...draft });
    setEditing(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div>
      <h2 className="text-2xl font-extrabold mb-2">プロフィール</h2>
      <p className="text-text-dim text-sm mb-7">ユーザー情報を確認・編集できます</p>

      {/* プロフィールカード */}
      <div className="bg-app-card border border-app-border rounded-xl p-8 max-w-lg mb-6">

        {/* アバター + ユーザー名 */}
        <div className="flex items-center gap-5 mb-8">
          <div className="w-16 h-16 rounded-full bg-accent/10 border-2 border-accent flex items-center justify-center text-2xl font-mono font-bold text-accent select-none">
            {profile.username.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <div className="text-lg font-bold">{profile.username}</div>
            <div className="text-xs text-text-dim mt-0.5">LinuCLab ユーザー</div>
          </div>
        </div>

        {editing ? (
          /* 編集フォーム */
          <div className="flex flex-col gap-5">
            <div>
              <label className="block text-xs text-text-dim mb-1.5">ユーザー名</label>
              <input
                value={draft.username}
                onChange={(e) => setDraft((p) => ({ ...p, username: e.target.value }))}
                maxLength={32}
                className="w-full bg-app-input border border-app-border rounded-lg px-4 py-2.5 text-sm outline-none focus:border-accent transition-colors font-mono"
              />
            </div>
            <div>
              <label className="block text-xs text-text-dim mb-1.5">自己紹介</label>
              <textarea
                value={draft.bio}
                onChange={(e) => setDraft((p) => ({ ...p, bio: e.target.value }))}
                maxLength={140}
                rows={3}
                className="w-full bg-app-input border border-app-border rounded-lg px-4 py-2.5 text-sm outline-none focus:border-accent transition-colors resize-none"
              />
              <div className="text-right text-xs text-text-dim mt-1">{draft.bio.length}/140</div>
            </div>
            <div>
              <label className="block text-xs text-text-dim mb-1.5">学習レベル</label>
              <div className="flex gap-2">
                {LEVELS.map((lv) => (
                  <button
                    key={lv}
                    onClick={() => setDraft((p) => ({ ...p, level: lv }))}
                    className={[
                      "px-4 py-1.5 rounded-full text-xs font-semibold border transition-colors",
                      draft.level === lv
                        ? "bg-accent border-accent text-app-bg"
                        : "bg-transparent border-app-border text-text-dim hover:border-accent/50 hover:text-text",
                    ].join(" ")}
                  >
                    {lv}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <button
                onClick={saveEdit}
                className="px-6 py-2.5 rounded-lg bg-accent text-app-bg font-bold text-sm hover:bg-accent/90 transition-colors"
              >
                保存する
              </button>
              <button
                onClick={cancelEdit}
                className="px-6 py-2.5 rounded-lg border border-app-border text-text-dim text-sm hover:text-text transition-colors"
              >
                キャンセル
              </button>
            </div>
          </div>
        ) : (
          /* 表示モード */
          <div className="flex flex-col gap-5">
            <div>
              <div className="text-xs text-text-dim mb-1">自己紹介</div>
              <p className="text-sm leading-relaxed">{profile.bio || "—"}</p>
            </div>
            <div>
              <div className="text-xs text-text-dim mb-1">学習レベル</div>
              <span className="inline-block px-3 py-0.5 rounded-full text-xs font-semibold bg-accent/10 text-accent">
                {profile.level}
              </span>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={startEdit}
                className="px-6 py-2.5 rounded-lg bg-accent text-app-bg font-bold text-sm hover:bg-accent/90 transition-colors"
              >
                編集する
              </button>
              {saved && (
                <span className="text-xs text-success">✓ 保存しました</span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
