// Every Blood sample in the README and the guides has to stand, line by line, in an example that is compiled.
// Run it with: node tests/snippets.mjs
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

// The namespace is that of the reader's own project.
const lines = text => text.split('\n').map(line => line.trim()).filter(line => line && !line.startsWith('namespace '))
const files = readdirSync('examples', { recursive: true }).filter(file => file.endsWith('.blood')).map(file => join('examples', file))
const examples = files.map(file => `\n${lines(readFileSync(file, 'utf8')).join('\n')}\n`)

let count = 0, missing = 0
const guides = readdirSync('docs/guide').filter(file => file.endsWith('.md')).map(file => join('docs/guide', file))
for (const page of ['README.md', ...guides]) {
  for (const [, sample] of readFileSync(page, 'utf8').matchAll(/^```blood\n(.*?)^```/gms)) {
    count++
    const code = lines(sample)
    if (examples.some(example => example.includes(`\n${code.join('\n')}\n`))) continue
    missing++
    console.error(`${page}: no example has this sample, which begins with\n    ${code[0]}`)
  }
}
console.log(`${count - missing} of ${count} samples are in a compiled example`)
process.exit(missing || !count ? 1 : 0)
