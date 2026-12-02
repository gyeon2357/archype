/**
 * Tina's reference field stores an artist as a file path
 * (content/artists/soon.md). The site only needs the slug, so both
 * conversions live here.
 */
export function refToSlug(reference: string): string {
  return reference.replace(/^.*\/artists\//, '').replace(/\.md$/, '');
}

export function pad(value: number): string {
  return String(value).padStart(2, '0');
}
