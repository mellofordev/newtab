import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
  } from "@/components/ui/sidebar"
import { Dot, Flower } from "lucide-react"
  
export function AppSidebar() {
    return (
      <Sidebar variant="floating">
        <SidebarHeader>
            <SidebarMenuButton>
                <span className="flex flex-row items-center gap-1">
                  <Flower className="w-4 h-4"/>
                  <h1 className="font-instrument-serif font-light italic text-sm">newtab</h1>
                  <span className="font-light"><Dot className="w-2 h-2"/></span>
                </span>
            </SidebarMenuButton>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Widgets</SidebarGroupLabel>
            <SidebarMenu>
                <SidebarMenuItem>
                    <SidebarMenuButton>
                    </SidebarMenuButton>
                </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter />
      </Sidebar>
    )
  }