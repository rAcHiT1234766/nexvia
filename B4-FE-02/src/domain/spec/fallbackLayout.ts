import type { Position, WorkflowEdge } from '../types';

const COLUMN_WIDTH = 320;
const ROW_HEIGHT = 160;

/**
 * Positions for an imported file without a layout: each step goes one column to the right of
 * the step before it, and steps in the same column stack downwards. Unreachable steps get a
 * final column of their own.
 */
export function layoutLeftToRight(
  nodeIds: readonly string[],
  edges: readonly WorkflowEdge[],
  entryNodeId: string,
): Map<string, Position> {
  const targetsBySource = new Map<string, string[]>();
  for (const { source, target } of edges) {
    targetsBySource.set(source, [...(targetsBySource.get(source) ?? []), target]);
  }

  const columns = new Map([[entryNodeId, 0]]);
  // Iterating a Map also visits entries added during the loop.
  for (const [id, column] of columns) {
    for (const target of targetsBySource.get(id) ?? []) {
      if (!columns.has(target)) {
        columns.set(target, column + 1);
      }
    }
  }

  const lastColumn = Math.max(...columns.values()) + 1;
  const rowsUsed = new Map<number, number>();
  return new Map(
    nodeIds.map((id) => {
      const column = columns.get(id) ?? lastColumn;
      const row = rowsUsed.get(column) ?? 0;
      rowsUsed.set(column, row + 1);
      return [id, { x: column * COLUMN_WIDTH, y: row * ROW_HEIGHT }];
    }),
  );
}
