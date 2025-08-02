import { z } from "zod"
import { fakerZH_CN as faker } from "@faker-js/faker"

// 定义方案状态的枚举
const solutionStatus = ["已应用", "未应用", "草稿"] as const

// 定义 Zod Schema
export const ItemSchema = z.object({
  id: z.string().uuid(),
  solutionName: z.string(),
  appliedIntersection: z.string(),
  status: z.enum(solutionStatus),
  creator: z.string(),
  lastModifiedTime: z.date(),
})

// 从 Schema 推断 TypeScript 类型
export type Item = z.infer<typeof ItemSchema>

// 生成模拟数据
export const data: Item[] = Array.from({ length: 50 }, () => {
  const roadName = faker.location.street()
  return {
    id: faker.string.uuid(),
    solutionName: `${roadName}智能信控方案`,
    appliedIntersection: `${roadName}与${faker.location.street()}交叉口`,
    status: faker.helpers.arrayElement(solutionStatus),
    creator: faker.person.fullName(),
    lastModifiedTime: faker.date.recent({ days: 30 }),
  }
})
