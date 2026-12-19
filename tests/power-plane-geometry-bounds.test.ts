import { expect, test } from "bun:test"
import type { SimpleRouteJson } from "@tscircuit/core"
import {
  isTopPathLegal,
  isViaLegal,
  layerIndex,
  segmentDistance,
} from "../lib/model/powerPlanePlanning"
import type { FanoutModel } from "../lib/model/types"

const makeSyntheticModel = (): FanoutModel => {
  const input: SimpleRouteJson = {
    layerCount: 4,
    minTraceWidth: 0.1,
    nominalTraceWidth: 0.1,
    minViaPadDiameter: 0.4,
    minViaHoleDiameter: 0.2,
    minTraceToPadEdgeClearance: 0.1,
    minViaEdgeToPadEdgeClearance: 0.1,
    defaultObstacleMargin: 0.1,
    obstacles: [
      {
        type: "rect",
        center: { x: 0, y: 0 },
        width: 1,
        height: 1,
        layers: ["top"],
        connectedTo: ["foreign"],
      },
    ],
    connections: [],
    bounds: { minX: -5, maxX: 5, minY: -5, maxY: 5 },
  }
  return {
    input,
    rules: {
      traceWidth: 0.1,
      traceClearance: 0.1,
      traceToPadClearance: 0.1,
      traceToViaClearance: 0.1,
      viaDiameter: 0.4,
      viaHoleDiameter: 0.2,
      viaToPadClearance: 0.1,
      viaToViaCenter: 0.5,
    },
    nets: [],
    pads: [],
    componentId: "bga",
    axisSign: 1,
    pitchX: 0.5,
    pitchY: 0.5,
    padBounds: { minX: -1, maxX: 1, minY: -1, maxY: 1 },
    routingBounds: { minX: -5, maxX: 5, minY: -5, maxY: 5 },
    previousSegments: [],
    previousVias: [],
  }
}

test("power plane geometry checks short crossings, via routing bounds, exact obstacle clearance, and inner layer indexes", () => {
  // Two short perpendicular segments crossing at (0.00025, 0) must report 0 distance
  expect(
    segmentDistance(
      { x: 0, y: 0 },
      { x: 0.0005, y: 0 },
      { x: 0.00025, y: -0.0005 },
      { x: 0.00025, y: 0.0005 },
    ),
  ).toBe(0)

  const model = makeSyntheticModel()
  const netKey = "off-board:gnd"

  // Via completely outside routingBounds or overhanging by viaRadius (0.2) is illegal
  expect(
    isViaLegal({ model, via: { x: 6, y: 0 }, netKey, committedGeometry: [] }),
  ).toBe(false)
  expect(
    isViaLegal({
      model,
      via: { x: 4.9, y: 0 },
      netKey,
      committedGeometry: [],
    }),
  ).toBe(false)
  expect(
    isViaLegal({
      model,
      via: { x: 4.8, y: 0 },
      netKey,
      committedGeometry: [],
    }),
  ).toBe(true)

  // Obstacle is [-0.5, 0.5] x [-0.5, 0.5], traceWidth/2 + traceToPadClearance = 0.15 => exact clearance line at x = 0.65
  expect(
    isTopPathLegal({
      model,
      path: [
        { x: 0.65, y: -1 },
        { x: 0.65, y: 1 },
      ],
      netKey,
      ignoredPadIds: new Set(),
      powerPads: [],
      committedGeometry: [],
    }),
  ).toBe(true)
  expect(
    isTopPathLegal({
      model,
      path: [
        { x: 0.64, y: -1 },
        { x: 0.64, y: 1 },
      ],
      netKey,
      ignoredPadIds: new Set(),
      powerPads: [],
      committedGeometry: [],
    }),
  ).toBe(false)

  // Inner layers must be strictly 1..layerCount-2
  expect(layerIndex("top", 4)).toBe(0)
  expect(layerIndex("inner1", 4)).toBe(1)
  expect(layerIndex("inner2", 4)).toBe(2)
  expect(layerIndex("bottom", 4)).toBe(3)
  expect(layerIndex("inner0", 4)).toBe(Number.POSITIVE_INFINITY)
  expect(layerIndex("inner3", 4)).toBe(Number.POSITIVE_INFINITY)
  expect(layerIndex("inner1", 2)).toBe(Number.POSITIVE_INFINITY)
})
