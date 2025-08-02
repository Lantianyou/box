import { z } from "zod"
import { fakerZH_CN as faker } from "@faker-js/faker"

// 1. 结构化数据显示：以表格形式清晰地列出查询结果，每行代表一个数据记录，每列代表一个数据维度（如：时间、路口名称、指标类型、数值等）。
// 2. 客户端分页：当查询结果数量较多时，表格下方会提供分页控件（如：上一页、下一页、页码跳转）。
// 3. 列排序：用户可以点击表头对任意列进行升序或降序排序。

const metricTypes = ["饱和度", "排队长度", "延误指数", "流量"] as const
const intersectionNames = [
  "文一路/学院路口",
  "天目山路/古翠路口",
  "凤起路/延安路口",
  "解放路/建国路口",
] as const

export const ItemSchema = z.object({
  id: z.string(),
  timestamp: z.date(),
  intersectionName: z.string(),
  metricType: z.enum(metricTypes),
  value: z.number(),
})

export type Item = z.infer<typeof ItemSchema>

export const data: Item[] = Array.from({ length: 100 }, (_, i) => ({
  id: `record-${i + 1}`,
  timestamp: faker.date.recent({ days: 30 }),
  intersectionName: faker.helpers.arrayElement(intersectionNames),
  metricType: faker.helpers.arrayElement(metricTypes),
  value: faker.number.float({ min: 0, max: 200, fractionDigits: 2 }),
}))
