"use client"

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"
import { usePathname, useRouter } from "next/navigation"

const NAV_MODULES = [
  {
    label: "亮度控制",
    href: "brightness-control",
  },
  {
    label: "设备管理",
    href: "device-management",
  },
  {
    label: "设置",
    href: "settings",
  },
] as const

export default function Layout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const currentPath = pathname.split("/").pop()

  const handleTabChange = (value: string) => {
    if (value !== pathname) {
      router.push(value)
    }
  }

  return (
    <div className="flex min-h-screen w-full flex-col">
      <header className="w-full border-b">
        <nav className="container mx-auto ml-4 flex h-16 items-center">
          <Tabs
            value={currentPath}
            onValueChange={handleTabChange}
            className="w-full"
          >
            <TabsList className="gap-2">
              {NAV_MODULES.map((mod) => (
                <TabsTrigger
                  key={mod.href}
                  value={mod.href}
                  className={cn(
                    "px-4 py-2 text-base font-medium",
                    "focus-visible:ring-ring focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none",
                  )}
                  tabIndex={0}
                  aria-label={mod.label}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      handleTabChange(mod.href)
                    }
                  }}
                >
                  {mod.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </nav>
      </header>
      {children}
    </div>
  )
}
