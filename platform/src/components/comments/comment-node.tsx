"use client";

import Link from "next/link";
import { useState } from "react";
import { Flag, Heart, MessageCircle, Pencil, ThumbsDown, Trash2, X } from "lucide-react";
import { formatDate } from "@/lib/utils";
import type { Comment } from "@/types";
import type { Viewer } from "./types";

type Props = {
  comment: Comment;
  viewer: Viewer;
  profileId: string;
  depth: number;
  ready: boolean;
  onChanged: () => void;
};

/** Один комментарий с ответами, реакциями и действиями автора. */
export function CommentNode({ comment, viewer, profileId, depth, ready, onChanged }: Props) {
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyBody, setReplyBody] = useState("");
  const [editing, setEditing] = useState(false);
  const [editBody, setEditBody] = useState(comment.body);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function send(method: "POST" | "PATCH" | "DELETE", body: Record<string, unknown>) {
    setBusy(true);
    setError("");
    const response = await fetch("/api/comments", {
      method,
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await response.json().catch(() => ({}));
    setBusy(false);
    if (!response.ok) {
      setError((data as { error?: string }).error ?? "Ошибка");
      return false;
    }
    return true;
  }

  async function submitReply(event: React.FormEvent) {
    event.preventDefault();
    if (!ready || !replyBody.trim()) return;
    const website = String(new FormData(event.currentTarget as HTMLFormElement).get("website") ?? "");
    if (website) return;
    if (await send("POST", { profileId, parentId: comment.id, body: replyBody, website })) {
      setReplyBody("");
      setReplyOpen(false);
      onChanged();
    }
  }

  async function saveEdit(event: React.FormEvent) {
    event.preventDefault();
    if (!ready || !editBody.trim()) return;
    if (await send("PATCH", { id: comment.id, body: editBody })) {
      setEditing(false);
      onChanged();
    }
  }

  async function remove() {
    if (!ready || !window.confirm("Удалить ваш комментарий?")) return;
    if (await send("DELETE", { id: comment.id })) onChanged();
  }

  async function react(value: 1 | -1) {
    if (!ready || busy) return;
    const response = await fetch(`/api/comments/${comment.id}/reaction`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ value }),
    });
    if (response.ok) onChanged();
  }

  async function report() {
    if (!ready) return;
    const reason = window.prompt("Причина жалобы: spam, abuse, offtopic или other", "spam");
    if (!reason || !["spam", "abuse", "offtopic", "other"].includes(reason)) return;
    const details = window.prompt("Дополнительные детали (необязательно)") ?? "";
    const response = await fetch(`/api/comments/${comment.id}/report`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ reason, details }),
    });
    if (response.ok) window.alert("Жалоба отправлена администрации.");
    else window.alert("Не удалось отправить жалобу.");
  }

  const isMine = viewer?.id === comment.user_id;
  const canModerate = viewer?.role === "admin";
  const initial = (comment.author_name ?? "?").slice(0, 1).toUpperCase();
  const replyCount = comment.replies?.length ?? 0;
  const statusLabel = comment.status === "hidden" ? "Скрыт модератором" : "Удалён";

  return (
    <article className={`comment${depth ? " comment--reply" : ""}`} id={`comment-${comment.id}`} data-testid="comment-item">
      <div className="comment__avatar" aria-hidden="true">
        {comment.author_avatar ? <img src={`/api/media/${comment.author_avatar}`} alt="" /> : initial}
      </div>

      <div className="comment__main">
        <div className="comment__top">
          <div className="comment__identity">
            <div className="comment__name-row">
              <span className="comment__author">{comment.author_name ?? "Пользователь"}</span>
              {isMine && <span className="comment__badge">Вы</span>}
              {comment.status !== "visible" && <span className="tag tag--amber">{statusLabel}</span>}
            </div>
            <div className="comment__meta-row">
              <span className="comment__meta">@{comment.author_username ?? "user"}</span>
              <span className="comment__meta comment__meta--dot" aria-hidden="true">•</span>
              <span className="comment__meta">{formatDate(comment.created_at)}</span>
              {comment.edited_at && <span className="comment__meta comment__meta--edited">изменено</span>}
            </div>
          </div>
        </div>

        {editing ? (
          <form onSubmit={saveEdit} className="comment__edit">
            <label className="sr-only" htmlFor={`edit-${comment.id}`}>Редактирование комментария</label>
            <textarea
              id={`edit-${comment.id}`}
              value={editBody}
              onChange={(event) => setEditBody(event.target.value)}
              maxLength={4000}
              aria-label="Редактирование комментария"
            />
            <div className="comment__form-actions">
              <button className="btn btn--sm" type="submit" disabled={!ready || busy}>Сохранить</button>
              <button className="btn btn--sm btn--ghost" type="button" onClick={() => { setEditing(false); setEditBody(comment.body); }}>
                Отмена
              </button>
            </div>
          </form>
        ) : (
          <p className="comment__body">{comment.body}</p>
        )}

        {error && <div className="notice notice--error comment-inline-error" role="alert">{error}</div>}

        <div className="comment__actions" aria-label="Действия с комментарием">
          <button
            type="button"
            className={`comment__action comment__action--vote${comment.my_reaction === 1 ? " is-active" : ""}`}
            onClick={() => react(1)}
            disabled={!viewer || !ready || busy}
            aria-label="Лайк"
            aria-pressed={comment.my_reaction === 1}
            data-testid="comment-like"
          >
            <Heart size={14} fill={comment.my_reaction === 1 ? "currentColor" : "none"} aria-hidden="true" />
            <span>{comment.likes ?? 0}</span>
          </button>

          <button
            type="button"
            className={`comment__action comment__action--vote${comment.my_reaction === -1 ? " is-active" : ""}`}
            onClick={() => react(-1)}
            disabled={!viewer || !ready || busy}
            aria-label="Дизлайк"
            aria-pressed={comment.my_reaction === -1}
            data-testid="comment-dislike"
          >
            <ThumbsDown size={14} fill={comment.my_reaction === -1 ? "currentColor" : "none"} aria-hidden="true" />
            <span>{comment.dislikes ?? 0}</span>
          </button>

          {viewer && (
            <button
              type="button"
              className={`comment__action${replyOpen ? " is-open" : ""}`}
              onClick={() => setReplyOpen((open) => !open)}
              disabled={!ready}
              data-testid="reply-button"
            >
              {replyOpen ? <X size={14} aria-hidden="true" /> : <MessageCircle size={14} aria-hidden="true" />}
              <span>{replyOpen ? "Закрыть" : "Ответить"}</span>
              {replyCount > 0 && <span className="comment__action-count">{replyCount}</span>}
            </button>
          )}

          {isMine && (
            <button type="button" className="comment__action" onClick={() => { setEditing(true); setEditBody(comment.body); }} disabled={!ready} data-testid="comment-edit">
              <Pencil size={14} aria-hidden="true" />
              <span>Изменить</span>
            </button>
          )}

          {isMine && (
            <button type="button" className="comment__action comment__action--danger" onClick={remove} disabled={!ready} data-testid="comment-delete">
              <Trash2 size={14} aria-hidden="true" />
              <span>Удалить</span>
            </button>
          )}

          {viewer && !isMine && (
            <button type="button" className="comment__action" onClick={report} disabled={!ready} data-testid="comment-report">
              <Flag size={14} aria-hidden="true" />
              <span>Пожаловаться</span>
            </button>
          )}

          {canModerate && <Link className="comment__action" href="/dashboard/moderation">Модерация</Link>}
        </div>

        {replyOpen && (
          <form onSubmit={submitReply} className="comment__reply-form" data-testid="reply-form">
            <div className="comment__reply-label">Ответ для {comment.author_name ?? "пользователя"}</div>
            <label className="sr-only" htmlFor={`reply-${comment.id}`}>Текст ответа</label>
            <textarea
              id={`reply-${comment.id}`}
              value={replyBody}
              onChange={(event) => setReplyBody(event.target.value)}
              placeholder={`Ответить ${comment.author_name ?? "пользователю"}…`}
              maxLength={4000}
              aria-label="Текст ответа"
              data-testid="reply-input"
              required
            />
            <input name="website" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }} />
            <div className="comment__form-actions">
              <button className="btn btn--sm" type="submit" disabled={!ready || busy} data-testid="reply-submit">Отправить ответ</button>
              <button className="btn btn--sm btn--ghost" type="button" onClick={() => setReplyOpen(false)}>Отмена</button>
            </div>
          </form>
        )}

        {comment.replies && comment.replies.length > 0 && (
          <div className="comment__replies">
            {comment.replies.map((reply) => (
              <CommentNode key={reply.id} comment={reply} viewer={viewer} profileId={profileId} depth={depth + 1} ready={ready} onChanged={onChanged} />
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
