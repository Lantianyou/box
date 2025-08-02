import { z } from "zod"
import { fakerZH_CN as faker } from "@faker-js/faker"

const ItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  location: z.string(),
  flag: z.string(),
  status: z.enum(["Active", "Inactive", "Pending"]),
  balance: z.number(),
})

export type Item = z.infer<typeof ItemSchema>

export const data: Item[] = Array.from({ length: 50 }, (_, index) => ({
  id: `user-${index + 1}`,
  name: faker.person.fullName(),
  email: faker.internet.email(),
  location: faker.location.city(),
  flag: faker.location.countryCode(),
  status: faker.helpers.arrayElement([
    "Active",
    "Inactive",
    "Pending",
  ] as const),
  balance: faker.number.float({ min: 0, max: 10000, fractionDigits: 2 }),
}))
