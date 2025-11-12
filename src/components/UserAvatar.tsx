import avatarPlaceholder from "@/assets/avatar-placeholder.png";
import { cn } from "@/lib/utils";
import Image from "next/image";

interface UserAvatarProps {
  avatarUrl: string | null | undefined;
  size?: number;
  className?: string;
}

export default function UserAvatar({
  avatarUrl,
  size,
  className,
}: UserAvatarProps) {
  const cacheBustedUrl = avatarUrl ? `${avatarUrl}?t=${Date.now()}` : avatarPlaceholder;

  return (
    <Image
      src={cacheBustedUrl}
      alt="User avatar"
      width={size ?? 48}
      height={size ?? 48}
      style={{
        width: size ? `${size}px` : '48px',
        height: size ? `${size}px` : '48px',
      }}
      className={cn(
        "aspect-square flex-none rounded-full bg-secondary object-cover",
        className,
      )}
    />
  );
}

