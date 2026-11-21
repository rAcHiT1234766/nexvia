import { findCycles } from '../../graph';
import type { ValidationRule } from '../context';
import { createIssue } from '../issues';
import { listNames, quoteName } from '../naming';

export const checkCycles: ValidationRule = ({ graph }) =>
  findCycles(graph).map(({ nodeIds, edgeIds }) => {
    const nodes = nodeIds.flatMap((id) => graph.nodeById.get(id) ?? []);
    const [onlyNode] = nodes;
    const message =
      nodes.length === 1 && onlyNode
        ? `${quoteName(onlyNode)} connects to itself, so the workflow would never finish. Remove that connection.`
        : `${listNames(nodes)} form a loop, so the workflow would never finish. Remove one of the connections between them.`;
    return createIssue('CYCLE_DETECTED', message, nodeIds, edgeIds);
  });
