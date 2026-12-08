import React from "react";

export function renderIcon(iconName: string, iconClass = "h-4 w-4") {
  const iconUrl = new URL(`../assets/icons/${iconName}.svg`, import.meta.url).href;

  return React.createElement("span", {
    "aria-hidden": true,
    className: `inline-block shrink-0 bg-current ${iconClass}`,
    style: {
      maskImage: `url("${iconUrl}")`,
      maskPosition: "center",
      maskRepeat: "no-repeat",
      maskSize: "contain",
    },
  });
}