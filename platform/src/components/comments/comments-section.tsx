"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CommentNode } from "./comment-node";
import type { Viewer } from "./types";
import type { Comment } from "@/types";

/** Обсуждение профиля: форма, сортировка и список комментариев. */
export function CommentsSection({
  profileId, comments, viewer, loginPath,
}: { profileId: string; comments: Comment[]; viewer: Viewer; loginPath: string }) {
  const [items, setItems] = useState<Comment[]>(comments);
  const [ready, setReady] = useState(false);
  const [body, setBody] = useState("");
  const [website, setWebsite] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sort, setSort] = useState<"top" | "new">("top");

  useEffect(() => setReady(true), []);
  useEffect(() => setItems(comments), [comments]);

  const sorted = useMemo(() => {
    const copy = [...items];
    copy.sort((a, b) => sort === "top"
      ? (b.likes ?? 0) - (a.likes ?? 0) || String(a.created_at).localeCompare(String(b.created_at))
      : String(b.created_at).localeCompare(String(a.created_at)));
    return copy;
  }, [items, sort]);

  async function refresh() {
    const response = await fetch(`/api/comments?profileId=${encodeURIComponent(profileId)}`, { cache: "no-store" });
    if (!response.ok) return;
    const data = await response.json().catch(() => ({ comments: [] }));
    setItems(data.comments as Comment[]);
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!ready || busy || !body.trim() || website) return;
    setBusy(true);
    setError("");
    const response = await fetch("/api/comments", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ profileId, body, website }),
    });
    const data = await response.json().catch(() => ({}));
    setBusy(false);
    if (!response.ok) {
      setError((data as { error?: string }).error ?? "Не удалось отправить комментарий");
      return;
    }
    setBody("");
    await refresh();
  }

  const initial = (viewer?.displayName ?? "?").slice(0, 1).toUpperCase();

  return (
    <section className="profile-section comments-shell" id="comments">
      <div className="comments-head">
        <div>
          <div className="eyebrow" style={{ marginBottom: 10 }}>Обсуждение профиля</div>
          <h2 className="comments-head__title">
            Комментарии
            <span className="comments-head__count" aria-label={`Комментариев: ${items.length}`}>{items.length}</span>
          </h2>
        </div>
        <label className="comments-sort">
          <span>Сортировка</span>
          <select value={sort} onChange={(event) => setSort(event.target.value as "top" | "new")} data-testid="comment-sort">
            <option value="top">По лайкам</option>
            <option value="new">Сначала новые</option>
          </select>
        </label>
      </div>

      {viewer ? (
        <form className="comment-composer" onSubmit={submit} data-testid="comment-form">
          <div className="comment-composer__avatar" aria-hidden="true">{initial}</div>
          <div>
            <div className="comment-composer__title">Ваш комментарий</div>
            <div className="field" style={{ marginBottom: 0 }}>
              <label htmlFor="comment-body" className="sr-only">Ваш комментарий</label>
              <textarea id="comment-body" value={body} onChange={(event) => setBody(event.target.value)}
                placeholder="Что думаете об этой работе? Конкретика полезнее похвалы." maxLength={4000} required data-testid="comment-input" />
            </div>
            <input name="website" type="text" value={website} onChange={(event) => setWebsite(event.target.value)}
              tabIndex={-1} autoComplete="off" aria-hidden="true"
              style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }} />
            {error && <div className="notice notice--error comment-inline-error" role="alert" data-testid="comment-error">{error}</div>}
            <div className="comment-composer__footer">
              <div className="comment-composer__hint">{body.trim().length} / 4000</div>
              <button className="btn btn--sm" type="submit" disabled={!ready || busy} data-testid="comment-submit">
                {busy ? "Публикуем..." : "Опубликовать"}
              </button>
            </div>
          </div>
        </form>
      ) : (
        <div className="comment-composer__login">
          Читать обсуждение можно без авторизации. Чтобы написать комментарий, <Link href={`/login?next=${encodeURIComponent(loginPath)}`}>войдите в аккаунт</Link>.
        </div>
      )}

      <div className="comments-list" data-testid="comment-list">
        {sorted.map((comment) => (
          <CommentNode key={comment.id} comment={comment} viewer={viewer} profileId={profileId} depth={0} ready={ready} onChanged={() => void refresh()} />
        ))}
        {!sorted.length && <div className="comments-empty">Комментариев пока нет. Начните обсуждение первым.</div>}
      </div>
    </section>
  );
}
