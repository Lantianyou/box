import { z } from "zod"
import { fakerZH_CN as faker } from "@faker-js/faker"

// 定义预警数据的 Zod Schema
export const ItemSchema = z.object({
  id: z.string(),
  level: z.enum(["高", "中", "低"]),
  summary: z.string(),
  location: z.string(),
  timestamp: z.date(),
})

// 从 Schema 推断出 TypeScript 类型
export type Item = z.infer<typeof ItemSchema>

// 生成模拟预警摘要的辅助函数
const createAlertSummary = (): string => {
  return faker.helpers.arrayElement([
    `服务器 ${faker.internet.ip()} CPU 使用率超过 90%`,
    `数据库 ${faker.database.engine()} 响应延迟过高`,
    `应用 ${faker.commerce.productName()} 出现大量 500 错误`,
    `存储卷 ${faker.system.directoryPath()}/${faker.system.fileName()} 容量即将耗尽`,
    `网络设备 ${faker.string.alphanumeric(8).toUpperCase()} 流量异常`,
    `用户 ${faker.internet.userName()} 尝试登录失败次数过多`,
  ])
}

// 生成模拟数据
export const data: Item[] = Array.from({ length: 88 }, () => ({
  id: faker.string.uuid(),
  level: faker.helpers.arrayElement(["高", "中", "低"] as const),
  summary: createAlertSummary(),
  location: `数据中心 ${faker.helpers.arrayElement(["A", "B", "C"])}-${faker.number.int({ min: 1, max: 5 })}`,
  timestamp: faker.date.recent({ days: 7 }),
}))
