"use client"

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { House } from "lucide-react"
import { usePathname, useRouter } from "next/navigation"

const NAV_MODULES = [
  {
    label: "题目生成",
    href: "generator",
  },
  {
    label: "对话练习",
    href: "chat",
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
            <TabsList className="bg-background mb-3 h-auto -space-x-px p-0 shadow-sm shadow-black/5 rtl:space-x-reverse">
              {NAV_MODULES.map((mod) => (
                <TabsTrigger
                  key={mod.href}
                  value={mod.href}
                  className="border-border data-[state=active]:bg-muted data-[state=active]:after:bg-primary relative overflow-hidden rounded-none border py-2 after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 first:rounded-s last:rounded-e"
                  tabIndex={0}
                  aria-label={mod.label}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      handleTabChange(mod.href)
                    }
                  }}
                >
                  <House
                    className="-ms-0.5 me-1.5 opacity-60"
                    size={16}
                    strokeWidth={2}
                    aria-hidden="true"
                  />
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
