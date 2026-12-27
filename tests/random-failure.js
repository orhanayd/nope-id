// Child process of the "random source fails first" tests (parity.test.js, browser.test.js).
// Usage: node tests/random-failure.js <build>. Prints a JSON array of problems.
//
// Real case: a React Native app whose getRandomValues polyfill loads after the first id was
// requested. While the source fails every call must throw, and once it works ids must be
// normal: a pool that was allocated but never filled must not be served as randomness.
import { createRequire, syncBuiltinESMExports } from 'node:module'

const require = createRequire(import.meta.url)
const build = process.argv[2]

let broken = false
const wrap = (target, key) => {
  const real = target[key].bind(target)
  const value = (...args) => {
    if (broken) throw new Error('no entropy')
    return real(...args)
  }
  Object.defineProperty(target, key, { configurable: true, writable: true, value })
}
if (build === 'index.browser.js') {
  wrap(globalThis.crypto, 'getRandomValues')
} else {
  wrap(require('node:crypto'), 'randomFillSync')
  syncBuiltinESMExports()
}

// The source recovers within the same millisecond, the hardest case for cached timestamps.
const now = Date.now()
Date.now = () => now

let copies = 0
const freshModule = async () => {
  if (build.endsWith('.cjs')) {
    delete require.cache[require.resolve(`../${build}`)]
    return require(`../${build}`)
  }
  return import(`../${build}?copy=${copies++}`)
}

const B32 = '[0-9A-HJKMNP-TV-Z]'
const cases = [
  ['random', m => () => Buffer.from(m.random(16)).toString('hex'), /^(?!0{32})[0-9a-f]{32}$/],
  ['nopeid', m => () => m.nopeid(), /^[\w-]{21}$/],
  ['generateMany', m => () => m.generateMany(2)[1], /^[\w-]{21}$/],
  ['distributedId', m => () => m.distributedId(), /^[\w-]{25}$/],
  ['uuid', m => () => m.uuid(), /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-(?!0{12})[0-9a-f]{12}$/],
  ['uuidv7', m => () => m.uuidv7(), /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-(?!0{12})[0-9a-f]{12}$/],
  ['ulid', m => () => m.ulid(), new RegExp(`^${B32}{10}(?!0{15})${B32}{16}$`)],
  ['monotonicFactory', m => m.monotonicFactory(), new RegExp(`^0${B32}{9}(?!0{15})${B32}{16}$`)],
  ['sortableId', m => () => m.sortableId(), new RegExp(`^0${B32}{9}(?!0{11})${B32}{12}$`)],
  ['objectId', m => () => m.objectId(), /^[0-9a-f]{8}(?!0{10})[0-9a-f]{16}$/],
  ['orderedId', m => () => m.orderedId(), /^[1-9A-HJ-NP-Za-km-z]{21}$/],
  ['snowflake', m => () => m.snowflake(), /^\d{15,20}$/],
  ['secureToken', m => () => m.secureToken(), /^[\w-]{48}$/],
  ['customAlphabet hex', m => m.customAlphabet('0123456789abcdef', 21), /^(?!0{21})[0-9a-f]{21}$/],
  ['customAlphabet pow-2', m => m.customAlphabet('ABCD', 21), /^(?!A{21})[A-D]{21}$/],
  ['customAlphabet u16', m => m.customAlphabet('ABCDEFGHIJKLMNOPQRSTUVWXYZabcd', 21), /^(?!A{21})[A-Za-d]{21}$/],
  ['customAlphabet bytes', m => m.customAlphabet('0123456789', 21), /^(?!0{21})\d{21}$/],
]

const problems = []
for (const [name, make, format] of cases) {
  const next = make(await freshModule())
  broken = true
  for (const attempt of ['first', 'second']) {
    try {
      problems.push(`${name}: ${attempt} call returned ${JSON.stringify(next())} without a random source`)
    } catch (e) {
      if (e.message !== 'no entropy') problems.push(`${name}: ${attempt} call threw ${e.name}: ${e.message}`)
    }
  }
  broken = false
  try {
    const ids = [next(), next()]
    if (!ids.every(id => format.test(id))) problems.push(`${name}: bad id after recovery: ${JSON.stringify(ids)}`)
    if (ids[0] === ids[1]) problems.push(`${name}: duplicate id after recovery: ${ids[0]}`)
  } catch (e) {
    problems.push(`${name}: still broken after recovery: ${e.message}`)
  }
}
console.log(JSON.stringify(problems))
