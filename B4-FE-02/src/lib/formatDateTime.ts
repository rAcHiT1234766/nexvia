const dateTimeFormat = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

// "21 Nov 2026, 10:15" in the user's time zone.
export function formatDateTime(iso: string): string {
  return dateTimeFormat.format(new Date(iso));
}
