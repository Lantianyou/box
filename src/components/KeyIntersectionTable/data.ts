import { z } from "zod"
import { fakerZH_CN as faker } from "@faker-js/faker"

// 定义路口状态的枚举
const statusEnum = z.enum(["畅通", "缓行", "拥堵", "严重拥堵"])

// 定义数据结构和校验规则
export const ItemSchema = z.object({
  id: z.string(),
  intersectionName: z.string().min(1, "路口名称不能为空"),
  area: z.string().min(1, "所属区域不能为空"),
  congestionIndex: z.number().min(0, "拥堵指数不能为负"),
  status: statusEnum,
  // 增加经纬度以支持地图联动
  latitude: z.number(),
  longitude: z.number(),
})

// 推断出 TypeScript 类型
export type Item = z.infer<typeof ItemSchema>

// 生成模拟数据
export const data: Item[] = Array.from({ length: 50 }, (_, index) => {
  const streetA = faker.location.street()
  const streetB = faker.location.street()
  return {
    id: `intersection-${index + 1}`,
    intersectionName: `${streetA}与${streetB}交叉口`,
    area: faker.helpers.arrayElement([
      "思明区",
      "湖里区",
      "集美区",
      "海沧区",
      "同安区",
      "翔安区",
    ]),
    congestionIndex: parseFloat(
      faker.number.float({ min: 0, max: 10, precision: 0.01 }).toFixed(2),
    ),
    status: faker.helpers.arrayElement([
      "畅通",
      "缓行",
      "拥堵",
      "严重拥堵",
    ] as const),
    latitude: parseFloat(
      faker.location.latitude({ min: 24.4, max: 24.9, precision: 6 }),
    ),
    longitude: parseFloat(
      faker.location.longitude({ min: 117.9, max: 118.3, precision: 6 }),
    ),
  }
})
