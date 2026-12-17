import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import type { ProfileCard as ProfileCardType } from "@/types";

export function Hero({ profiles }: { profiles: ProfileCardType[] }) {
  const frames = profiles.slice(0, 3);
  const placeholders = ["АР", "ТВ", "СТ"];

  return (
    <section className="hero container">
      <div className="hero__grid">
        <div>
          <div className="eyebrow" style={{ marginBottom: 18 }}>Каталог творческих профилей · от компаний до независимых авторов</div>
          <h1 className="hero__title">Работы, за <em>которыми</em> стоят люди</h1>
          <p className="hero__lead">
            Компании, музыканты, 3D-художники и студии в одном месте. Изучайте {"{sharm}"}, слушайте треки, смотрите проекты и оставляйте комментарии.
          </p>
          <form className="hero__search" action="/catalog" method="get" role="search" data-testid="hero-search">
            <label className="sr-only" htmlFor="hero-q">Поиск компаний и авторов</label>
            <input id="hero-q" name="q" type="search" placeholder="Имя, специализация, инструмент…" autoComplete="off" />
            <button type="submit" aria-label="Найти"><Search size={18} aria-hidden="true" /></button>
          </form>
          <div className="hero__actions">
            <Link className="btn" href="/catalog">Смотреть {"{sharm}"} <ArrowRight size={16} aria-hidden="true" /></Link>
            <Link className="btn btn--light" href="/register">Создать свой профиль</Link>
          </div>
        </div>
        <div className="hero__stage">
          {[0, 1, 2].map((index) => {
            const profile = frames[index];
            return (
              <div key={profile?.id ?? `placeholder-${index}`} className={`hero__frame hero__frame--${["a", "b", "c"][index]}`}>
                {profile ? (
                  <Link href={`/${profile.type_slug}/${profile.slug}`} aria-label={`Открыть профиль ${profile.name}`}>
                    {profile.cover_asset_id ? (
                      <img
                        src={`/api/media/${profile.cover_asset_id}`}
                        alt={`Обложка профиля ${profile.name}`}
                        loading={index === 0 ? "eager" : "lazy"}
                        fetchPriority={index === 0 ? "high" : undefined}
                        decoding="async"
                      />
                    ) : (
                      <div className="asset-placeholder">{profile.name.slice(0, 2).toUpperCase()}</div>
                    )}
                  </Link>
                ) : (
                  <div className="asset-placeholder">{placeholders[index]}</div>
                )}
              </div>
            );
          })}
          <span className="hero__caption">АРХИВ ПОРТФОЛИО</span>
        </div>
      </div>
    </section>
  );
}
