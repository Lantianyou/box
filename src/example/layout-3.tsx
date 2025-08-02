"use client"

import { House } from "lucide-react"
import { usePathname, useRouter } from "next/navigation"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
} from "@/components/ui/breadcrumb"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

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
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <Select
                  onValueChange={handleTabChange}
                  defaultValue={currentPath}
                >
                  <SelectTrigger
                    id="select-database"
                    className="relative ps-9"
                    aria-label="Select database"
                  >
                    <div className="text-muted-foreground/80 pointer-events-none absolute inset-y-0 start-0 flex items-center justify-center ps-3 group-has-[[disabled]]:opacity-50">
                      <House size={16} strokeWidth={2} aria-hidden="true" />
                    </div>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {NAV_MODULES.map((mod) => (
                      <SelectItem key={mod.href} value={mod.href}>
                        {mod.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </nav>
      </header>
      {children}
    </div>
  )
}
