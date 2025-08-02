import { z } from "zod"
import { fakerZH_CN as faker } from "@faker-js/faker"

// Define the schema for an event item based on the requirements.
const ItemSchema = z.object({
  id: z.string(),
  type: z.enum(["系统异常", "安全警报", "性能问题", "用户报告"]),
  description: z.string(),
  location: z.string(),
  level: z.enum(["低", "中", "高", "紧急"]),
  timestamp: z.date(),
  status: z.enum(["待处理", "处理中", "已解决", "已忽略"]),
})

// Infer the TypeScript type from the Zod schema.
export type Item = z.infer<typeof ItemSchema>

// Generate an array of mock data.
export const data: Item[] = Array.from({ length: 50 }, (_, index) => ({
  id: `EVT-${1001 + index}`,
  type: faker.helpers.arrayElement([
    "系统异常",
    "安全警报",
    "性能问题",
    "用户报告",
  ] as const),
  description: faker.company.catchPhrase(),
  location: faker.location.city(),
  level: faker.helpers.arrayElement(["低", "中", "高", "紧急"] as const),
  timestamp: faker.date.recent({ days: 30 }),
  status: faker.helpers.arrayElement([
    "待处理",
    "处理中",
    "已解决",
    "已忽略",
  ] as const),
}))
