import Link from "next/link";
import { Heart } from "lucide-react";
import { cn } from "@/lib/utils";

export function FavoriteLink({
  profileId,
  nextPath,
  compact = false,
}: {
  profileId: string;
  nextPath: string;
  compact?: boolean;
}) {
  return (
    <Link
      href={`/login?next=${encodeURIComponent(nextPath)}`}
      className={cn("btn btn--light", compact ? "btn--sm btn--icon" : "btn--sm")}
      aria-label="Войти, чтобы добавить в избранное"
      title="Войти, чтобы добавить в избранное"
      data-testid={`favorite-${profileId}`}
    >
      <Heart size={16} aria-hidden="true" />
    </Link>
  );
}
