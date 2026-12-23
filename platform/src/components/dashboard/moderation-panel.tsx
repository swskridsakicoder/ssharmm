"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatDate } from "@/lib/utils";
import type { Report } from "@/types";

type ReportRow = Report & { reporter_name: string; profile_name: string | null };

export function ModerationPanel({ reports }: { reports: ReportRow[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState("");

  async function resolve(id: string, status: "resolved" | "dismissed") {
    setBusyId(id);
    await fetch(`/api/moderation/report/${id}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ status }),
    });
    setBusyId("");
    router.refresh();
  }

  const reasonLabel: Record<string, string> = {
    spam: "Спам", abuse: "Оскорбления", offtopic: "Не по теме", other: "Другое",
  };

  return (
    <section className="panel" data-testid="report-list">
      <div className="eyebrow">Жалобы</div>
      <h2 className="panel__title">Поступившие жалобы</h2>
      {reports.filter((report) => report.status === "open").map((report) => (
        <article className="moderation-row" key={report.id} data-testid="report-item">
          <div>
            <strong>{reasonLabel[report.reason] ?? report.reason}</strong>
            <p style={{ marginTop: 6 }}>{report.details || "Причина не указана"}</p>
            <div className="eyebrow" style={{ marginTop: 8 }}>
              {report.reporter_name} · {formatDate(report.created_at)}
              {report.profile_name ? ` · ${report.profile_name}` : ""}
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button className="btn btn--sm btn--accent" disabled={busyId === report.id} onClick={() => resolve(report.id, "resolved")}>Удовлетворить</button>
            <button className="btn btn--sm btn--ghost" disabled={busyId === report.id} onClick={() => resolve(report.id, "dismissed")}>Отклонить</button>
          </div>
        </article>
      ))}
      {!reports.some((report) => report.status === "open") && <div className="empty">Жалоб: нет.</div>}
    </section>
  );
}
