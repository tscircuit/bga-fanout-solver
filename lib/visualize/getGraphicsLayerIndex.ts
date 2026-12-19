export const getGraphicsLayerIndex = (
  layer: string | undefined,
  layerCount: number,
): number | null => {
  if (!layer) {
    return null
  }

  const firstLayer = layer.split(",")[0]?.trim()
  if (!firstLayer) {
    return null
  }

  const zLayerMatch = /^z(\d+)$/.exec(firstLayer)
  if (zLayerMatch) {
    return Number(zLayerMatch[1])
  }
  if (firstLayer === "top") {
    return 0
  }
  if (firstLayer === "bottom") {
    return layerCount - 1
  }

  const innerLayerMatch = /^inner([1-9]\d*)$/.exec(firstLayer)
  if (innerLayerMatch) {
    const innerIndex = Number(innerLayerMatch[1])
    return innerIndex < layerCount - 1 ? innerIndex : null
  }

  return null
}
