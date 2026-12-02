export function refToSlug(reference: string): string {
  return reference.replace(/^.*\/artists\//, '').replace(/\.md$/, '');
}

export function pad(value: number): string {
  return String(value).padStart(2, '0');
}
