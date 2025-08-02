import { z } from "zod"
import { fakerZH_CN as faker } from "@faker-js/faker"

// Define the schema for a user item according to the requirements.
export const ItemSchema = z.object({
  id: z.string(),
  username: z.string(),
  name: z.string(),
  department: z.string(),
  role: z.string(),
  status: z.enum(["Enabled", "Disabled"]),
  creationTime: z.date(),
})

// Infer the TypeScript type from the Zod schema.
export type Item = z.infer<typeof ItemSchema>

// Generate an array of mock user data.
export const data: Item[] = Array.from({ length: 50 }, (_, index) => ({
  id: `USER${(index + 1).toString().padStart(4, "0")}`,
  username: faker.internet.userName(),
  name: faker.person.fullName(),
  department: faker.commerce.department(),
  role: faker.helpers.arrayElement([
    "管理员",
    "开发人员",
    "设计师",
    "测试员",
    "项目经理",
  ]),
  status: faker.helpers.arrayElement(["Enabled", "Disabled"] as const),
  creationTime: faker.date.past({ years: 2 }),
}))
