"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import React from "react"

const submodules = [
  {
    label: "实时预警",
    href: "/alerts/active-alerts",
  },
  {
    label: "历史事件记录",
    href: "/alerts/alert-history",
  },
  {
    label: "预警规则配置",
    href: "/alerts/alert-rules",
  },
]

const AlertsLayout = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname()

  return (
    <div className="flex h-full w-full flex-col">
      <header className="bg-background w-full flex-none border-b">
        <nav className="flex items-center gap-x-8 px-6" aria-label="Tabs">
          {submodules.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`group relative py-5 text-sm font-medium transition-colors duration-200 ease-in-out ${
                  isActive
                    ? "text-primary"
                    : "text-muted-foreground hover:text-primary"
                }`}
              >
                {item.label}
                <span
                  className={`bg-primary absolute bottom-0 left-0 block h-0.5 transition-transform duration-300 ease-out group-hover:scale-x-100 ${
                    isActive ? "scale-x-100" : "scale-x-0"
                  }`}
                  style={{ transformOrigin: "center" }}
                />
              </Link>
            )
          })}
        </nav>
      </header>
      <div className="bg-muted/30 w-full flex-1">{children}</div>
    </div>
  )
}

export default AlertsLayout
