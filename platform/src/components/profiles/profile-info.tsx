import { formatDate } from "@/lib/utils";
import type { ProfileCard } from "@/types";

export function ProfileInfo({ profile }: { profile: ProfileCard }) {
  const { details } = profile;
  const rows: Array<[string, string]> = [
    ["Тип", profile.type_name],
    ["Категория", profile.category_name ?? ""],
    ["Жанр", details.genre ?? ""],
    ["Специализация", details.specialization ?? ""],
    ["Инструменты", details.tools?.join(", ") ?? ""],
    ["Клиенты", details.clients?.join(", ") ?? ""],
    ["Владелец", profile.owner_name],
    ["Опубликован", profile.published_at ? formatDate(profile.published_at) : ""],
  ];
  const visible = rows.filter(([, value]) => value);

  return (
    <dl className="info-list">
      {visible.map(([label, value]) => (
        <div key={label} className="info-list__row">
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
