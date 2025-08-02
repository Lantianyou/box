"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import React from "react"

const submodules = [
  {
    label: "方案下发",
    href: "/remote-dispatch/plan-deployment",
  },
  {
    label: "路口手动控制",
    href: "/remote-dispatch/manual-control",
  },
  {
    label: "调度日志",
    href: "/remote-dispatch/dispatch-log",
  },
]

const RemoteDispatchLayout = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname()

  return (
    <div className="flex h-full w-full flex-col">
      <header className="border-border/40 bg-background/95 supports-[backdrop-filter]:bg-background/60 w-full flex-shrink-0 border-b backdrop-blur">
        <div className="flex h-16 w-full items-center px-4 md:px-6">
          <nav className="flex items-center space-x-2 lg:space-x-4">
            {submodules.map((link) => {
              const isActive = pathname === link.href
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className="group relative px-3 py-2 transition-colors"
                >
                  <span
                    className={`text-sm font-medium transition-colors ${isActive ? "text-primary" : "text-muted-foreground group-hover:text-primary"} `}
                  >
                    {link.label}
                  </span>
                  <div
                    className={`bg-primary absolute bottom-0 left-0 h-[2px] w-full origin-center scale-x-0 transition-transform duration-300 ease-out ${isActive ? "scale-x-100" : "group-hover:scale-x-100"} `}
                  />
                </Link>
              )
            })}
          </nav>
        </div>
      </header>
      <div className="w-full flex-grow p-4 md:p-6">{children}</div>
    </div>
  )
}

export default RemoteDispatchLayout
