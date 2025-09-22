// Parse "Suggested Question: …" into an array (supports single/multiple lines)
// - Extract only the sentence after the colon; keep hyphenated words (e.g., cost-effective)
// - Case-insensitive and trims surrounding whitespace
export default function parseSuggestions(content = '') {
  if (!content) return []

  // Match line by line to avoid greedy multi-line matches
  const lines = String(content).split('\n')
  const out = []

  for (const line of lines) {
    // Support both "Suggested Question:" and "Suggestion Question:"
    const m = line.match(/^\s*Suggest(?:ed|ion)\s+Question:\s*(.+?)\s*$/i)
    if (m && m[1]) {
      // Minimal cleanup: trim and remove trailing extra punctuation/whitespace
      const s = m[1].trim().replace(/[ \t]+$/, '')
      if (s) out.push(s)
    }
  }

  return out
}
