import { z } from "zod"
import { fakerZH_CN as faker } from "@faker-js/faker"

// Define the schema for an intersection
export const ItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  administrativeArea: z.string(),
  lat: z.number(),
  lng: z.number(),
})

// Infer the type from the schema
export type Item = z.infer<typeof ItemSchema>

// Generate mock data
export const data: Item[] = Array.from({ length: 100 }, () => ({
  id: `INT-${faker.string.alphanumeric({ length: 6, casing: "upper" })}`,
  name: `${faker.location.street()}与${faker.location.street()}路口`,
  administrativeArea: faker.location.county(),
  lat: faker.location.latitude({ min: 39.8, max: 40.1, precision: 6 }), // Centered around Beijing for realism
  lng: faker.location.longitude({ min: 116.2, max: 116.6, precision: 6 }),
}))

// Generate a list of unique administrative areas for filtering
export const administrativeAreas = [
  ...new Set(data.map((item) => item.administrativeArea)),
]
