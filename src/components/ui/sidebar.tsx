import * as React from "react";
import { Sidebar as ShadcnSidebar, SidebarContent, SidebarFooter } from "@shadcn/ui";

export function Sidebar(props: React.ComponentProps<typeof ShadcnSidebar>) {
  return <ShadcnSidebar {...props} />;
}

export { SidebarContent, SidebarFooter };
