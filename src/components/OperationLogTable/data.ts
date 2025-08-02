import { z } from "zod"
import { fakerZH_CN as faker } from "@faker-js/faker"

const ItemSchema = z.object({
  id: z.string(),
  timestamp: z.date(),
  operator: z.string(),
  description: z.string(),
})

export type Item = z.infer<typeof ItemSchema>

const generateRandomLog = (): Item => {
  const location = faker.location.streetAddress()
  const action = faker.helpers.arrayElement([
    "东西向直行",
    "南北向左转",
    "行人通行",
    "紧急清空",
    "信号灯配时优化",
    "设备重启",
  ])
  return {
    id: faker.string.uuid(),
    timestamp: faker.date.recent({ days: 30 }),
    operator: faker.person.fullName(),
    description: `对 “${location}” 执行了 “${action}” 操作。`,
  }
}

export const data: Item[] = Array.from({ length: 50 }, generateRandomLog).sort(
  (a, b) => b.timestamp.getTime() - a.timestamp.getTime(),
)
