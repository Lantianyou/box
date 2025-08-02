"use client"

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import {
  LayoutDashboard,
  TrafficSignal,
  RadioTower,
  BarChart3,
  Siren,
  Settings,
} from "lucide-react"

const menuItems = [
  {
    label: "实时交通态势",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "信号配时管理",
    href: "/signal-management/plan-library",
    icon: TrafficSignal,
  },
  {
    label: "远程控制调度",
    href: "/remote-dispatch/plan-deployment",
    icon: RadioTower,
  },
  {
    label: "数据分析报告",
    href: "/data-analysis/performance-report",
    icon: BarChart3,
  },
  {
    label: "事件与预警",
    href: "/alerts/active-alerts",
    icon: Siren,
  },
  {
    label: "系统管理",
    href: "/system-settings/user-management",
    icon: Settings,
  },
]

export function AppSidebar() {
  return (
    <Sidebar>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>交通指挥中心</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.label}>
                  <SidebarMenuButton asChild>
                    <a href={item.href}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  )
}
