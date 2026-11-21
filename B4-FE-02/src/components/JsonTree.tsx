import { isRecord } from '@/domain/paths';
import { formatCount } from '@/lib/formatCount';

function childEntries(value: unknown): [string, unknown][] | null {
  if (Array.isArray(value)) {
    return value.map((item, index) => [String(index), item]);
  }
  return isRecord(value) ? Object.entries(value) : null;
}

function Primitive({ value }: { value: unknown }) {
  if (typeof value === 'string') {
    return <span className="break-all text-success-700">{JSON.stringify(value)}</span>;
  }
  if (typeof value === 'number' || typeof value === 'boolean') {
    return <span className="text-accent-700">{String(value)}</span>;
  }
  return <span className="text-neutral-500">{String(value)}</span>;
}

interface JsonNodeProps {
  name?: string;
  value: unknown;
  depth: number;
}

function JsonNode({ name, value, depth }: JsonNodeProps) {
  const label = name !== undefined && <span className="text-neutral-700">{name}: </span>;
  const entries = childEntries(value);
  if (entries === null) {
    return (
      <div>
        {label}
        <Primitive value={value} />
      </div>
    );
  }
  const size = formatCount(entries.length, Array.isArray(value) ? 'item' : 'field');
  if (entries.length === 0) {
    return (
      <div>
        {label}
        <span className="text-neutral-400">{size}</span>
      </div>
    );
  }
  // Native <details>, so the browser handles opening, closing and the keyboard.
  return (
    <details open={depth < 3}>
      <summary className="cursor-pointer rounded-sm hover:bg-neutral-100">
        {label}
        <span className="text-neutral-400">{size}</span>
      </summary>
      <div className="ml-1.5 border-l border-neutral-200 pl-3">
        {entries.map(([key, child]) => (
          <JsonNode key={key} name={key} value={child} depth={depth + 1} />
        ))}
      </div>
    </details>
  );
}

// Data as a tree whose objects and lists fold open and shut. The first three levels start open,
// which is enough to see the values in a typical event or response.
export function JsonTree({ value }: { value: unknown }) {
  return (
    <div className="font-mono text-xs leading-5">
      <JsonNode value={value} depth={0} />
    </div>
  );
}
