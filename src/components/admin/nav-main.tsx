import type { ReactNode } from "react"
import { Link } from "@tanstack/react-router"
import { IconChevronRight } from "@tabler/icons-react"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/src/components/ui/collapsible"
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/src/components/ui/sidebar"

export type AdminRoutePath =
  | "/admin"
  | "/admin/article-writer"
  | "/admin/generate-image"
  | "/admin/get-interviewed"
  | "/admin/generate-voice"
  | "/admin/write-article"
  | "/admin/my-draft"
  | "/admin/browser-ai"
  | "/admin/browser-ai/text-generation"
  | "/admin/browser-ai/speech-recognition"
  | "/admin/browser-ai/text-to-speech"
  | "/admin/browser-ai/feature-extraction"
  | "/admin/browser-ai/translation"
  | "/admin/browser-ai/text-classification"
  | "/admin/browser-ai/question-answering"
  | "/admin/stats"
  | "/"

export interface AdminNavSubItem {
  title: string
  to: AdminRoutePath
  active?: boolean
}

export interface AdminNavItem {
  title: string
  to?: AdminRoutePath
  icon?: ReactNode
  active?: boolean
  items?: AdminNavSubItem[]
}

export function NavMain({ items }: { items: AdminNavItem[] }) {
  return (
    <SidebarGroup>
      <SidebarGroupContent className="flex flex-col gap-2">
        <SidebarMenu>
          {items.map((item) =>
            item.items && item.items.length > 0 ? (
              <Collapsible
                key={item.title}
                asChild
                defaultOpen={item.active}
                className="group/collapsible"
              >
                <SidebarMenuItem>
                  <CollapsibleTrigger asChild>
                    <SidebarMenuButton tooltip={item.title} isActive={item.active}>
                      {item.icon}
                      <span>{item.title}</span>
                      <IconChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                    </SidebarMenuButton>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <SidebarMenuSub>
                      {item.items.map((subItem) => (
                        <SidebarMenuSubItem key={subItem.title}>
                          <SidebarMenuSubButton asChild isActive={subItem.active}>
                            <Link to={subItem.to} viewTransition>
                              <span>{subItem.title}</span>
                            </Link>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      ))}
                    </SidebarMenuSub>
                  </CollapsibleContent>
                </SidebarMenuItem>
              </Collapsible>
            ) : (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton asChild tooltip={item.title} isActive={item.active}>
                  <Link to={item.to ?? "/admin"} viewTransition>
                    {item.icon}
                    <span>{item.title}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            )
          )}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}
