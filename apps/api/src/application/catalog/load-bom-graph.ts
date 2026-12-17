import { MAX_BOM_DEPTH, type BomGraph } from '../../domain/catalog/bom-rules.js';
import type { ProductStore } from '../../domain/catalog/catalog-ports.js';

export async function loadBomGraph(
  products: ProductStore,
  startIds: readonly string[],
): Promise<BomGraph> {
  const graph = new Map<string, readonly string[]>();
  const visited = new Set<string>();
  let frontier = [...new Set(startIds)];
  for (let level = 0; level <= MAX_BOM_DEPTH && frontier.length > 0; level += 1) {
    frontier.forEach((id) => visited.add(id));
    const children = await products.componentIdsOf(frontier);
    for (const [kitId, componentIds] of children) graph.set(kitId, componentIds);
    frontier = [...new Set([...children.values()].flat())].filter((id) => !visited.has(id));
  }
  return graph;
}
