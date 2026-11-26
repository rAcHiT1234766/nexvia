// "1 error", "3 errors". Only for nouns whose plural just adds an "s".
export function formatCount(count: number, noun: string): string {
  return `${count} ${noun}${count === 1 ? '' : 's'}`;
}
