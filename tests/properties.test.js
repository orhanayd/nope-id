// Property tests that run against every secure build (index.js, index.cjs, index.browser.js):
// uniform random positions, exact timestamps, exact counters, exact Sqids vectors. They fail
// when an encoder loses bits, repeats a byte or shifts a digit, which length and charset
// checks do not notice.
import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { test, describe, runTests, assert } from './test-utils.js'
import * as nonSecure from '../non-secure/index.js?properties'

const require = createRequire(import.meta.url)

// Clamped clocks (orderedId, sortableId) never go back, so each group that mocks the clock
// gets its own copy of the module and leaves the copies other suites use alone.
let copies = 0
const load = async build => {
  if (!build.endsWith('.cjs')) return import(`../${build}?properties=${copies++}`)
  const path = require.resolve(`../${build}`)
  const cached = require.cache[path]
  delete require.cache[path]
  const copy = require(path)
  if (cached) require.cache[path] = cached
  return copy
}
const nonSecureCjs = await load('non-secure/index.cjs')
// The browser build needs the Web Crypto global (Node 19+).
const names = ['index.js', 'index.cjs', ...(globalThis.crypto ? ['index.browser.js'] : [])]
const builds = []
for (const name of names) {
  builds.push({ name, random: await load(name), clock: await load(name), steps: await load(name), counters: await load(name) })
}

const withClock = (ms, fn) => {
  const real = Date.now
  let now = ms
  Date.now = () => now
  try {
    return fn(value => { now = value })
  } finally {
    Date.now = real
  }
}

const URL64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
const HEX = '0123456789abcdef'
const CROCKFORD = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'
const BASE58 = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'
const ALPHABETS = {
  alphanumeric: '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  numbers: '0123456789',
  hexLower: '0123456789abcdef',
  hexUpper: '0123456789ABCDEF',
  nolookalikes: '346789ABCDEFGHJKLMNPQRTUVWXYabcdefghjkmnpqrtwxyz',
  nolookalikesSafe: '6789BCDFGHJKLMNPQRTWbcdfghjkmnpqrtwz',
  binary: '01',
  octal: '01234567',
  base32: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567',
  base32Lower: 'abcdefghijklmnopqrstuvwxyz234567',
  base58: '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz',
  filename: '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_',
}
const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i)

// Standard score of a chi-square test for "every char of the alphabet is equally likely".
// Chance alone stays far below 10; a lost bit or a missing char scores in the hundreds.
const deviation = (chars, alphabet) => {
  const counts = new Map(Array.from(alphabet, c => [c, 0]))
  for (const c of chars) {
    if (!counts.has(c)) return Infinity
    counts.set(c, counts.get(c) + 1)
  }
  const expected = chars.length / alphabet.length
  let chi = 0
  for (const n of counts.values()) chi += (n - expected) ** 2 / expected
  return (chi - (alphabet.length - 1)) / Math.sqrt(2 * (alphabet.length - 1))
}

const checkPositions = (label, ids, alphabet, positions) => {
  for (const p of positions) {
    const z = deviation(ids.map(id => id[p]), alphabet)
    assert.ok(z < 10, `${label}: position ${p} is not uniform over its alphabet (z = ${z})`)
  }
  // Two positions fed by the same random byte are each uniform but equal to one another.
  const sample = ids.slice(0, 400)
  for (const a of positions) {
    for (const b of positions) {
      if (b <= a) continue
      const same = sample.filter(id => id[a] === id[b]).length
      assert.ok(same < 240, `${label}: position ${b} repeats position ${a}`)
    }
  }
}

describe('random positions are uniform and independent (every build)', () => {
  const N = 4000
  const many = fn => Array.from({ length: N }, fn)
  for (const { name, random: m } of builds) {
    test(`${name}: nopeid, generateMany, secureToken, uuid, slugId, shortId`, () => {
      checkPositions('nopeid', many(() => m.nopeid()), URL64, range(0, 20))
      checkPositions('generateMany', m.generateMany(N), URL64, range(0, 20))
      checkPositions('secureToken', many(() => m.secureToken(32)), URL64, range(0, 31))
      const uuids = many(() => m.uuid())
      checkPositions('uuid', uuids, HEX, [...range(0, 7), ...range(9, 12), ...range(15, 17), ...range(20, 22), ...range(24, 35)])
      checkPositions('uuid variant', uuids, '89ab', [19])
      checkPositions('slugId', many(() => m.slugId()), 'abcdefghijklmnopqrstuvwxyz0123456789', range(0, 11))
      checkPositions('shortId', many(() => m.shortId()), m.alphabets.nolookalikes, range(0, 7))
    })

    test(`${name}: uuidv7, ulid, monotonicFactory, sortableId, orderedId`, () => {
      const v7 = many(() => m.uuidv7())
      checkPositions('uuidv7', v7, HEX, [...range(15, 17), ...range(20, 22), ...range(24, 35)])
      checkPositions('uuidv7 variant', v7, '89ab', [19])
      checkPositions('ulid', many(() => m.ulid()), CROCKFORD, range(10, 25))
      // These draw fresh random digits only when the clock moves on.
      const start = Date.now() + 1000
      withClock(start, setNow => {
        const next = m.monotonicFactory()
        checkPositions('monotonicFactory', many((_, i) => next(start + i)), CROCKFORD, range(10, 25))
        checkPositions('sortableId', many((_, i) => { setNow(start + i); return m.sortableId(40) }), CROCKFORD, range(10, 39))
        checkPositions('orderedId', many((_, i) => { setNow(start + i); return m.orderedId() }), BASE58, range(8, 20))
      })
    })

    test(`${name}: customAlphabet and customRandom, pooled and above the pool size`, () => {
      const getRandom = n => m.random(n)
      const alphabets = {
        hex: HEX,
        'hex upper case': HEX.toUpperCase(),
        base64: URL64.replace('-_', '+/'),
        base64url: URL64,
        'power of 2': 'ABCDEFGH',
        'u16 pairs': 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcd',
        bytes: '0123456789',
        '200 chars': String.fromCharCode(...range(32, 126), ...range(161, 255), 128, 129, 130, 131, 132, 133, 134, 135, 136, 137),
        'one char': 'x',
      }
      for (const [label, alphabet] of Object.entries(alphabets)) {
        for (const [kind, gen] of [['customAlphabet', m.customAlphabet(alphabet, 10)], ['customRandom', m.customRandom(alphabet, 10, getRandom)]]) {
          if (alphabet.length === 1) {
            assert.equal(gen(), 'x'.repeat(10))
            continue
          }
          const pooled = Array.from({ length: 8000 }, () => gen())
          assert.ok(pooled.every(id => id.length === 10))
          assert.ok(deviation(pooled.join(''), alphabet) < 10, `${kind} ${label}: pooled ids are not uniform`)
          for (const size of [32768, 32769, 65535, 65536, 65537, 80001]) {
            const id = gen(size)
            assert.equal(id.length, size, `${kind} ${label} size ${size}`)
            assert.ok(deviation(id, alphabet) < 10, `${kind} ${label}: size ${size} is not uniform`)
          }
        }
      }
      for (const size of [65535, 65536, 65537, 150001]) {
        const id = m.nopeid(size)
        assert.equal(id.length, size)
        assert.ok(deviation(id, URL64) < 10, `nopeid(${size}) is not uniform`)
        assert.ok(deviation(id.slice(-3000), URL64) < 10, `the end of nopeid(${size}) is not uniform`)
      }
      const large = m.generateMany(3, 70000)
      assert.ok(large.every(id => typeof id === 'string' && id.length === 70000) && new Set(large).size === 3)
    })
  }
})

describe('non-secure builds', () => {
  for (const [name, m] of [['non-secure/index.js', nonSecure], ['non-secure/index.cjs', nonSecureCjs]]) {
    test(`${name}: random positions are uniform and independent, alphabets are exact`, () => {
      const many = fn => Array.from({ length: 4000 }, fn)
      checkPositions('nopeid', many(() => m.nopeid()), URL64, range(0, 20))
      checkPositions('generateMany', m.generateMany(4000), URL64, range(0, 20))
      withClock(1700000000000, setNow => {
        checkPositions('sortableId', many((_, i) => { setNow(1700000000000 + i); return m.sortableId(30) }), CROCKFORD, range(10, 29))
      })
      for (const alphabet of [...Object.values(ALPHABETS), 'абвгд', 'éèêë']) {
        const gen = m.customAlphabet(alphabet, 10)
        checkPositions(`customAlphabet ${alphabet}`, many(() => gen()), alphabet, alphabet.length > 3 ? range(0, 9) : [0])
        assert.ok(deviation(gen(50001), alphabet) < 10, `customAlphabet ${alphabet}: a large id is not uniform`)
      }
      assert.ok(deviation(m.nopeid(50003), URL64) < 10)
      assert.equal(JSON.stringify(m.alphabets), JSON.stringify(ALPHABETS))
    })
  }
})

describe('timestamps are exact (every build)', () => {
  // Byte, digit and sign boundaries of every encoding, in ascending order.
  const moments = [...new Set([
    0, 1, 57, 58, 59, 127, 128, 255, 256, 999, 1000, 32767, 32768, 65535, 65536, 58 ** 4 - 1, 58 ** 4,
    2 ** 31 - 1, 2 ** 31, 2 ** 31 + 511, 2 ** 32 - 1, 2 ** 32, 2 ** 32 + 0x8080, 255999, 256000, 2147483647999, 2147483648000,
    0x018f80ff80ff, 1700000000000, 1700000000255, 58 ** 7 - 1, 58 ** 7, 2 ** 41 - 1, 2 ** 41, 2 ** 42, 4294967295999,
    2 ** 46 + 0xff80, 58 ** 8 - 60,
  ])].sort((a, b) => a - b)

  for (const { name, clock: m } of builds) {
    test(`${name}: uuidv7, ulid, sortableId, orderedId, snowflake, objectId`, () => {
      withClock(0, setNow => {
        const snowflake = m.snowflakeFactory({ epoch: 0 })
        const monotonic = m.monotonicFactory()
        for (const ms of moments) {
          setNow(ms)
          for (let call = 0; call < 2; call++) {
            assert.equal(parseInt(m.uuidv7().replace('-', '').slice(0, 12), 16), ms, `uuidv7 at ${ms}`)
            assert.equal(m.decodeTime(m.ulid()).getTime(), ms, `ulid at ${ms}`)
            assert.equal(m.decodeTime(monotonic()).getTime(), ms, `monotonicFactory at ${ms}`)
            assert.equal(m.decodeTime(m.sortableId()).getTime(), ms, `sortableId at ${ms}`)
            assert.equal(m.orderedId.parse(m.orderedId()).timestamp.getTime(), ms, `orderedId at ${ms}`)
            if (ms < 2 ** 42) { // the last moment a 64-bit id can hold
              assert.equal(m.decodeSnowflake(snowflake(), 0).timestamp.getTime(), ms, `snowflake at ${ms}`)
            }
            if (ms <= 4294967295999) {
              assert.equal(m.decodeObjectIdTime(m.objectId()).getTime(), Math.floor(ms / 1000) * 1000, `objectId at ${ms}`)
            }
          }
        }
      })
    })

    test(`${name}: orderedId after clock steps of 1 to 60 ms, across every digit carry`, () => {
      const { steps } = builds.find(b => b.name === name)
      withClock(0, setNow => {
        for (const start of [1700000000000, 58 ** 7 - 1000, 58 ** 7 * 2 - 1000]) {
          let now = start
          for (let round = 0; round < 3; round++) {
            for (let step = 1; step <= 60; step++) {
              setNow(now += step)
              assert.equal(steps.orderedId.parse(steps.orderedId()).timestamp.getTime(), now, `step of ${step} ms to ${now}`)
            }
          }
        }
      })
    })
  }
})

describe('counters advance by exactly one (every build)', () => {
  const base32 = s => Array.from(s).reduce((n, c) => n * 32n + BigInt(CROCKFORD.indexOf(c)), 0n)
  const byOne = (label, values) => {
    for (let i = 1; i < values.length; i++) {
      assert.ok(values[i] === values[i - 1] + 1n, `${label}: ${values[i - 1]} is followed by ${values[i]}`)
    }
  }
  for (const { name, counters: m } of builds) {
    test(`${name}: within one millisecond`, () => {
      withClock(1700000000000, () => {
        const times = (n, fn) => Array.from({ length: n }, fn)
        const monotonic = m.monotonicFactory()
        byOne('monotonicFactory', times(3000, () => base32(monotonic().slice(10))))
        byOne('sortableId', times(3000, () => base32(m.sortableId().slice(10))))
        const snowflake = m.snowflakeFactory({ nodeId: 9 })
        byOne('snowflake', times(4096, () => BigInt(m.decodeSnowflake(snowflake()).sequence)))
        byOne('orderedId', times(8000, () => BigInt(m.orderedId.parse(m.orderedId()).counter)))
        byOne('orderedId.many', m.orderedId.many(9000).map(id => BigInt(m.orderedId.parse(id).counter)))
        const objectIds = times(3000, () => m.objectId())
        const start = parseInt(objectIds[0].slice(18), 16)
        objectIds.forEach((id, i) => assert.equal(parseInt(id.slice(18), 16), (start + i) % 0x1000000, 'objectId counter'))
        assert.equal(new Set(objectIds.map(id => id.slice(0, 18))).size, 1, 'objectId machine part must not change')
      })
    })
  }

  test('orderedId: a used-up counter moves on to the next millisecond', () => {
    // Every random pair decodes to the last Base58 digit twice, so each counter starts at its maximum.
    const script = `
      import { createRequire, syncBuiltinESMExports } from 'node:module'
      const crypto = createRequire(process.cwd() + '/')('node:crypto')
      crypto.randomFillSync = view => { new Uint16Array(view.buffer, view.byteOffset, view.byteLength >> 1).fill(57 * 58 + 57); return view }
      syncBuiltinESMExports()
      Date.now = () => 1700000000000
      const { orderedId } = await import('./index.js')
      const ids = [orderedId(), orderedId(), orderedId(), ...orderedId.many(3)]
      console.log(JSON.stringify(ids.map(id => [orderedId.parse(id).timestamp.getTime() - Date.now(), orderedId.parse(id).counter])))`
    const out = execFileSync(process.execPath, ['--input-type=module', '-e', script],
      { cwd: fileURLToPath(new URL('..', import.meta.url)), encoding: 'utf8' })
    assert.deepEqual(JSON.parse(out), range(0, 5).map(i => [i, 58 ** 5 - 1]))
  })
})

describe('sqids blocklist and validators (every build)', () => {
  for (const { name, random: m } of builds) {
    test(`${name}: blocklist vectors of the Sqids reference`, () => {
      const make = (blocklist, rest) => m.sqidsFactory({ blocklist, ...rest })
      const check = (sqids, numbers, id) => {
        assert.equal(sqids.encode(numbers), id)
        assert.deepEqual(sqids.decode(id), numbers)
      }
      check(make(['ArUO']), [100000], 'QyG4')
      check(make(['JSwXFaosAN', 'OCjV9JK64o', 'rBHf', '79SM', '7tE6']), [1000000, 2000000], '1aYeB7bRUt')
      check(make(['sxnzkl'], { alphabet: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' }), [1, 2, 3], 'IBSHOZ')
      const words = ['86Rf07', 'se8ojk', 'ARsz1p', 'Q8AI49', '5sQRZO']
      for (const word of words) assert.deepEqual(make(words).decode(word), [1, 2, 3])
      assert.deepEqual(make(['pnd']).decode(make(['pnd']).encode([1000])), [1000])
      assert.throws(() => make(['cab', 'abc', 'bca'], { alphabet: 'abc', minLength: 3 }).encode([0]), /max attempts/)
      // A blocked word is matched in any case, anywhere in the id; one with a digit only at the ends.
      const plain = m.sqidsFactory()
      for (let n = 100000; n < 100400; n++) {
        const id = plain.encode([n, n])
        assert.notEqual(make([id.slice(1, 6).toUpperCase()]).encode([n, n]) === id, !/\d/.test(id.slice(1, 6)), id)
        assert.notEqual(make([id.slice(0, 5)]).encode([n, n]), id)
        assert.notEqual(make([id.slice(-5)]).encode([n, n]), id)
      }
    })

    test(`${name}: isValid beyond Latin-1, guards and decoders reject near misses`, () => {
      assert.ok(m.isValid('гбва', 'абвг'))
      assert.notOk(m.isValid('гбвд', 'абвг'))
      assert.notOk(m.isValid('гбвa', 'абвг'))
      const typed = m.defineId('usr', { size: 9 })
      for (let i = 0; i < 9; i++) {
        const id = `usr_${'a'.repeat(i)}!${'a'.repeat(8 - i)}`
        assert.notOk(typed.is(id), `${id} has a bad character at ${i}`)
        assert.notOk(m.isValid(id.slice(4)), `${id.slice(4)} has a bad character at ${i}`)
      }
      for (const bad of ['a'.repeat(23), 'a'.repeat(25), 'a'.repeat(23) + 'g', 24, null]) {
        assert.throws(() => m.decodeObjectIdTime(bad), /Invalid ObjectId/)
      }
      assert.throws(() => m.customRandom('abc', 5, () => new Uint8Array(3))(), /at least the requested number of bytes/)
    })
  }
})

describe('contracts that a wrong implementation could hide (every build)', () => {
  test('secureToken draws its own random bytes on every call and wipes them', () => {
    const script = build => `
      import { createRequire, syncBuiltinESMExports } from 'node:module'
      const crypto = createRequire(process.cwd() + '/')('node:crypto')
      const fills = []
      const spy = (target, key) => {
        const real = target[key].bind(target)
        Object.defineProperty(target, key, { configurable: true, value: view => { fills.push(view); return real(view) } })
      }
      if ('${build}' === 'index.browser.js') spy(globalThis.crypto, 'getRandomValues')
      else { spy(crypto, 'randomFillSync'); syncBuiltinESMExports() }
      const ns = await import('./${build}'), m = ns.secureToken ? ns : ns.default
      m.nopeid(); m.random(8) // the shared pools are filled now
      fills.length = 0
      const seen = []
      for (const size of [32, 48, 40]) {
        m.secureToken(size)
        seen.push([fills.length, fills[0].length === size, fills[0].every(b => b === 0)])
        fills.length = 0
      }
      console.log(JSON.stringify(seen))`
    for (const build of names) {
      const out = execFileSync(process.execPath, ['--input-type=module', '-e', script(build)],
        { cwd: fileURLToPath(new URL('..', import.meta.url)), encoding: 'utf8' })
      assert.deepEqual(JSON.parse(out), [[1, true, true], [1, true, true], [1, true, true]], build)
    }
  })

  test('objectId: every module instance has its own random machine part', () => {
    const parts = builds.flatMap(b => [b.random, b.clock, b.steps]).map(m => m.objectId().slice(8, 18))
    assert.equal(new Set(parts).size, parts.length, parts.join())
  })

  for (const { name, random: m } of builds) {
    test(`${name}: isValid looks at every character, random() returns a copy`, () => {
      const real = String.prototype.charCodeAt
      let reads = 0
      String.prototype.charCodeAt = function (i) { reads++; return real.call(this, i) }
      try {
        for (const id of ['!' + 'a'.repeat(99), 'a'.repeat(99) + '!', 'a'.repeat(100)]) {
          reads = 0
          m.isValid(id)
          assert.equal(reads, 100, 'the work must depend on the length only')
        }
      } finally {
        String.prototype.charCodeAt = real
      }
      const bytes = m.random(32)
      const before = bytes.join()
      for (let i = 0; i < 5000; i++) m.random(32)
      assert.equal(bytes.join(), before, 'bytes changed after later calls')
    })

    test(`${name}: pinned values`, () => {
      assert.equal(JSON.stringify(m.alphabets), JSON.stringify(ALPHABETS))
      assert.equal(m.sqidsFactory().encode([1, 2, 3]), '86Rf07')
      assert.deepEqual(m.sqidsFactory().decode('86Rf07'), [1, 2, 3])
      assert.equal(m.decodeObjectIdTime('507F1F77BCF86CD799439011').getTime(), 1350508407000)
      assert.equal(m.decodeTime('01arz3ndek').getTime(), m.decodeTime('01ARZ3NDEK').getTime())
      const near = (actual, expected) => assert.ok(Math.abs(actual / expected - 1) < 1e-9, `${actual} is not ${expected}`)
      const info = m.collisionProbability(21)
      assert.equal(info.totalPossibleBigInt, 2n ** 126n)
      near(info.probabilityForBillion, 1e9 * (1e9 - 1) / 2 ** 127)
      near(info.safeCount, 2 ** 63 * Math.sqrt(2 * Math.log(2)))
      near(info.yearsFor1Percent, 2 ** 63 * Math.sqrt(0.02) / 31557600000)
    })
  }
})

describe('misuse fails loudly instead of returning bad ids (every build)', () => {
  for (const { name, random: m } of builds) {
    test(`${name}: customRandom with a getRandom of the wrong type`, () => {
      const short = /at least the requested number of bytes/
      for (const alphabet of [HEX, URL64, 'abc', '0123456789']) {
        // No usable length: a promise (async getRandom) or an ArrayBuffer.
        assert.throws(() => m.customRandom(alphabet, 12, async n => m.random(n))(), short)
        assert.throws(() => m.customRandom(alphabet, 12, n => new ArrayBuffer(n))(), short)
        // Array-likes that are not bytes are read as bytes.
        const sources = {
          'float array': n => Array.from({ length: n }, () => Math.random() * 256),
          Int8Array: n => Int8Array.from(m.random(n)),
          Uint32Array: n => Uint32Array.from({ length: n }, () => Math.random() * 2 ** 32),
        }
        for (const [type, getRandom] of Object.entries(sources)) {
          assert.ok(deviation(m.customRandom(alphabet, 20000, getRandom)(), alphabet) < 10, `${type} over ${alphabet}`)
        }
      }
    })

    test(`${name}: batch limits hold for counts beyond 32 bits`, () => {
      for (const count of [1000001, 2 ** 31, 3e9, 2 ** 32 + 5, Infinity]) {
        assert.throws(() => m.generateMany(count), /exceeds maximum/)
        assert.throws(() => m.orderedId.many(count), /exceeds maximum/)
      }
      for (const count of [0, -1, -3e9, NaN]) {
        assert.equal(m.generateMany(count).length, 0)
        assert.equal(m.orderedId.many(count).length, 0)
      }
    })

    test(`${name}: decodeSnowflake range and epoch, seeds of a used monotonicFactory`, () => {
      for (const id of [-1n, 2n ** 64n, 2n ** 80n, '18446744073709551616', '99999999999999999999']) {
        assert.throws(() => m.decodeSnowflake(id), /Invalid Snowflake ID/)
      }
      assert.equal(m.decodeSnowflake(2n ** 64n - 1n, 0).timestamp.getTime(), 2 ** 42 - 1)
      for (const epoch of [-5, 1.5, 'abc', 2 ** 53]) assert.throws(() => m.decodeSnowflake('123', epoch), /Invalid snowflake epoch/)
      assert.equal(m.decodeSnowflake('0', null).timestamp.getTime(), 1288834974657)
      const next = m.monotonicFactory()
      const first = next(1000)
      for (const seed of [-1, 1.5, null, '5', NaN, new Date(0)]) assert.throws(() => next(seed), /seedTime must be an integer/)
      assert.ok(next(999) > first, 'an older valid seed still advances the counter')
    })

    test(`${name}: a failed prefixedId() call does not change the next one`, () => {
      m.prefixedId('admin')
      const broken = Object.create(null)
      for (let i = 0; i < 2; i++) assert.throws(() => m.prefixedId('user', 5, broken))
    })

    test(`${name}: isValid with an emoji alphabet, sqids blocklist like the reference`, () => {
      assert.ok(m.isValid('👍👎👍', '👍👎'))
      assert.notOk(m.isValid('👍😀', '👍👎'))
      // The reference ignores words under three characters and takes any iterable.
      assert.equal(m.sqidsFactory({ blocklist: ['bM'] }).encode([0]), 'bM')
      assert.equal(m.sqidsFactory({ blocklist: new Set(['ArUO']) }).encode([100000]), 'QyG4')
    })
  }
})

describe('sortableId with a used-up counter (every build)', () => {
  // The highest random digits and a clock that stands still, then one that was set back.
  const script = build => `
    import { createRequire, syncBuiltinESMExports } from 'node:module'
    const fill = view => new Uint8Array(view.buffer, view.byteOffset, view.byteLength).fill(255) && view
    createRequire(process.cwd() + '/')('node:crypto').randomFillSync = fill
    syncBuiltinESMExports()
    if ('${build}' === 'index.browser.js') Object.defineProperty(globalThis.crypto, 'getRandomValues', { value: fill })
    Math.random = () => 0.999999
    let now = 1700000000000
    Date.now = () => now
    const ns = await import('./${build}'), m = ns.sortableId ? ns : ns.default
    const ids = [m.sortableId(), m.sortableId()]
    now -= 5000
    for (let i = 0; i < 40; i++) ids.push(m.sortableId())
    console.log(ids.every((id, i) => id.length === 22 && (i === 0 || id > ids[i - 1])))`
  for (const build of [...names, 'non-secure/index.js', 'non-secure/index.cjs']) {
    test(`${build}: stays increasing and does not wait for the clock`, () => {
      const out = execFileSync(process.execPath, ['--input-type=module', '-e', script(build)],
        { cwd: fileURLToPath(new URL('..', import.meta.url)), encoding: 'utf8', timeout: 5000, stdio: ['ignore', 'pipe', 'pipe'] })
      assert.equal(out.trim(), 'true')
    })
  }
})

export default runTests

if (process.argv[1] === fileURLToPath(import.meta.url)) runTests()
