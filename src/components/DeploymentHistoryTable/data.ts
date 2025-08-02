import { z } from "zod"
import { fakerZH_CN as faker } from "@faker-js/faker"

const planNames = [
  "高峰时段优化方案",
  "夜间节能方案",
  "周末交通疏导方案",
  "节假日特别方案",
  "紧急事件应急预案",
]

const intersectionNames = [
  "中山路与黄兴路交叉口",
  "五一大道与芙蓉路交叉口",
  "解放西路与蔡锷路交叉口",
  "人民中路与韶山路交叉口",
  "劳动西路与书院路交叉口",
]

const ItemSchema = z.object({
  id: z.string(),
  deploymentTime: z.date(),
  operator: z.string(),
  targetIntersections: z.array(z.string()),
  selectedPlan: z.string(),
  status: z.enum(["Success", "Failed", "In Progress"]),
})

export type Item = z.infer<typeof ItemSchema>

export const data: Item[] = Array.from({ length: 50 }, (_, index) => ({
  id: `DH-${index + 1}`,
  deploymentTime: faker.date.past({ years: 1 }),
  operator: faker.person.fullName(),
  targetIntersections: faker.helpers.arrayElements(intersectionNames, {
    min: 1,
    max: 3,
  }),
  selectedPlan: faker.helpers.arrayElement(planNames),
  status: faker.helpers.arrayElement([
    "Success",
    "Failed",
    "In Progress",
  ] as const),
}))
