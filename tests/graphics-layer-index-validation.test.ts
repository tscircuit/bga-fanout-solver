import { expect, test } from "bun:test"
import { getGraphicsLayerIndex } from "../lib/visualize/getGraphicsLayerIndex"

test("getGraphicsLayerIndex trims whitespace and rejects invalid inner layer indexes", () => {
  expect(getGraphicsLayerIndex(" top , bottom", 4)).toBe(0)
  expect(getGraphicsLayerIndex("inner1", 4)).toBe(1)
  expect(getGraphicsLayerIndex("inner2", 4)).toBe(2)
  expect(getGraphicsLayerIndex("inner0", 4)).toBeNull()
  expect(getGraphicsLayerIndex("inner3", 4)).toBeNull()
  expect(getGraphicsLayerIndex("inner1", 2)).toBeNull()
})
