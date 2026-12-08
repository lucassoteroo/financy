import React from "react";

interface ProfileAvatarProps {
  name: string;
  className?: string;
}

function ProfileAvatar({ name, className = "h-9 w-9 text-xs" }: ProfileAvatarProps) {
  const nameParts = name.trim().split(/\s+/).filter(Boolean);
  const initials = nameParts.length > 1
    ? `${nameParts[0][0]}${nameParts[nameParts.length - 1][0]}`
    : nameParts[0]?.slice(0, 2) ?? "";

  return (
    <span aria-hidden="true" className={`flex shrink-0 items-center justify-center rounded-full bg-[var(--gray-300)] font-semibold text-[var(--gray-800)] ${className}`}>
      {initials.toLocaleUpperCase("pt-BR")}
    </span>
  );
}

export default ProfileAvatar;