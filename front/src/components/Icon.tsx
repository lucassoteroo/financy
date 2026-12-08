import React from "react";

interface IconProps {
  name: string;
  className?: string;
}

export function Icon({ name, className = "h-4 w-4" }: IconProps) {
  const iconUrl = new URL(`../assets/icons/${name}.svg`, import.meta.url).href;

  return (
    <span
      aria-hidden="true"
      className={`inline-block shrink-0 bg-current ${className}`}
      style={{
        maskImage: `url("${iconUrl}")`,
        maskPosition: "center",
        maskRepeat: "no-repeat",
        maskSize: "contain",
      }}
    />
  );
}