/**
 * Formats todo `createdAt` (ISO 8601 from API) for list display using the
 * visitor's locale and local timezone.
 */
export function formatTodoCreatedAtForDisplay(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return '—';
  }
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}
