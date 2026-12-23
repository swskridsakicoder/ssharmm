import { cache } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ProfileView } from "@/components/profiles/profile-view";
import { getCurrentUser } from "@/lib/auth/session";
import { getFavoriteIds } from "@/lib/data/account";
import { getProfileBySlug } from "@/lib/data/profiles";
import { pageSeo } from "@/lib/seo";

export const dynamic = "force-dynamic";

type Params = { kind: string; slug: string };

const load = cache(async (kind: string, slug: string) => {
  const [data, user] = await Promise.all([getProfileBySlug(kind, slug), getCurrentUser()]);
  if (!data) return null;
  const favorites = user ? await getFavoriteIds(user.id) : [];
  return {
    ...data,
    favorite: favorites.includes(data.profile.id),
    signedIn: Boolean(user),
  };
});

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { kind, slug } = await params;
  const data = await load(kind, slug);
  if (!data) return { title: "???????? ?? ???????", robots: { index: false, follow: false } };
  const description = data.profile.tagline || data.profile.description.slice(0, 180);
  const path = `/${kind}/${slug}`;
  const image = data.profile.cover_asset_id ? `/api/media/${data.profile.cover_asset_id}` : undefined;
  return pageSeo({
    title: data.profile.name,
    description,
    path,
    type: "profile",
    image,
  });
}

export default async function ProfilePage({ params }: { params: Promise<Params> }) {
  const { kind, slug } = await params;
  const data = await load(kind, slug);
  if (!data) notFound();
  return <ProfileView {...data} />;
}
