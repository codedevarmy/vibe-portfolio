import * as React from "react"
import { Link, useRouterState } from "@tanstack/react-router"
import { NavMain, type AdminNavItem } from "@/src/components/admin/nav-main"
import { NavUser } from "@/src/components/admin/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/src/components/ui/sidebar"
import {
  IconArrowLeft,
  IconChartBar,
  IconDashboard,
  IconInnerShadowTop,
  IconPencilPlus,
  IconPhotoSpark,
} from "@tabler/icons-react"

interface AppSidebarProps extends React.ComponentProps<typeof Sidebar> {
  user: {
    name: string
    email: string
    avatar?: string | null
  }
}

export function AppSidebar({ user, ...props }: AppSidebarProps) {
  const pathname = useRouterState({ select: (s) => s.location.pathname })

  const navMain: AdminNavItem[] = [
    {
      title: "Dashboard",
      to: "/admin",
      icon: <IconDashboard />,
      active: pathname === "/admin" || pathname === "/admin/",
    },
    {
      title: "Article Writer",
      to: "/admin/article-writer",
      icon: <IconPencilPlus />,
      active: pathname.startsWith("/admin/article-writer"),
    },
    {
      title: "Generate Image",
      to: "/admin/generate-image",
      icon: <IconPhotoSpark />,
      active: pathname.startsWith("/admin/generate-image"),
    },
    {
      title: "Stats",
      to: "/admin/stats",
      icon: <IconChartBar />,
      active: pathname.startsWith("/admin/stats"),
    },
    {
      title: "Back to Portfolio",
      to: "/",
      icon: <IconArrowLeft />,
      active: false,
    },
  ]

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:p-1.5!"
            >
              <Link to="/admin">
                <IconInnerShadowTop className="size-5!" />
                <span className="text-base font-semibold">Admin Workspace</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navMain} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
    </Sidebar>
  )
}
