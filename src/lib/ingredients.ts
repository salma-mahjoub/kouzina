/**
 * Ingredients are stored as a flat list of text lines. A line starting with this marker is a section
 * title (for example "Ganache"), so recipes saved before sections existed keep working unchanged.
 */
const MARKER = '## '

export interface IngredientGroup {
  title: string | null
  items: { line: string; index: number }[]
}

export const isHeading = (line: string): boolean => line.startsWith(MARKER)

export const headingText = (line: string): string => line.slice(MARKER.length).trim()

export const makeHeading = (title: string): string => MARKER + title.trim()

/** Number of real ingredients, ignoring section titles and blank lines. */
export function countIngredients(lines: string[]): number {
  return lines.filter((line) => line.trim() && !isHeading(line)).length
}

/** Groups lines under their section title. `index` is the position in the original list. */
export function groupIngredients(lines: string[]): IngredientGroup[] {
  const groups: IngredientGroup[] = [{ title: null, items: [] }]
  lines.forEach((line, index) => {
    if (!line.trim()) return
    if (isHeading(line)) groups.push({ title: headingText(line), items: [] })
    else groups[groups.length - 1].items.push({ line, index })
  })
  return groups.filter((group) => group.items.length > 0)
}
