import { makeHeading } from './ingredients'

export interface ParsedRecipe {
  title?: string
  ingredients: string[]
  steps: string[]
  notes: string
}

type Section = 'ingredients' | 'steps' | 'notes'

const HEADINGS: Array<[Section, RegExp]> = [
  ['ingredients', /^(?:les\s+)?ingr[ée]dients?(?:\s+n[ée]cessaires?)?$/i],
  [
    'steps',
    /^(?:les\s+)?(?:[ée]tapes?(?:\s+de\s+(?:la\s+)?(?:pr[ée]paration|recette))?|steps?|pr[ée]paration|m[ée]thode|method|instructions?|directions?|proc[ée]dure|recette|d[ée]roulement)$/i,
  ],
  [
    'notes',
    /^(?:notes?|astuces?|tips?|remarques?|conseils?(?:\s+du\s+chef)?|variantes?|pour\s+servir|conservation|bon\s+app[ée]tit)$/i,
  ],
]

const STEP_N = /^(?:[ée]tape|step)\s*\d+\s*(?:[:.\-–—)]\s*(.*))?$/i

/** Removes markdown, emojis, numbering and trailing punctuation so a heading line can be compared. */
function bare(line: string, trimEnd = true): string {
  const text = line
    .replace(/\*\*|__|`/g, '')
    .replace(/^[^\p{L}\p{N}]+/u, '')
    .replace(/^\d+\s*[.)]\s+/, '')
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/\s+pour\s+\d+.*$/i, '')
  return (trimEnd ? text.replace(/[\s:：.\-–—*#]+$/g, '') : text).trim()
}

function headingOf(line: string): { section: Section; inline?: string } | undefined {
  if (line.length > 80) return undefined
  const text = bare(line)
  const stepN = bare(line, false).match(STEP_N)
  if (stepN) return { section: 'steps', inline: stepN[1]?.trim() || undefined }
  const found = HEADINGS.find(([, re]) => re.test(text))
  return found ? { section: found[0] } : undefined
}

/** A short line like "Pour la ganache :" or "**Pâte**" inside the ingredients list names a sub-recipe. */
function subheading(line: string): string | undefined {
  const text = line.replace(/\*\*|__/g, '').trim()
  if (!text || text.length > 40 || /^(?:[-•*–·▪✔✅☐]|\d)/u.test(text)) return undefined
  const bold = /^(?:\*\*|__)[^*_]+(?:\*\*|__)$/.test(line.trim())
  const colon = text.match(/^(.+?)\s*[:：]$/)
  const name = (colon ? colon[1] : bold ? text : '').replace(/^pour\s+(?:la|le|les|l['’])\s*/i, '').trim()
  return name ? name.charAt(0).toUpperCase() + name.slice(1) : undefined
}

function cleanItem(line: string): string {
  return line
    .replace(/\*\*|__/g, '')
    .replace(/^\s*(?:[-•*–·▪✔✅☐]+️?|\d+[.)](?=\s))\s*/u, '')
    .trim()
}

/** Splits free text (ChatGPT answer, social caption) into recipe fields. Never drops text. */
export function parseRecipeText(raw: string): ParsedRecipe {
  const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
  if (lines.length === 0) return { ingredients: [], steps: [], notes: '' }

  if (!lines.some((l) => headingOf(l))) {
    return { ingredients: [], steps: [], notes: raw.trim() }
  }

  const result: ParsedRecipe = { ingredients: [], steps: [], notes: '' }
  const notes: string[] = []
  let current: Section | 'intro' = 'intro'

  lines.forEach((line, index) => {
    const heading = headingOf(line)
    if (heading) {
      current = heading.section
      if (heading.inline) result.steps.push(cleanItem(heading.inline))
      return
    }
    if (current === 'intro') {
      const title = line.replace(/\*\*|__/g, '').replace(/^[^\p{L}\p{N}]+/u, '').trim()
      if (index === 0 && title && title.length <= 80 && cleanItem(line) === line.replace(/\*\*|__/g, '')) {
        result.title = title
      } else notes.push(cleanItem(line))
    } else if (current === 'notes') {
      notes.push(cleanItem(line))
    } else if (current === 'ingredients' && subheading(line)) {
      result.ingredients.push(makeHeading(subheading(line)!))
    } else {
      result[current].push(cleanItem(line))
    }
  })

  result.notes = notes.filter(Boolean).join('\n')
  return result
}
