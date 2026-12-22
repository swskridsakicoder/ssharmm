import { ArrowUpRight, Building2, CalendarDays, Music2, Users } from "lucide-react";
import { AssetImage } from "@/components/ui/asset-image";
import { FavoriteButton } from "@/components/ui/favorite-button";
import { FavoriteLink } from "@/components/ui/favorite-link";
import { CommentsSection } from "@/components/comments/comments-section";
import type { Viewer } from "@/components/comments/types";
import { ProfileInfo } from "./profile-info";
import { ProfileProject } from "./profile-project";
import { formatDate } from "@/lib/utils";
import type { Comment, ProfileCard, ProfileMember, Project } from "@/types";

/** Публичная страница профиля: обложка, сведения, проекты, ссылки и обсуждение. */
export function ProfileView({
  profile, projects, members, comments, viewer, favorite, signedIn,
}: {
  profile: ProfileCard;
  projects: Project[];
  members: ProfileMember[];
  comments: Comment[];
  viewer: Viewer;
  favorite: boolean;
  signedIn: boolean;
}) {
  const layout = profile.layout_key;
  const isMusic = layout === "musician";
  const isCompany = layout === "company";
  const is3d = layout === "3d";
  const publicProjects = projects.filter((project) => project.visibility === "public");
  const parseArr = (value: unknown): { label: string; url: string }[] => {
    if (Array.isArray(value)) return value as { label: string; url: string }[];
    if (typeof value === "string") {
      try {
        const parsed = JSON.parse(value);
        return Array.isArray(parsed) ? (parsed as { label: string; url: string }[]) : [];
      } catch {
        return [];
      }
    }
    return [];
  };
  const parseObj = (value: unknown): Record<string, unknown> => {
    if (value && typeof value === "object" && !Array.isArray(value)) return value as Record<string, unknown>;
    if (typeof value === "string") {
      try {
        const parsed = JSON.parse(value);
        return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : {};
      } catch {
        return {};
      }
    }
    return {};
  };
  const socials = parseArr(profile.socials);
  const links = parseArr(profile.links);
  const details = parseObj(profile.details);

  return (
    <article className="public-profile">
      <div className="profile-cover">
        <AssetImage assetId={profile.cover_asset_id} alt={`Обложка профиля ${profile.name}`} fallback={profile.name} />
      </div>

      <div className="container">
        <div className="profile-identity">
          <AssetImage assetId={profile.avatar_asset_id} alt={`Аватар ${profile.name}`} className="profile-identity__avatar" fallback={profile.name} />
          <div style={{ flex: 1, minWidth: "min(100%, 360px)" }}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
              <span className="tag tag--accent">{profile.type_name}</span>
              {profile.category_name && <span className="tag">{profile.category_name}</span>}
            </div>
            <h1 className="profile-identity__name">{profile.name}</h1>
            <p className="profile-identity__tagline">{profile.tagline}</p>
            <div className="eyebrow" style={{ marginTop: 14, display: "flex", flexWrap: "wrap", gap: 16 }}>
              <span style={{ display: "inline-flex", gap: 6, alignItems: "center" }}><CalendarDays size={13} aria-hidden="true" /> Опубликован {formatDate(profile.published_at ?? profile.created_at)}</span>
              <span>Проектов: {publicProjects.length}</span>
              <span>Обсуждений: {comments.length}</span>
            </div>
          </div>
          {signedIn ? (
            <FavoriteButton profileId={profile.id} initialFavorite={favorite} signedIn />
          ) : (
            <FavoriteLink profileId={profile.id} nextPath={`/${profile.type_slug}/${profile.slug}`} />
          )}
        </div>

        <section className="profile-section profile-section--intro">
          <div className="profile-intro-grid">
            <div>
              <div className="eyebrow">О профиле</div>
              <p style={{ fontSize: "clamp(18px, 2vw, 24px)", lineHeight: 1.5, marginTop: 14, whiteSpace: "pre-wrap" }}>
                {profile.description || profile.tagline}
              </p>
            </div>
            <ProfileInfo profile={profile} />
          </div>
        </section>

        {isCompany && (
          <>
            {Array.isArray(details.services) && details.services.length > 0 ? (
              <section className="profile-section">
                <h2 className="profile-section__title">Направления и услуги</h2>
                <div className="service-grid">
                  {(details.services as string[]).map((service) => <div className="service-card" key={service}><Building2 size={18} aria-hidden="true" /><span>{service}</span></div>)}
                </div>
              </section>
            ) : null}
            {members.length > 0 && (
              <section className="profile-section">
                <h2 className="profile-section__title">Команда</h2>
                <div className="team-grid">
                  {members.map((member) => (
                    <div className="team-card" key={member.id}>
                      <AssetImage assetId={member.avatar_asset_id} alt={member.display_name} className="team-card__avatar" fallback={member.display_name} />
                      <strong>{member.display_name}</strong>
                      <span className="eyebrow">{member.position || member.role}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}
            {Array.isArray(details.clients) && details.clients.length > 0 ? (
              <section className="profile-section">
                <h2 className="profile-section__title">Клиенты и партнёры</h2>
                <div className="chip-row">{(details.clients as string[]).map((client) => <span className="tag" key={client}>{client}</span>)}</div>
              </section>
            ) : null}
          </>
        )}

        {isMusic && (
          <section className="profile-section">
            <div style={{ display: "flex", alignItems: "end", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
              <h2 className="profile-section__title">Релизы и композиции</h2>
              <span className="eyebrow"><Music2 size={14} aria-hidden="true" /> Аудио воспроизводится прямо в профиле</span>
            </div>
          </section>
        )}

        {is3d && (
          <section className="profile-section">
            <h2 className="profile-section__title">Рендеры и визуализация</h2>
            <p style={{ color: "var(--muted)" }}>Галерея работ, анимации и дополнительные материалы собраны по проектам ниже.</p>
          </section>
        )}

        <section className="profile-section" id="projects">
          <h2 className="profile-section__title">{isMusic ? "Музыкальные работы" : isCompany ? "Реализованные проекты" : "Проекты и работы"}</h2>
          <div className="profile-projects-list">
            {publicProjects.map((project) => <ProfileProject key={project.id} project={project} layout={layout} />)}
            {!publicProjects.length && <div className="empty">Публичных проектов пока нет.</div>}
          </div>
        </section>

        {(socials.length > 0 || links.length > 0) && (
          <section className="profile-section">
            <h2 className="profile-section__title">Ссылки</h2>
            <div className="link-list">
              {[...socials, ...links].map((link, index) => (
                <a className="link-row" href={link.url} key={`${link.label}-${index}`} target="_blank" rel="noreferrer noopener">
                  <span>{link.label}</span><ArrowUpRight size={16} aria-hidden="true" />
                </a>
              ))}
              {members.some((member) => member.user_id) && (
                <div className="eyebrow" style={{ marginTop: 14, display: "flex", gap: 6, alignItems: "center" }}>
                  <Users size={13} aria-hidden="true" /> У профиля есть участники с аккаунтами на платформе
                </div>
              )}
            </div>
          </section>
        )}

        <CommentsSection
          profileId={profile.id}
          comments={comments}
          viewer={viewer}
          loginPath={`/${profile.type_slug}/${profile.slug}`}
        />
      </div>
    </article>
  );
}
