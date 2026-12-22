export interface ParsedRecipe {
  title?: string
  ingredients: string[]
  steps: string[]
  notes: string
}

type Section = 'ingredients' | 'steps' | 'notes'

const HEADINGS: Array<[Section, RegExp]> = [
  ['ingredients', /^ingr[ée]dients?$/i],
  ['steps', /^(?:[ée]tapes?|steps?|pr[ée]paration|method|instructions?|directions?|recette)$/i],
  ['notes', /^(?:notes?|astuces?|tips?|remarques?)$/i],
]

function headingOf(line: string): Section | undefined {
  const bare = line.replace(/[:：\s*#_-]+$/g, '').replace(/^[#*\s_-]+/, '')
  return HEADINGS.find(([, re]) => re.test(bare))?.[0]
}

function cleanItem(line: string): string {
  return line.replace(/^\s*(?:[-•*–·▪️✔️✅]+|\d+\s*[.)])\s*/u, '').trim()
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
      current = heading
      return
    }
    if (current === 'intro') {
      if (index === 0 && line.length <= 80 && cleanItem(line) === line) result.title = line
      else notes.push(line)
    } else if (current === 'notes') {
      notes.push(line)
    } else {
      result[current].push(cleanItem(line))
    }
  })

  result.notes = notes.join('\n')
  return result
}
