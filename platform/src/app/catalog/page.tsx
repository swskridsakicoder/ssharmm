import { Suspense } from "react";
import Link from "next/link";
import { CatalogFilters } from "@/components/catalog/catalog-filters";
import { ProfileCard } from "@/components/catalog/profile-card";
import { getCurrentUser } from "@/lib/auth/session";
import { getFavoriteIds } from "@/lib/data/account";
import { searchProfiles } from "@/lib/data/catalog";
import { getProfileCategories, getProfileTypes } from "@/lib/data/profiles";
import { pageSeo } from "@/lib/seo";
import { catalogSchema } from "@/lib/validation";

export const metadata = pageSeo({
  title: "Каталог",
  description: "Поиск компаний, музыкантов, 3D-художников и творческих специалистов.",
  path: "/catalog",
  ogTitle: "Каталог {sharm}",
});

type SearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

function pageHref(current: SearchParams, patch: Record<string, string | undefined>) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(current)) {
    const normalized = first(value);
    if (normalized) params.set(key, normalized);
  }
  for (const [key, value] of Object.entries(patch)) {
    if (value) params.set(key, value); else params.delete(key);
  }
  const query = params.toString();
  return query ? `/catalog?${query}` : "/catalog";
}

export default async function CatalogPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const raw = await searchParams;
  const flat = Object.fromEntries(Object.entries(raw).map(([key, value]) => [key, first(value)]));
  const parsed = catalogSchema.safeParse(flat);
  const params = parsed.success ? parsed.data : catalogSchema.parse({});
  const user = await getCurrentUser();
  const [types, categories, result, favorites] = await Promise.all([
    getProfileTypes(),
    getProfileCategories(),
    searchProfiles({ ...params, favorite: params.favorite === "1" }),
    user ? getFavoriteIds(user.id) : Promise.resolve([] as string[]),
  ]);
  const favoriteSet = new Set(favorites);

  const mode = params.sort === "new" ? "new" : params.sort === "popular" ? "popular" : "default";
  const hero = {
    default: {
      eyebrow: "Библиотека профилей",
      title: <>Каталог {"{sharm}"}</>,
      note: "Компании, музыканты, 3D-художники и другие авторы. Ищите по имени, специализации, инструментам и проектам, фильтруйте по типу и категории, сохраняйте интересное в избранное.",
    },
    new: {
      eyebrow: "Лента обновлений",
      title: <>Новое в {"{sharm}"}</>,
      note: "Свежие профили и работы, которые только появились в каталоге. Смотрите, кто присоединился и что публикуют прямо сейчас.",
    },
    popular: {
      eyebrow: "Выбор сообщества",
      title: <>Популярное в {"{sharm}"}</>,
      note: "Профили, которые чаще сохраняют, обсуждают и открывают. Здесь видно, что в каталоге цепляет людей прямо сейчас.",
    },
  }[mode];

  return (
    <div className={`catalog-page catalog-page--${mode}`}>
      <div className="container" style={{ paddingBlock: "40px 96px" }}>
        <section className={`catalog-hero catalog-hero--${mode}`}>
          <div className="catalog-hero__main">
            <div className="eyebrow" style={{ marginBottom: 14 }}>{hero.eyebrow}</div>
            <h1 className="catalog-hero__title">{hero.title}</h1>
            <p className="catalog-hero__note">{hero.note}</p>
            <div className="catalog-hero__tabs" aria-label="Режимы каталога">
              <Link href="/catalog" className="catalog-hero__tab" data-active={mode === "default"}>Все</Link>
              <Link href="/catalog?sort=new" className="catalog-hero__tab" data-active={mode === "new"}>Новое</Link>
              <Link href="/catalog?sort=popular" className="catalog-hero__tab" data-active={mode === "popular"}>Популярное</Link>
            </div>
          </div>
          <div className="catalog-hero__aside" aria-label="Сводка">
            <div className="catalog-stat">
              <span className="catalog-stat__value">{result.total}</span>
              <span className="catalog-stat__label">{mode === "new" ? "новых профилей" : mode === "popular" ? "в рейтинге" : "профилей найдено"}</span>
            </div>
            <div className="catalog-stat catalog-stat--muted">
              <span className="catalog-stat__value">{result.page}/{Math.max(1, result.pages)}</span>
              <span className="catalog-stat__label">страница</span>
            </div>
          </div>
        </section>

        <div style={{ marginTop: 28 }}>
          <Suspense fallback={<div className="filters"><input type="search" placeholder="Загрузка фильтров…" aria-label="Загрузка фильтров" disabled /></div>}>
            <CatalogFilters types={types} categories={categories} />
          </Suspense>
        </div>

        <div className="catalog-meta eyebrow">
          <span>{mode === "new" ? "Свежие публикации" : mode === "popular" ? "Рейтинг по интересу" : "Найдено"}: {result.total}</span>
          <span>Страница {result.page} из {Math.max(1, result.pages)}</span>
        </div>

        {result.items.length ? (
          mode === "new" ? (
            <div className="catalog-feed" data-testid="catalog-results">
              {result.items.map((profile, index) => {
                const n = (result.page - 1) * result.perPage + index + 1;
                const date = new Date(profile.published_at ?? profile.created_at);
                const day = date.toLocaleDateString("ru-RU", { day: "2-digit", month: "short" });
                return (
                  <div key={profile.id} className="catalog-feed__row">
                    <div className="catalog-feed__marker" aria-hidden="true">
                      <span className="catalog-feed__index">{String(n).padStart(2, "0")}</span>
                      <span className="catalog-feed__date">{day}</span>
                    </div>
                    <div className="catalog-feed__card">
                      <ProfileCard
                        profile={profile}
                        variant={index === 0 && result.page === 1 ? "wide" : "standard"}
                        favorite={favoriteSet.has(profile.id)}
                        signedIn={Boolean(user)}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : mode === "popular" ? (
            <div className="catalog-ranking" data-testid="catalog-results">
              {result.items.map((profile, index) => {
                const rank = (result.page - 1) * result.perPage + index + 1;
                const top = rank <= 3 && result.page === 1;
                return (
                  <div key={profile.id} className={`catalog-rank ${top ? "catalog-rank--top" : ""}`}>
                    <div className="catalog-rank__rail">
                      <span className="catalog-rank__num">{String(rank).padStart(2, "0")}</span>
                      <span className="catalog-rank__label">{top ? "топ" : "в рейтинге"}</span>
                      <div className="catalog-rank__metric">
                        <span>{profile.favorite_count ?? 0} сохр.</span>
                        <span>{profile.comment_count ?? 0} комм.</span>
                      </div>
                    </div>
                    <div className="catalog-rank__card">
                      <ProfileCard
                        profile={profile}
                        variant={top ? "wide" : "standard"}
                        favorite={favoriteSet.has(profile.id)}
                        signedIn={Boolean(user)}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="grid-3" style={{ marginTop: 28 }} data-testid="catalog-results">
              {result.items.map((profile, index) => (
                <ProfileCard
                  key={profile.id}
                  profile={profile}
                  variant={index % 7 === 0 ? "wide" : index % 5 === 3 ? "masonry" : "standard"}
                  favorite={favoriteSet.has(profile.id)}
                  signedIn={Boolean(user)}
                />
              ))}
            </div>
          )
        ) : (
          <div className="empty" style={{ marginTop: 28 }}>
            <div className="empty__title">Ничего не найдено</div>
            Попробуйте изменить запрос или сбросить фильтры.
            <div style={{ marginTop: 18 }}><Link className="btn btn--light btn--sm" href={mode === "new" ? "/catalog?sort=new" : mode === "popular" ? "/catalog?sort=popular" : "/catalog"}>Сбросить фильтры</Link></div>
          </div>
        )}

        {result.pages > 1 && (
          <nav className="pagination" aria-label="Пагинация каталога">
            {result.page > 1 && <Link href={pageHref(raw, { page: String(result.page - 1) })}>← Назад</Link>}
            {Array.from({ length: Math.min(result.pages, 9) }, (_, index) => index + 1).map((page) => (
              <Link key={page} href={pageHref(raw, { page: String(page) })} data-active={page === result.page}>{page}</Link>
            ))}
            {result.page < result.pages && <Link href={pageHref(raw, { page: String(result.page + 1) })}>Вперёд →</Link>}
          </nav>
        )}
      </div>
    </div>
  );
}
