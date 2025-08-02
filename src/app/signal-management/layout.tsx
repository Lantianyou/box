"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import React from "react"

const submodules = [
  {
    label: "方案库管理",
    href: "/signal-management/plan-library",
  },
  {
    label: "配时优化与仿真",
    href: "/signal-management/plan-optimization",
  },
  {
    label: "干线协调管理",
    href: "/signal-management/corridor-management",
  },
]

const SignalManagementLayout = ({
  children,
}: {
  children: React.ReactNode
}) => {
  const pathname = usePathname()

  return (
    <div className="flex h-full w-full flex-col">
      <header className="border-border/40 bg-background/95 supports-[backdrop-filter]:bg-background/60 w-full flex-none border-b backdrop-blur">
        <div className="container flex h-14 max-w-screen-2xl items-center">
          <nav className="flex items-center gap-x-6 text-sm font-medium">
            {submodules.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                data-active={pathname === item.href}
                className="group text-muted-foreground hover:text-primary data-[active=true]:text-primary relative py-2 transition-colors duration-300"
              >
                <span>{item.label}</span>
                <span
                  className="bg-primary absolute bottom-0 left-0 block h-0.5 w-full scale-x-0 transform transition-transform duration-300 ease-out group-hover:scale-x-100 data-[active=true]:scale-x-100"
                  data-active={pathname === item.href}
                />
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <div className="w-full flex-1">{children}</div>
    </div>
  )
}

export default SignalManagementLayout
