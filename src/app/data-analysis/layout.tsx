"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import React from "react"

const submodules = [
  {
    label: "效能评估报告",
    href: "/data-analysis/performance-report",
  },
  {
    label: "优化前后对比",
    href: "/data-analysis/comparison-analysis",
  },
  {
    label: "交通趋势分析",
    href: "/data-analysis/trend-analysis",
  },
  {
    label: "自定义数据查询",
    href: "/data-analysis/custom-query",
  },
]

const DataAnalysisLayout = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname()

  return (
    <div className="flex h-full w-full flex-col">
      <header className="border-border/40 bg-background/95 supports-[backdrop-filter]:bg-background/60 sticky top-0 z-30 w-full border-b backdrop-blur">
        <nav className="flex h-16 items-center px-8">
          <div className="flex items-center gap-x-10">
            {submodules.map((item) => {
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group relative py-2"
                >
                  <span
                    className={`text-sm font-semibold tracking-wide transition-colors duration-300 ${
                      isActive
                        ? "text-primary"
                        : "text-muted-foreground group-hover:text-primary/90"
                    }`}
                  >
                    {item.label}
                  </span>
                  <span
                    className={`bg-primary absolute bottom-0 left-0 h-[3px] w-full origin-center transform rounded-full transition-transform duration-300 ease-in-out ${
                      isActive
                        ? "scale-x-100"
                        : "scale-x-0 group-hover:scale-x-100"
                    }`}
                  />
                </Link>
              )
            })}
          </div>
        </nav>
      </header>
      <div className="bg-muted/30 w-full flex-1">{children}</div>
    </div>
  )
}

export default DataAnalysisLayout
