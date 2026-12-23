"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { MessageSquare, Send } from "lucide-react";
import { CommentNode } from "./comment-node";
import type { Viewer } from "./types";
import type { Comment } from "@/types";

function countAll(items: Comment[]): number {
  return items.reduce((sum, comment) => sum + 1 + countAll(comment.replies ?? []), 0);
}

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

  const total = useMemo(() => countAll(items), [items]);

  async function refresh() {
    const response = await fetch(`/api/comments?profileId=${encodeURIComponent(profileId)}`, { cache: "no-store" });
    if (!response.ok) return;
    const data = await response.json().catch(() => ({ comments: [] }));
    setItems((data as { comments?: Comment[] }).comments ?? []);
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
        <div className="comments-head__main">
          <div className="eyebrow comments-head__eyebrow">Обсуждение</div>
          <div className="comments-head__row">
            <h2 className="comments-head__title">Комментарии</h2>
            <div className="comments-head__count" aria-label={`Комментариев: ${total}`}>
              <MessageSquare size={14} aria-hidden="true" />
              <span>{total}</span>
            </div>
          </div>
          <p className="comments-head__lead">Вопросы по работе, честная реакция, детали, которые не видны с первого взгляда.</p>
        </div>

        <label className="comments-sort">
          <span className="comments-sort__label">Порядок</span>
          <select value={sort} onChange={(event) => setSort(event.target.value as "top" | "new")} data-testid="comment-sort">
            <option value="top">Сначала полезные</option>
            <option value="new">Сначала новые</option>
          </select>
        </label>
      </div>

      {viewer ? (
        <form className="comment-composer" onSubmit={submit} data-testid="comment-form">
          <div className="comment-composer__top">
            <div className="comment-composer__avatar" aria-hidden="true">{initial}</div>
            <div className="comment-composer__meta">
              <div className="comment-composer__name">{viewer.displayName}</div>
              <div className="comment-composer__note">Публичный комментарий к профилю</div>
            </div>
          </div>

          <div className="field comment-composer__field">
            <label htmlFor="comment-body" className="sr-only">Ваш комментарий</label>
            <textarea
              id="comment-body"
              value={body}
              onChange={(event) => setBody(event.target.value)}
              placeholder="Напишите по делу: что понравилось, что непонятно, что бы вы спросили у автора."
              maxLength={4000}
              required
              data-testid="comment-input"
            />
          </div>

          <input
            name="website"
            type="text"
            value={website}
            onChange={(event) => setWebsite(event.target.value)}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }}
          />

          {error && <div className="notice notice--error comment-inline-error" role="alert" data-testid="comment-error">{error}</div>}

          <div className="comment-composer__footer">
            <div className="comment-composer__hint">
              <span>{body.trim().length} / 4000</span>
              <span className="comment-composer__hint-dot" aria-hidden="true">•</span>
              <span>Enter не отправляет форму</span>
            </div>
            <button className="btn comment-composer__submit" type="submit" disabled={!ready || busy} data-testid="comment-submit">
              <Send size={14} aria-hidden="true" />
              <span>{busy ? "Публикуем..." : "Опубликовать"}</span>
            </button>
          </div>
        </form>
      ) : (
        <div className="comment-gate">
          <div className="comment-gate__icon" aria-hidden="true">
            <MessageSquare size={18} />
          </div>
          <div className="comment-gate__body">
            <div className="comment-gate__title">Обсуждение открыто для чтения</div>
            <p className="comment-gate__text">
              Комментарии видны всем. Чтобы написать свой,{" "}
              <Link href={`/login?next=${encodeURIComponent(loginPath)}`}>войдите в аккаунт</Link>.
            </p>
          </div>
        </div>
      )}

      <div className="comments-list" data-testid="comment-list">
        {sorted.map((comment) => (
          <CommentNode key={comment.id} comment={comment} viewer={viewer} profileId={profileId} depth={0} ready={ready} onChanged={() => void refresh()} />
        ))}
        {!sorted.length && (
          <div className="comments-empty">
            <div className="comments-empty__mark" aria-hidden="true">0</div>
            <div className="comments-empty__title">Пока тихо</div>
            <p className="comments-empty__text">Первый комментарий задаст тон обсуждению.</p>
          </div>
        )}
      </div>
    </section>
  );
}
