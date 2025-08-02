import { z } from "zod"
import { fakerZH_CN as faker } from "@faker-js/faker"

/**
 * Schema for a single intersection point on the map.
 * Represents a node in the trunk line.
 */
const IntersectionSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  coordinates: z.object({
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
  }),
})

/**
 * Schema for a trunk line.
 * A trunk line is defined by its ID, name, and a path consisting of an ordered array of intersections.
 */
export const ItemSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  path: z.array(IntersectionSchema),
})

/**
 * Type definition for a trunk line, inferred from the Zod schema.
 */
export type Item = z.infer<typeof ItemSchema>

/**
 * Generates a single mock trunk line with a variable number of intersections.
 * The intersections are generated to form a somewhat coherent path for visualization.
 * @returns {Item} A mock trunk line object.
 */
const createMockTrunkLine = (): Item => {
  const intersectionCount = faker.number.int({ min: 5, max: 15 })
  // Base coordinates to generate a path from
  const baseLat = faker.location.latitude()
  const baseLng = faker.location.longitude()

  return {
    id: faker.string.uuid(),
    name: `主干线 ${faker.string.alphanumeric(5).toUpperCase()}`,
    path: Array.from({ length: intersectionCount }, (_, index) => {
      // Create a somewhat linear but slightly randomized path
      const lat =
        baseLat + index * 0.01 + faker.number.float({ min: -0.005, max: 0.005 })
      const lng =
        baseLng + index * 0.01 + faker.number.float({ min: -0.005, max: 0.005 })
      return {
        id: faker.string.uuid(),
        name: `${faker.location.street()}路口`,
        coordinates: {
          lat: parseFloat(lat.toFixed(6)),
          lng: parseFloat(lng.toFixed(6)),
        },
      }
    }),
  }
}

/**
 * An array of mock trunk line data for the TrunkLineMapDisplay component.
 */
export const data: Item[] = Array.from({ length: 8 }, createMockTrunkLine)
