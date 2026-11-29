import type { SimpleRouteJson } from "@tscircuit/core"
import { toCanonical } from "./geometry"
import type { LayeredSegment, LayeredVia } from "./types"

export interface ExtractPreviousTraceGeometryInput {
  traces: NonNullable<SimpleRouteJson["traces"]>
  axisSign: 1 | -1
}

export const extractPreviousTraceGeometry = ({
  traces,
  axisSign,
}: ExtractPreviousTraceGeometryInput): {
  previousSegments: LayeredSegment[]
  previousVias: LayeredVia[]
} => {
  const previousSegments: LayeredSegment[] = []
  const previousVias: LayeredVia[] = []

  for (const trace of traces) {
    let cursor: { x: number; y: number; layer: string } | undefined

    for (const routePoint of trace.route) {
      if (routePoint.route_type === "wire") {
        const current = toCanonical(axisSign, routePoint)
        if (
          cursor &&
          cursor.layer === routePoint.layer &&
          Math.hypot(current.x - cursor.x, current.y - cursor.y) > 1e-6
        ) {
          previousSegments.push({
            a: { x: cursor.x, y: cursor.y },
            b: current,
            layer: routePoint.layer,
            connectionName: trace.connection_name,
          })
        }
        cursor = { ...current, layer: routePoint.layer }
      } else if (routePoint.route_type === "via") {
        const viaPoint = toCanonical(axisSign, routePoint)
        if (cursor) {
          const matchesForward = cursor.layer === routePoint.from_layer
          const matchesReverse = cursor.layer === routePoint.to_layer
          if (
            (matchesForward || matchesReverse) &&
            Math.hypot(viaPoint.x - cursor.x, viaPoint.y - cursor.y) > 1e-6
          ) {
            previousSegments.push({
              a: { x: cursor.x, y: cursor.y },
              b: viaPoint,
              layer: cursor.layer,
              connectionName: trace.connection_name,
            })
          }
          const exitLayer =
            matchesReverse && !matchesForward
              ? routePoint.from_layer
              : routePoint.to_layer
          cursor = { ...viaPoint, layer: exitLayer }
        } else {
          cursor = { ...viaPoint, layer: routePoint.to_layer }
        }
        previousVias.push({
          ...viaPoint,
          fromLayer: routePoint.from_layer,
          toLayer: routePoint.to_layer,
        })
      } else if (routePoint.route_type === "jumper") {
        const startPt = toCanonical(axisSign, routePoint.start)
        const endPt = toCanonical(axisSign, routePoint.end)
        if (
          cursor &&
          cursor.layer === routePoint.layer &&
          Math.hypot(startPt.x - cursor.x, startPt.y - cursor.y) > 1e-6
        ) {
          previousSegments.push({
            a: { x: cursor.x, y: cursor.y },
            b: startPt,
            layer: routePoint.layer,
            connectionName: trace.connection_name,
          })
        }
        if (Math.hypot(endPt.x - startPt.x, endPt.y - startPt.y) > 1e-6) {
          previousSegments.push({
            a: startPt,
            b: endPt,
            layer: routePoint.layer,
            connectionName: trace.connection_name,
          })
        }
        cursor = { ...endPt, layer: routePoint.layer }
      } else {
        cursor = undefined
      }
    }
  }

  return { previousSegments, previousVias }
}
