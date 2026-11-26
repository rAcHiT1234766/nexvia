// "Action", "Action 2", "Action 3"... so names in a list can be told apart.
export function pickUnusedName(name: string, usedNames: ReadonlySet<string>): string {
  if (!usedNames.has(name)) {
    return name;
  }
  const baseName = name.replace(/ \d+$/, '');
  let suffix = 2;
  while (usedNames.has(`${baseName} ${suffix}`)) {
    suffix += 1;
  }
  return `${baseName} ${suffix}`;
}
