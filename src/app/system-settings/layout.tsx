"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import React from "react"

const submodules = [
  {
    label: "用户管理",
    href: "/system-settings/user-management",
  },
  {
    label: "角色与权限",
    href: "/system-settings/role-permissions",
  },
  {
    label: "信控设备管理",
    href: "/system-settings/device-management",
  },
  {
    label: "操作日志",
    href: "/system-settings/operation-log",
  },
]

export default function SystemSettingsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()

  return (
    <div className="bg-background flex h-full w-full flex-col">
      <header className="bg-card/50 w-full flex-shrink-0 border-b backdrop-blur-sm">
        <nav className="flex h-16 items-center px-6 lg:px-8">
          <div className="flex h-full items-center space-x-8">
            {submodules.map((item) => {
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`group relative flex h-full items-center text-sm font-medium transition-colors duration-300 ${
                    isActive
                      ? "text-primary"
                      : "text-muted-foreground hover:text-primary"
                  }`}
                >
                  {item.label}
                  <span
                    className={`bg-primary absolute bottom-0 left-1/2 block h-[3px] -translate-x-1/2 rounded-t-full transition-all duration-300 ease-out ${
                      isActive ? "w-8" : "w-0 group-hover:w-8"
                    }`}
                  />
                </Link>
              )
            })}
          </div>
        </nav>
      </header>
      <div className="w-full flex-grow">{children}</div>
    </div>
  )
}
