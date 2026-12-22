import type { ProfileCard } from "@/types";

const contactLabels: Record<string, string> = { email: "Email", phone: "Телефон", city: "Город" };

function parseJsonValue<T>(value: unknown, fallback: T): T {
  if (value == null) return fallback;
  if (typeof value === "string") {
    try {
      return parseJsonValue(JSON.parse(value) as unknown, fallback);
    } catch {
      return fallback;
    }
  }
  return value as T;
}

function asObject(value: unknown): Record<string, unknown> {
  const parsed = parseJsonValue<unknown>(value, {});
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
  return parsed as Record<string, unknown>;
}

/** Строки сведений профиля: специализация, направление, инструменты, контакты. */
export function ProfileInfo({ profile }: { profile: ProfileCard }) {
  const details = asObject(profile.details);
  const contacts = Object.entries(asObject(profile.contacts)).filter(
    ([, value]) => typeof value === "string" && value.trim().length > 0,
  );
  const tools = Array.isArray(details.tools)
    ? details.tools.filter((item): item is string => typeof item === "string" && item.trim().length > 0)
    : [];

  return (
    <dl className="info-list">
      {typeof details.specialization === "string" && details.specialization.trim() && (
        <div className="info-list__row"><dt>Специализация</dt><dd>{details.specialization}</dd></div>
      )}
      {typeof details.genre === "string" && details.genre.trim() && (
        <div className="info-list__row"><dt>Направление</dt><dd>{details.genre}</dd></div>
      )}
      {tools.length > 0 ? <div className="info-list__row"><dt>Инструменты</dt><dd>{tools.join(", ")}</dd></div> : null}
      {contacts.map(([key, value]) => (
        <div className="info-list__row" key={key}>
          <dt>{contactLabels[key] ?? key}</dt>
          <dd>{key === "email" ? <a href={`mailto:${String(value)}`}>{String(value)}</a> : String(value)}</dd>
        </div>
      ))}
    </dl>
  );
}
