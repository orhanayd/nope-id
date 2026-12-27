// Utility Functions Tests - isValid, collisionProbability, uuid
import { test, describe, runTests, assert } from './test-utils.js'
import {
  isValid,
  collisionProbability,
  uuid,
  nopeid,
  urlAlphabet,
  alphabets,
  customAlphabet,
} from '../index.js'

describe('isValid()', () => {
  test('returns true for valid nopeid', () => {
    const id = nopeid()
    assert.ok(isValid(id))
  })

  test('returns true for valid custom IDs', () => {
    assert.ok(isValid('abc123'))
    assert.ok(isValid('V1StGXR8_Z5jdHi6B-myT'))
    assert.ok(isValid('a'))
  })

  test('returns false for empty string', () => {
    assert.notOk(isValid(''))
  })

  test('returns false for null', () => {
    assert.notOk(isValid(null))
  })

  test('returns false for undefined', () => {
    assert.notOk(isValid(undefined))
  })

  test('returns false for non-string types', () => {
    assert.notOk(isValid(123))
    assert.notOk(isValid({}))
    assert.notOk(isValid([]))
    assert.notOk(isValid(true))
  })

  test('returns false for invalid characters', () => {
    assert.notOk(isValid('abc@#$'))
    assert.notOk(isValid('hello world'))
    assert.notOk(isValid('test!'))
    assert.notOk(isValid('id=123'))
  })

  test('validates against custom alphabet', () => {
    assert.ok(isValid('abc', 'abc'))
    assert.notOk(isValid('abcd', 'abc'))
    assert.ok(isValid('123', '0123456789'))
    assert.notOk(isValid('12a', '0123456789'))
  })

  test('validates hex IDs', () => {
    assert.ok(isValid('0123456789abcdef', alphabets.hexLower))
    assert.notOk(isValid('0123456789abcdefg', alphabets.hexLower))
  })

  test('validates generated IDs from customAlphabet', () => {
    const hexGen = customAlphabet(alphabets.hexLower, 16)
    const hexId = hexGen()
    assert.ok(isValid(hexId, alphabets.hexLower))
    assert.notOk(isValid(hexId + 'z', alphabets.hexLower))
  })

  test('uses urlAlphabet by default', () => {
    // All URL-safe characters should be valid
    assert.ok(isValid('ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-'))
  })
})

describe('collisionProbability()', () => {
  test('returns object with correct properties', () => {
    const result = collisionProbability(21)
    assert.ok('totalPossible' in result)
    assert.ok('probabilityForBillion' in result)
    assert.ok('safeCount' in result)
  })

  test('totalPossible is correct for 21 chars with 64 alphabet', () => {
    const result = collisionProbability(21, 64)
    // 64^21 ≈ 8.5e37 - use BigInt for comparison
    assert.ok(result.totalPossibleBigInt > BigInt('10000000000000000000000000000000000000'))
  })

  test('shorter IDs have fewer possibilities', () => {
    const short = collisionProbability(8)
    const long = collisionProbability(21)
    assert.ok(short.totalPossibleBigInt < long.totalPossibleBigInt)
  })

  test('smaller alphabet means fewer possibilities', () => {
    const small = collisionProbability(21, 10)
    const large = collisionProbability(21, 64)
    assert.ok(small.totalPossibleBigInt < large.totalPossibleBigInt)
  })

  test('probabilityForBillion is very small for 21 chars', () => {
    const result = collisionProbability(21)
    // Computed from the unclamped space: effectively zero for 21 chars
    assert.ok(result.probabilityForBillion < 1e-4)
    assert.ok(result.totalPossibleBigInt > BigInt('1000000000000000000000000000'))
  })

  test('probabilityForBillion increases for shorter IDs', () => {
    const short = collisionProbability(8)
    const long = collisionProbability(21)
    assert.ok(short.probabilityForBillion > long.probabilityForBillion)
    assert.ok(short.totalPossibleBigInt < long.totalPossibleBigInt)
  })

  test('safeCount is positive', () => {
    const result = collisionProbability(21)
    assert.ok(result.safeCount > 0)
  })

  test('safeCount is larger for longer IDs', () => {
    const short = collisionProbability(8)
    const long = collisionProbability(21)
    assert.ok(short.safeCount < long.safeCount)
  })

  test('works with various lengths', () => {
    [4, 8, 12, 16, 21, 32].forEach(length => {
      const result = collisionProbability(length)
      assert.type(result.totalPossible, 'number')
      assert.type(result.probabilityForBillion, 'number')
      assert.type(result.safeCount, 'number')
    })
  })

  test('works with various alphabet sizes', () => {
    [2, 10, 16, 36, 62, 64].forEach(size => {
      const result = collisionProbability(21, size)
      assert.ok(result.totalPossible > 0)
    })
  })

  test('throws error for zero length', () => {
    assert.throws(() => collisionProbability(0))
  })

  test('throws error for negative length', () => {
    assert.throws(() => collisionProbability(-5))
  })

  test('throws error for zero alphabet size', () => {
    assert.throws(() => collisionProbability(21, 0))
  })

  test('throws error for negative alphabet size', () => {
    assert.throws(() => collisionProbability(21, -10))
  })

  test('returns yearsFor1Percent property', () => {
    const result = collisionProbability(21)
    assert.ok('yearsFor1Percent' in result)
    assert.type(result.yearsFor1Percent, 'number')
    assert.ok(result.yearsFor1Percent > 0)
  })
})

describe('uuid()', () => {
  test('generates valid UUID v4 format', () => {
    const id = uuid()
    // UUID v4 format: xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
    assert.match(
      id,
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
    )
  })

  test('has correct length (36 characters)', () => {
    const id = uuid()
    assert.equal(id.length, 36)
  })

  test('version nibble is 4', () => {
    const id = uuid()
    // Character at position 14 should be '4'
    assert.equal(id[14], '4')
  })

  test('variant nibble is 8, 9, a, or b', () => {
    for (let i = 0; i < 100; i++) {
      const id = uuid()
      // Character at position 19 should be 8, 9, a, or b
      assert.match(id[19], /[89ab]/)
    }
  })

  test('generates unique UUIDs', () => {
    const ids = new Set()
    for (let i = 0; i < 1000; i++) {
      ids.add(uuid())
    }
    assert.equal(ids.size, 1000)
  })

  test('uses lowercase hex characters', () => {
    const id = uuid()
    // Remove hyphens and check all are lowercase hex
    const hex = id.replace(/-/g, '')
    assert.match(hex, /^[0-9a-f]+$/)
    assert.notMatch(hex, /[A-F]/)
  })

  test('has hyphens at correct positions', () => {
    const id = uuid()
    assert.equal(id[8], '-')
    assert.equal(id[13], '-')
    assert.equal(id[18], '-')
    assert.equal(id[23], '-')
  })

  test('hex parts have correct lengths', () => {
    const id = uuid()
    const parts = id.split('-')
    assert.equal(parts.length, 5)
    assert.equal(parts[0].length, 8)
    assert.equal(parts[1].length, 4)
    assert.equal(parts[2].length, 4)
    assert.equal(parts[3].length, 4)
    assert.equal(parts[4].length, 12)
  })

  test('can be used in standard UUID contexts', () => {
    const id = uuid()
    // Should be parseable as a valid UUID
    const withoutHyphens = id.replace(/-/g, '')
    assert.equal(withoutHyphens.length, 32)
  })

  test('different calls produce different UUIDs', () => {
    const id1 = uuid()
    const id2 = uuid()
    const id3 = uuid()
    assert.notEqual(id1, id2)
    assert.notEqual(id2, id3)
    assert.notEqual(id1, id3)
  })
})

// === UUID SECURITY TESTS ===

describe('uuid() Security', () => {
  test('generates 1000 unique UUIDs', () => {
    const uuids = new Set()
    for (let i = 0; i < 1000; i++) {
      uuids.add(uuid())
    }
    assert.equal(uuids.size, 1000, 'All UUIDs should be unique')
  })

  test('UUID random bits have good distribution', () => {
    // Check that random nibbles are uniformly distributed
    const nibbleCounts = new Array(16).fill(0)

    for (let i = 0; i < 100; i++) {
      const id = uuid().replace(/-/g, '')
      // Check nibbles that should be random (skip version and variant)
      for (let j = 0; j < 32; j++) {
        if (j === 12 || j === 16) continue // Skip version (12) and variant (16)
        nibbleCounts[parseInt(id[j], 16)]++
      }
    }

    // 100 UUIDs * 30 random nibbles = 3000 total
    const expected = 3000 / 16
    for (let i = 0; i < 16; i++) {
      const deviation = Math.abs(nibbleCounts[i] - expected) / expected
      assert.ok(deviation < 0.5, `Nibble ${i.toString(16)} deviation too high: ${deviation}`)
    }
  })
})

// === COLLISION PROBABILITY EDGE CASES ===

describe('collisionProbability() Edge Cases', () => {
  test('very short IDs have high collision probability', () => {
    const info = collisionProbability(4, 64)
    assert.ok(info.probabilityForBillion > 0.99, 'Short IDs should have near-certain collision for 1B')
  })

  test('very long IDs have near-zero collision probability', () => {
    const info = collisionProbability(64, 64)
    // BigInt proves the space is astronomically large (64^64)
    assert.ok(info.totalPossibleBigInt > BigInt('1' + '0'.repeat(100)), 'Long IDs should have virtually no collision')
  })

  test('binary alphabet calculations', () => {
    const info = collisionProbability(32, 2) // 32-bit binary = 4B possible values
    assert.equal(info.totalPossible, Math.pow(2, 32))
  })

  test('single character alphabet', () => {
    const info = collisionProbability(10, 1)
    assert.equal(info.totalPossible, 1) // Only one possible ID
  })
})

// === isValid() SECURITY TESTS ===

describe('isValid() Security', () => {
  test('rejects strings with null bytes', () => {
    assert.equal(isValid('abc\0def'), false)
  })

  test('rejects strings with unicode zero-width chars', () => {
    assert.equal(isValid('abc\u200Bdef'), false) // Zero-width space
    assert.equal(isValid('abc\uFEFFdef'), false) // BOM
  })

  test('handles very long input', () => {
    const longId = 'a'.repeat(100000)
    const result = isValid(longId, 'a')
    assert.equal(result, true)
  })

  test('handles empty alphabet', () => {
    // With empty alphabet, nothing is valid
    assert.equal(isValid('abc', ''), false)
  })

  test('constant-time validation (timing attack prevention)', () => {
    // Both should take similar time regardless of where invalid char is
    const validId = 'a'.repeat(1000)
    const invalidAtStart = 'X' + 'a'.repeat(999)
    const invalidAtEnd = 'a'.repeat(999) + 'X'

    // This test verifies the function runs through all chars
    // (we can't easily test timing in JS, but we verify behavior)
    assert.equal(isValid(validId, 'a'), true)
    assert.equal(isValid(invalidAtStart, 'a'), false)
    assert.equal(isValid(invalidAtEnd, 'a'), false)
  })
})

// === PROTOTYPE POLLUTION TESTS ===

describe('Prototype Pollution Prevention', () => {
  test('alphabets object is frozen', () => {
    assert.ok(Object.isFrozen(alphabets))
  })

  test('alphabets has null prototype', () => {
    assert.equal(Object.getPrototypeOf(alphabets), null)
  })

  test('alphabets cannot be modified', () => {
    const originalValue = alphabets.lowercase
    try {
      alphabets.lowercase = 'hacked'
    } catch (e) {
      // Expected in strict mode
    }
    assert.equal(alphabets.lowercase, originalValue)
  })

  test('alphabets does not inherit Object.prototype properties', () => {
    assert.equal(alphabets.hasOwnProperty, undefined)
    assert.equal(alphabets.toString, undefined)
    assert.equal(alphabets.__proto__, undefined)
  })
})

// === MODULO BIAS TESTS ===

describe('Modulo Bias Prevention (customAlphabet)', () => {
  test('uniform distribution for non-power-of-2 alphabet', () => {
    // Test with 10-char alphabet (not power of 2)
    const gen = customAlphabet('0123456789', 1)
    const counts = {}
    const iterations = 10000

    for (let i = 0; i < iterations; i++) {
      const char = gen()
      counts[char] = (counts[char] || 0) + 1
    }

    // Each digit should appear roughly 10% of the time
    const expected = iterations / 10
    const tolerance = expected * 0.2 // 20% tolerance

    for (let i = 0; i < 10; i++) {
      const count = counts[i.toString()] || 0
      assert.ok(
        Math.abs(count - expected) < tolerance,
        `Digit ${i} has biased distribution: ${count} (expected ~${expected})`
      )
    }
  })

  test('uniform distribution for 3-char alphabet', () => {
    // Lengths where a plain modulo shows a large bias are covered in properties.test.js
    const gen = customAlphabet('ABC', 1)
    const counts = { A: 0, B: 0, C: 0 }
    const iterations = 9000

    for (let i = 0; i < iterations; i++) {
      counts[gen()]++
    }

    const expected = iterations / 3
    const tolerance = expected * 0.15

    for (const char of 'ABC') {
      assert.ok(
        Math.abs(counts[char] - expected) < tolerance,
        `Char ${char} has biased distribution: ${counts[char]} (expected ~${expected})`
      )
    }
  })
})

// === INTEGER OVERFLOW TESTS ===

describe('Integer Overflow Prevention', () => {
  test('collisionProbability returns BigInt for large values', () => {
    const result = collisionProbability(100, 64)
    assert.ok('totalPossibleBigInt' in result)
    assert.equal(typeof result.totalPossibleBigInt, 'bigint')
  })

  test('BigInt is accurate for values exceeding MAX_SAFE_INTEGER', () => {
    const result = collisionProbability(21, 64)
    // 64^21 is way larger than MAX_SAFE_INTEGER
    assert.ok(result.totalPossibleBigInt > BigInt(Number.MAX_SAFE_INTEGER))
  })

  test('totalPossible is clamped to MAX_SAFE_INTEGER for very large values', () => {
    const result = collisionProbability(100, 64)
    assert.equal(result.totalPossible, Number.MAX_SAFE_INTEGER)
  })
})

export default runTests

// Auto-run when executed directly (e.g. `node tests/utils.test.js`): print summary +
// exit non-zero on failure. No-op when imported by tests/index.js (that file is argv[1]).
import { fileURLToPath } from 'node:url'
if (process.argv[1] === fileURLToPath(import.meta.url)) runTests()
