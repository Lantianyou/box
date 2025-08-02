import { z } from "zod"
import { fakerZH_CN as faker } from "@faker-js/faker"

const IntersectionLocationSchema = z.object({
  id: z.string(),
  name: z.string(),
  latitude: z.number(),
  longitude: z.number(),
  congestion: z.enum(["low", "medium", "high"]),
})

export type Item = z.infer<typeof IntersectionLocationSchema>

export const data: Item[] = Array.from({ length: 20 }, () => ({
  id: faker.string.uuid(),
  name: `${faker.location.street()}与${faker.location.street()}交叉口`,
  latitude: faker.location.latitude({ min: 39.8, max: 40.1, precision: 6 }),
  longitude: faker.location.longitude({ min: 116.2, max: 116.5, precision: 6 }),
  congestion: faker.helpers.arrayElement(["low", "medium", "high"] as const),
}))
