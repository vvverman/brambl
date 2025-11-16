import * as React from "react";
import { Badge as ShadcnBadge } from "shadcn/ui";

export function Badge(props: React.ComponentProps<typeof ShadcnBadge>) {
  return <ShadcnBadge {...props} />;
}
