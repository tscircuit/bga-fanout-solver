import { expect, test } from "bun:test"
import { buildFanoutModel } from "../lib"
import { loadFixture } from "./helpers"

test("retains incoming and outgoing wire segments connected to vias in previousSegments", async () => {
  const input = await loadFixture("am62l-soc-fanout")
  const withPreexistingViaTrace = structuredClone(input)
  withPreexistingViaTrace.traces = [
    {
      type: "pcb_trace",
      pcb_trace_id: "preexisting_via_trace",
      connection_name: "net_blocker",
      route: [
        {
          route_type: "wire",
          x: -2,
          y: -1,
          width: 0.09,
          layer: "top",
        },
        {
          route_type: "via",
          x: -2,
          y: 1,
          from_layer: "top",
          to_layer: "inner1",
        },
        {
          route_type: "wire",
          x: -4,
          y: 1,
          width: 0.09,
          layer: "inner1",
        },
      ],
    },
  ]

  const model = buildFanoutModel(withPreexistingViaTrace)
  expect(model.previousVias).toHaveLength(1)
  expect(model.previousSegments).toHaveLength(2)
  expect(
    model.previousSegments.some(
      (segment) =>
        segment.layer === "top" && segment.connectionName === "net_blocker",
    ),
  ).toBe(true)
  expect(
    model.previousSegments.some(
      (segment) =>
        segment.layer === "inner1" && segment.connectionName === "net_blocker",
    ),
  ).toBe(true)
})
