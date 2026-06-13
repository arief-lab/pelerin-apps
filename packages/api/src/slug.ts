/**
 * Generate a URL-safe slug from a display name.
 * Uses Unicode normalization (NFD) to strip accents, then lowercases
 * and replaces non-alphanumeric sequences with hyphens.
 */
export function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 63);
}
