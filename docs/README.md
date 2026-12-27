# nope-id

> 🌐 **Read in another language:** [English](README.md) · [Türkçe](README.tr.md) · [Русский](README.ru.md)

A tiny, secure, URL-friendly unique string ID generator for JavaScript.

**A faster, more secure alternative to nanoid with extra features!**

<!-- bench:headline:start -->
- **Faster** - 1.5x to 3.2x faster than nanoid (CSPRNG, full URL-safe alphabet); wins all 5 core benchmarks ([see benchmarks](#performance))
<!-- bench:headline:end -->
- **Security Hardened** - Reduced timing-leak validators, modulo bias elimination, prototype pollution protection ([see security](#security))
- **Well Tested** - 497 tests including security & entropy tests ([see testing](#testing))
- **Cryptographically Secure** - Uses the platform CSPRNG (`crypto.randomFillSync()` in Node.js, `crypto.getRandomValues()` in browsers)
- **Zero Dependencies** - No external dependencies
- **URL-safe** - Uses `A-Za-z0-9_-` characters
- **Dual Module** - Works with both ESM (`import`) and CommonJS (`require`)
- **TypeScript** - Full type definitions for both `import` and `require`
- **Collision-resistant** - Strictly-monotonic sortable IDs, origin-tagged distributed IDs
- **Many ID Formats** - UUID v4 & **v7**, **ULID** (spec-compliant + monotonic factory), **Snowflake**, **MongoDB ObjectId**
- **Extra Features** - Prefixed IDs, sortable IDs, **Sqids** (reversible encoding), **typed IDs**, format validators, and more!

## Installation

```bash
npm install nope-id
```

## Quick Start

### ES Modules (import)

```javascript
import { nopeid } from 'nope-id'

const id = nopeid() // "V1StGXR8_Z5jdHi6B-myT"
```

### CommonJS (require)

```javascript
const { nopeid } = require('nope-id')

const id = nopeid() // "V1StGXR8_Z5jdHi6B-myT"
```

### Default Export

```javascript
// ES Modules
import nopeid from 'nope-id'
const id = nopeid() // "V1StGXR8_Z5jdHi6B-myT"

// CommonJS
const nopeid = require('nope-id')
const id = nopeid() // "V1StGXR8_Z5jdHi6B-myT"
```

---

## API Reference

### Core Functions

#### `nopeid(size = 21)`

Generates a secure, URL-safe unique ID.

```javascript
// ES Modules
import { nopeid } from 'nope-id'

nopeid()    // "V1StGXR8_Z5jdHi6B-myT" (21 characters)
nopeid(10)  // "IRFa-VaY2b" (10 characters)
nopeid(32)  // "V1StGXR8_Z5jdHi6B-myTV1StGXR8_Z5" (32 characters)
nopeid(0)   // "" (empty string for zero/negative)

// CommonJS
const { nopeid } = require('nope-id')
const id = nopeid() // "V1StGXR8_Z5jdHi6B-myT"
```

#### `customAlphabet(alphabet, defaultSize = 21)`

Creates a custom ID generator with your own alphabet.

```javascript
// ES Modules
import { customAlphabet } from 'nope-id'

// Hex IDs
const hexId = customAlphabet('0123456789abcdef', 16)
hexId()   // "4f90d13a42f17f80"
hexId(8)  // "a3b2c1d4"

// Numbers only
const numericId = customAlphabet('0123456789', 8)
numericId() // "48293751"

// Custom characters
const customId = customAlphabet('ABCDEFGHIJKLMNOPQRSTUVWXYZ', 6)
customId() // "BKWXYZ"

// Binary IDs
const binaryId = customAlphabet('01', 16)
binaryId() // "1010110011001010"

// CommonJS
const { customAlphabet } = require('nope-id')
const hexGen = customAlphabet('0123456789abcdef', 16)
const id = hexGen() // "4f90d13a42f17f80"
```

> **Alphabet rules:** 1 to 256 unique characters from Latin-1 (U+0000 to U+00FF); anything else throws. An alphabet with exactly the hex, base64url or base64 character set (in any order) takes a fully native fast path. `nope-id/non-secure` also accepts characters beyond Latin-1, such as Cyrillic, but throws on surrogate pairs such as emoji.

#### `customRandom(alphabet, defaultSize, getRandom)`

Creates a custom ID generator with your own random function.

```javascript
// ES Modules
import { customRandom } from 'nope-id'

// Use custom random source
const customGen = customRandom(
  'abcdef',
  10,
  (size) => new Uint8Array(size).fill(1)  // Deterministic for testing
)
customGen() // Deterministic output

// CommonJS
const { customRandom } = require('nope-id')
```

> `getRandom(bytes)` is asked for at most 65536 bytes per call (safe to wrap `crypto.getRandomValues`) and must return at least that many. A generator that never yields a byte usable for the alphabet throws instead of looping forever. Seeded output is reproducible within one version only: the byte-to-character mapping may change between releases.

#### `random(bytes)`

Generates cryptographically secure random bytes.

```javascript
// ES Modules
import { random } from 'nope-id'

const bytes = random(16)  // Uint8Array(16) with random bytes
const bytes2 = random(32) // Uint8Array(32) with random bytes

// CommonJS
const { random } = require('nope-id')
const bytes = random(16)
```

---

### ID Generation Functions

#### `prefixedId(prefix, size = 21, separator = '_')`

Generates an ID with a prefix - perfect for database entries!

```javascript
// ES Modules
import { prefixedId } from 'nope-id'

prefixedId('user')           // "user_V1StGXR8_Z5jdHi6B-myT"
prefixedId('order', 10)      // "order_IRFa-VaY2b"
prefixedId('prod', 8, '-')   // "prod-Z5jdHi6B"
prefixedId('cust', 12, ':')  // "cust:a1b2c3d4e5f6"

// Real-world examples
const userId = prefixedId('usr')       // "usr_V1StGXR8_Z5jdHi6B-myT"
const orderId = prefixedId('ord')      // "ord_IRFa-VaY2bKwxyz..."
const productId = prefixedId('prod')   // "prod_Z5jdHi6B-myT..."
const transactionId = prefixedId('txn') // "txn_8_Z5jdHi6B..."

// CommonJS
const { prefixedId } = require('nope-id')
const id = prefixedId('user') // "user_V1StGXR8_Z5jdHi6B-myT"
```

#### `sortableId(size = 22)`

> **Legacy API.** Prefer [`orderedId()`](#orderedid) for new sortable IDs.

Generates a ULID-like sortable ID with monotonic guarantee. Uses Crockford's Base32 for lexicographic sorting.

**Features:**
- 10 chars timestamp + 12 chars random = 22 chars default
- Chronologically sortable (lexicographic order)
- Same-millisecond IDs are guaranteed monotonically increasing
- Can decode timestamp with `decodeTime()`
- Sizes > 22 are padded with extra Crockford Base32 random chars; sizes < 22 truncate to the timestamp prefix (use size ≥ 22 to keep the monotonic guarantee)

```javascript
// ES Modules
import { sortableId, decodeTime } from 'nope-id'

const id1 = sortableId() // "01HGW2BBK0QZRMTX12345A"
// wait some time...
const id2 = sortableId() // "01HGW2BBK1ABCDEFGHJKMN"

// Chronologically sortable
console.log(id1 < id2) // true

// Same millisecond - monotonically increasing
const ids = []
for (let i = 0; i < 5; i++) {
  ids.push(sortableId())
}
// All IDs are unique and strictly increasing
// ids[0] < ids[1] < ids[2] < ids[3] < ids[4]

// Custom size
sortableId(30) // 30 character sortable ID

// Decode timestamp
const id = sortableId()
const date = decodeTime(id)
console.log(date) // Date object when ID was created

// CommonJS
const { sortableId, decodeTime } = require('nope-id')
const id = sortableId()
const timestamp = decodeTime(id)
```

#### `decodeTime(sortableIdStr)`

Extracts the timestamp from a sortable ID.

```javascript
// ES Modules
import { sortableId, decodeTime } from 'nope-id'

const id = sortableId()
const date = decodeTime(id)

console.log(date)            // 2024-01-15T10:30:00.000Z
console.log(date.getTime())  // 1705314600000

// Error handling
try {
  decodeTime('invalid')  // throws Error
} catch (e) {
  console.log('Invalid sortable ID')
}

// CommonJS
const { sortableId, decodeTime } = require('nope-id')
```

#### `generateMany(count, size = 21)`

Generates multiple unique IDs at once.

```javascript
// ES Modules
import { generateMany } from 'nope-id'

const ids = generateMany(5)
// ["V1StGXR8_Z5jdHi6B-myT", "IRFa-VaY2bKwxyz...", ...]

const shortIds = generateMany(100, 8)
// 100 short IDs of 8 characters each

generateMany(0)   // [] (empty array)
generateMany(-5)  // [] (empty array)

// Bulk insert example
const userIds = generateMany(1000, 21)
await db.users.insertMany(
  userIds.map(id => ({ id, createdAt: new Date() }))
)

// CommonJS
const { generateMany } = require('nope-id')
const ids = generateMany(100)
```

#### `uuid()`

Generates a UUID v4 compatible string.

```javascript
// ES Modules
import { uuid } from 'nope-id'

uuid() // "110ec58a-a0f2-4ac4-8393-c866d813b8d1"
uuid() // "f47ac10b-58cc-4372-a567-0e02b2c3d479"

// Use in databases expecting UUID
const user = {
  id: uuid(),
  name: 'John'
}

// CommonJS
const { uuid } = require('nope-id')
const id = uuid()
```

#### `slugId(size = 12)`

Generates a slug-friendly ID (lowercase + numbers only). Perfect for URLs!

```javascript
// ES Modules
import { slugId } from 'nope-id'

slugId()   // "a8b3c9d2e1f4"
slugId(8)  // "x7y2z9w4"
slugId(16) // "a1b2c3d4e5f6g7h8"

// URL-friendly usage
const articleSlug = `my-article-${slugId()}`
// "my-article-a8b3c9d2e1f4"

// CommonJS
const { slugId } = require('nope-id')
const slug = slugId()
```

#### `shortId(size = 8)`

Generates a short ID without similar-looking characters (no 0/O, 1/l/I). Perfect for user-facing codes!

```javascript
// ES Modules
import { shortId } from 'nope-id'

shortId()   // "aBc7XyW9"
shortId(6)  // "Kp3Wn8"
shortId(10) // "aBc7XyW9Kp"

// Perfect for:
// - Verification codes
// - Short URLs
// - User-readable references
// - Ticket numbers

const verificationCode = shortId(6) // "Kp3Wn8"
const ticketNumber = shortId(8)     // "aBc7XyW9"

// CommonJS
const { shortId } = require('nope-id')
const code = shortId(6)
```

#### `nopeidAsync(size = 21)`

`nopeid()` wrapped in a promise, for APIs that expect one. The ID itself is made synchronously.

```javascript
// ES Modules
import { nopeidAsync } from 'nope-id'

const id = await nopeidAsync()     // "V1StGXR8_Z5jdHi6B-myT"
const id2 = await nopeidAsync(32)  // 32 character async ID

// Parallel generation
const ids = await Promise.all([
  nopeidAsync(),
  nopeidAsync(),
  nopeidAsync()
])

// CommonJS
const { nopeidAsync } = require('nope-id')
const id = await nopeidAsync()
```

---

### Distributed System Functions

#### `getFingerprint()`

Gets a unique fingerprint for the current process/device. Generated once and cached.

```javascript
// ES Modules
import { getFingerprint } from 'nope-id'

const fp = getFingerprint() // "aB3x" (4 characters)
const fp2 = getFingerprint() // "aB3x" (same value, cached)

// Useful for distributed systems to identify origin
console.log(`ID generated by process: ${getFingerprint()}`)

// CommonJS
const { getFingerprint } = require('nope-id')
const fingerprint = getFingerprint()
```

#### `distributedId(size = 25)`

Generates an ID with a process-fingerprint prefix. Useful for tracing ID origin in multi-process or multi-node systems. Collision resistance comes from the random tail, so `size` must leave room for it (16 to 65536; other values throw).

**Format:** `fingerprint_randomPart`

```javascript
// ES Modules
import { distributedId, getFingerprint } from 'nope-id'

distributedId()   // "aB3x_V1StGXR8_Z5jdHi6B-my" (25 chars)
distributedId(30) // "aB3x_V1StGXR8_Z5jdHi6B-myTxK9q" (30 chars)
distributedId(8)  // throws: size must be between 16 and 65536

// In multi-process / multi-node systems, each origin's IDs carry its fingerprint
// Node 1: "aB3x_V1StGXR8_Z5jdHi6B-my"
// Node 2: "kL9m_IRFa-VaY2bKwxyz12aBc"
// Node 3: "pQ7r_Z5jdHi6B-myTV1St8Qw3"

// Identify which origin generated an ID
const id = distributedId()
const nodeFingerprint = id.slice(0, 4) // always 4 characters, and it may contain a "_"
console.log(`Generated by node: ${nodeFingerprint}`)

// CommonJS
const { distributedId } = require('nope-id')
const id = distributedId()
```

---

### Utility Functions

#### `isValid(id, alphabet = urlAlphabet)`

Validates if a string is a valid ID for the given alphabet.

```javascript
// ES Modules
import { isValid, urlAlphabet, alphabets } from 'nope-id'

isValid('V1StGXR8_Z5jdHi6B-myT')  // true
isValid('')                        // false
isValid(null)                      // false
isValid('abc@#$')                  // false (invalid chars)

// Validate with custom alphabet
isValid('abc123', 'abc123')        // true
isValid('ABC', 'abc')              // false
isValid('12345678', alphabets.numbers) // true

// CommonJS
const { isValid } = require('nope-id')
const valid = isValid('V1StGXR8_Z5jdHi6B-myT')
```

#### `collisionProbability(idLength, alphabetSize = 64)`

Calculate collision probability for given parameters.

```javascript
// ES Modules
import { collisionProbability } from 'nope-id'

const info = collisionProbability(21)
console.log(info)
// {
//   totalPossible: 9007199254740991,   // clamped to MAX_SAFE_INTEGER (use totalPossibleBigInt for exact)
//   totalPossibleBigInt: 85070591730234615865843651857942052864n, // 64^21 ≈ 8.5e37
//   probabilityForBillion: 5.877471748233966e-21, // accurately computed via Math.expm1
//   safeCount: 1.086e+19,              // ~50% collision after generating this many IDs
//   yearsFor1Percent: 4.133e+7         // years at 1 ID/ms before 1% collision
// }

// Compare different lengths
collisionProbability(8)   // Much higher collision risk
collisionProbability(32)  // Very low collision risk

// Custom alphabet size
collisionProbability(21, 62)  // Alphanumeric only
collisionProbability(21, 16)  // Hex only

// CommonJS
const { collisionProbability } = require('nope-id')
const info = collisionProbability(21)
```

---

### Pre-built Alphabets

```javascript
// ES Modules
import { alphabets, customAlphabet } from 'nope-id'

// Available alphabets
alphabets.alphanumeric    // "0-9A-Za-z" (62 chars)
alphabets.lowercase       // "a-z" (26 chars)
alphabets.uppercase       // "A-Z" (26 chars)
alphabets.numbers         // "0-9" (10 chars)
alphabets.hexLower        // "0-9a-f" (16 chars)
alphabets.hexUpper        // "0-9A-F" (16 chars)
alphabets.nolookalikes    // No confusing chars (48 chars)
alphabets.nolookalikesSafe // Extra safe version (36 chars)
alphabets.binary          // "01" (2 chars)
alphabets.octal           // "0-7" (8 chars)
alphabets.base32          // RFC 4648 Base32 (32 chars)
alphabets.base32Lower     // Lowercase Base32 (32 chars)
alphabets.base58          // Bitcoin Base58 (58 chars)
alphabets.filename        // Filename-safe (64 chars)

// Usage with customAlphabet
const hexGen = customAlphabet(alphabets.hexLower, 32)
hexGen() // "a1b2c3d4e5f67890abcdef1234567890"

const base58Gen = customAlphabet(alphabets.base58, 22)
base58Gen() // Bitcoin-style ID

const safeGen = customAlphabet(alphabets.nolookalikesSafe, 8)
safeGen() // Very readable code

// CommonJS
const { alphabets, customAlphabet } = require('nope-id')
const gen = customAlphabet(alphabets.hexLower, 16)
```

---

## Additional ID Formats & Helpers

These secure-only generators and helpers are exposed as tree-shakeable named exports and **never touch the hot path** of `nopeid()`; import only what you use.

### `uuidv7()`

Time-ordered UUID (RFC 9562), database-index friendly and sortable by creation time. IDs made in the same millisecond are in random order; use [`orderedId()`](#orderedid) when that matters. The first 48 bits encode the Unix-ms timestamp.

```javascript
import { uuidv7, isValidUUID } from 'nope-id'

uuidv7()                  // "0192f3c1-8e2a-7b3c-9d4e-5f60718293a4"
isValidUUID(uuidv7(), 7)  // true
```

### `ulid(seedTime?)` & `monotonicFactory()`

Spec-compliant 26-char ULID (Crockford Base32: 10 timestamp + 16 random). `ulid()` uses fresh randomness per call; `monotonicFactory()` returns a generator with **isolated** state that guarantees strictly increasing IDs within the same millisecond (without touching the global `sortableId()` state).

```javascript
import { ulid, monotonicFactory, decodeTime } from 'nope-id'

ulid()              // "01ARZ3NDEKTSV4RRFFQ69G5FAV"
decodeTime(ulid())  // Date

const next = monotonicFactory()
next() < next()     // true (same ms, strictly increasing)
```

`seedTime` must be an integer in `[0, 281474976710655]` (the 48-bit ULID spec maximum); anything else (NaN, negatives, fractions, `Date` objects) throws.

### `snowflakeFactory(options)`, `snowflake()` & `decodeSnowflake(id)`

Twitter-style 64-bit distributed IDs returned as **strings** (BigInt-safe). Layout: 41-bit timestamp · 10-bit node id · 12-bit sequence. Each factory owns its own sequence state (coordination-free per node).

```javascript
import { snowflakeFactory, decodeSnowflake, snowflake } from 'nope-id'

const next = snowflakeFactory({ nodeId: 1 })  // optional: { epoch }
const id = next()                              // "1838219834727337984"
decodeSnowflake(id)  // { timestamp: Date, nodeId: 1, sequence: 0 }

snowflake()  // default single-node generator (node id derived from fingerprint)
```

`nodeId` must be an integer from 0 to 1023, otherwise it throws. `epoch` (default `1288834974657`, the Twitter epoch) must be a non-negative safe integer in milliseconds, and a clock reading earlier than the epoch throws `Snowflake clock is before the epoch`. Malformed ids or epochs throw `Invalid Snowflake ID` / `Invalid snowflake epoch`.

### `objectId()` & `decodeObjectIdTime(id)`

MongoDB ObjectId-compatible 24-char hex (4-byte timestamp + 5-byte per-process value + 3-byte counter).

```javascript
import { objectId, decodeObjectIdTime } from 'nope-id'

objectId()                      // "65f1c3e2a1b2c3d4e5f60718"
decodeObjectIdTime(objectId())  // Date
```

### `sqidsFactory(options)`: reversible integer encoding

Encode arrays of non-negative integers into short, URL-safe, **reversible** strings, for example to hide sequential database IDs in URLs. This is obfuscation, **not** encryption.

```javascript
import { sqidsFactory } from 'nope-id'

const sqids = sqidsFactory()        // { alphabet? (3+ unique chars), minLength? (0-255), blocklist? }
const id = sqids.encode([1, 2, 3])  // "86Rf07"
sqids.decode(id)                    // [1, 2, 3]
```

> The default has **no** profanity blocklist (to stay tiny). Pass your own `blocklist` if you need one.

### `defineId(prefix, options?)`: typed prefixed IDs

Stripe-style typed IDs with a generator, a type guard, and a parser. In TypeScript the generated id is typed as `` `${prefix}_${string}` ``.

```typescript
import { defineId } from 'nope-id'

const UserId = defineId('user')   // { size? (1-65536), separator?, alphabet? }
const id = UserId.generate()      // type: `user_${string}`
UserId.is(id)                     // true (type guard narrows the type)
UserId.parse(id)                  // { prefix: 'user', id: '<21 chars>' }
UserId.parse('user_abc')          // null (wrong length)
```

### `isValidUUID(id, version?)` & `isValidULID(id)`

Format validators for UUID and ULID strings.

```javascript
import { isValidUUID, isValidULID, uuidv7 } from 'nope-id'

isValidUUID('110ec58a-a0f2-4ac4-8393-c866d813b8d1')  // true
isValidUUID(uuidv7(), 7)                              // true (version-pinned)
isValidULID('01ARZ3NDEKTSV4RRFFQ69G5FAV')             // true
```

> These formats use cryptographic randomness and are **secure-version only**; they are not part of `nope-id/non-secure`.

---

## Sortable, monotonic IDs

### `orderedId()`

A fixed-format, strictly-monotonic, lexicographically-sortable 21-char Base58 ID. Layout: 8 timestamp + 5 counter + 8 random.

Same 21-char Base58 shape as [sparkid](https://www.npmjs.com/package/sparkid), with the same clock-rewind clamp and time bump on counter overflow, plus one more fresh random char per ID (8 chars, ~47 bits, against sparkid's 7, ~41 bits). On Node 22 it measures about 1.1x `sparkid` per call, and `orderedId.many()` about 2.2x a `sparkid` loop (multi-process Welch t-test, `benchmarks/orderedid-vs-sparkid.bench.js`).

```javascript
import { orderedId } from 'nope-id'

orderedId()                                // "1okw67hF111114mDXU1ez"

// Strict monotonicity holds across NTP corrections, container resumes, etc.
// When Date.now() goes backwards, orderedId reuses the larger cached prefix
// and keeps advancing the counter, so the next ID is still strictly greater.
orderedId() < orderedId() // true

// Parse the time, counter, and random tail back out
orderedId.parse('1okw67hF111114mDXU1ez')
// { timestamp: Date, counter: 0, random: '4mDXU1ez' }

// 21-byte ASCII representation (latin1 char codes; NOT packed binary)
orderedId.asciiBytes() // Uint8Array(21)

// Batch: reads the clock once per batch (and every 4096 IDs), so it is
// faster per ID than calling orderedId() in a loop. Always strictly increasing.
orderedId.many(1000) // string[] of 1000 sortable IDs
```

**When to choose `orderedId()` over `sortableId()`:**
- It is strictly monotonic (`b > a`), not just non-decreasing.
- Counter overflow does a synthetic time bump instead of a busy-wait loop.
- Clock rewind is clamped: it never emits a smaller timestamp than one it already returned.
- Output is always 21 chars; no size parameter, no truncation foot-guns.

`sortableId()` is a legacy API; prefer `orderedId()` for new code.

**Batch generation with `orderedId.many(count)`**

`orderedId.many(count)` returns an array of `count` strictly-monotonic IDs. It reads the wall clock once at the start of the batch and again only every 4096 IDs, so the per-ID `Date.now()` cost is amortized across the batch with no background timer and no change to the per-call `orderedId()` path. Ordering is always exact (the counter separates same-millisecond IDs); an embedded timestamp may lag real time by however long it takes to emit up to ~4096 IDs (sub-millisecond in practice). On Node 22 that is roughly 1.9x the throughput of calling `orderedId()` in a loop. `count <= 0` returns `[]`; `count > 1_000_000` throws.

```javascript
const ids = orderedId.many(10000) // 10,000 sortable IDs, one clock read per 4096
ids[0] < ids[1] // true (strictly increasing)
```

> orderedId is sortable by design: its prefix reveals creation time. **Don't use it as a bearer secret.** For secrets, use `secureToken()`.

---

## Secure tokens (bearer secrets)

`nopeid()` returns substrings of a long-lived cached pool string for throughput. That cache is fine for public IDs, but for bearer secrets (API keys, session tokens, password-reset tokens) it means a memory dump could expose tokens that have not yet been requested. The `secureToken` family defeats that class of risk: each call allocates its own buffer, fills from CSPRNG, maps to the alphabet, then zeros the raw bytes before returning.

> The returned JavaScript string itself cannot be zeroized: V8 strings are immutable and live in the GC heap. If your threat model requires memory-clearable secrets, keep the bytes as `Buffer`/`Uint8Array` and never `.toString()`.

### `secureToken(size = 48)`

```javascript
import { secureToken } from 'nope-id'

secureToken()       // 48-char URL-safe token (default)
secureToken(64)     // 64-char token
secureToken(32)     // 32 is the minimum; anything smaller throws
secureToken(65536)  // 65536 is the maximum; anything larger throws
```

- URL-safe 64-char alphabet (`A-Za-z0-9_-`)
- Bias-free (`byte & 63`)
- No future-token cache; raw bytes zeroized after stringification
- **Store hashed tokens** (e.g. SHA-256), never the raw token

### `apiKey(prefix = 'nope_live', size = 40)`

```javascript
import { apiKey } from 'nope-id'

apiKey()                       // "nope_live_<40 chars>"
apiKey('sk_live', 40)          // "sk_live_<40 chars>"
apiKey('myapp_test', 32)       // "myapp_test_<32 chars>"
```

A thin wrapper over `secureToken`: validates the prefix (non-empty, no whitespace) and joins with `_`. Naming convention (Stripe-style `sk_live_`, GitHub-style `ghp_`, etc.) is up to you.

### `defineToken(prefix, options?)`: typed secure tokens

Stripe-style: a `generate` / `is` / `parse` triple, but the body comes from `secureToken` and the alphabet is fixed to URL-safe 64-char for stability.

```javascript
import { defineToken } from 'nope-id'

const SessionToken = defineToken('sess', { size: 48 })

const t = SessionToken.generate()    // "sess_<48 chars>"
SessionToken.is(t)                   // true
SessionToken.parse(t)                // { prefix: 'sess', token: '<48 chars>' }
SessionToken.is('sess_short')        // false (length is enforced)
```

---

## Choose the right ID

| Use case | API | Size | Why |
|---|---|---|---|
| Log / request ID | `nopeid(16)` | 16 | Fastest, pooled, public-safe |
| Public URL ID | `nopeid(21)` | 21 | 126 bits, no future-token issues for public IDs |
| DB object ID | `nopeid(21)` or `orderedId()` | 21 | Random or sortable |
| Sortable DB primary key | `orderedId()` | 21 | Lex-sortable, strictly monotonic, B-tree friendly |
| Invite / verification code | `shortId(12)` | 12 | No look-alikes, user-typeable |
| API key | `apiKey('myapp_live', 40)` | prefix + 40 | Prefixed, unpooled, 240+ bits |
| Session token | `secureToken(48)` | 48 | Unpooled, ephemeral |
| Password reset token | `secureToken(48)` | 48 | One-time use; hash before storage |
| Email verification | `secureToken(40)` | 40 | TTL + one-time use |
| Payment / high-value | `secureToken(64)` | 64 | Maximum entropy budget |

Net rule:
- **Pooled, fast, public-safe** → `nopeid()` family
- **Unpooled, ephemeral, server secret** → `secureToken()` family
- **Time-ordered, monotonic, DB-friendly** → `orderedId()`

---

## Security profiles

- `nopeid()` is optimized for public, non-secret identifiers. The pooled string cache may hold a window of future-ID material in memory; acceptable for public IDs, inappropriate for bearer secrets.
- `orderedId()` is optimized for sortable, monotonic identifiers and intentionally reveals creation time in its prefix. Not a secret; safe to expose. For performance it draws its 8-char random tail from a pooled cache (refilled in bulk from CSPRNG), so a memory dump may contain future random-tail material, which is acceptable because `orderedId()` is not a bearer secret. Use `secureToken()` when unguessability of yet-unissued values matters.
- `secureToken()` is optimized for bearer secrets. No future-token cache; raw bytes are zeroized after stringification (the returned string itself cannot be zeroed, a JavaScript limitation).
- `apiKey()` and `defineToken()` are convenience wrappers over `secureToken()`: same security profile, plus a stable prefix.
- `objectId()`, `uuidv7()`, `ulid()`, `snowflake()` and `sqidsFactory()` output are **structured identifiers**, not bearer secrets: they encode time, sequence or machine id and must not be used where unguessability matters.
- `sortableId()` is legacy; prefer `orderedId()` for new code.

> **Benchmarks policy.** A "faster than X" claim against `sparkid`, `nanoid`, `ulid`, etc. is only written into this README if measurements on the same machine / Node version / harness back it up; otherwise we say "comparable performance". `orderedId()` vs `sparkid` is measured with a multi-process Welch t-test (`benchmarks/orderedid-vs-sparkid.bench.js`): on Node 22 (darwin/arm64) `orderedId()` is about 1.1x `sparkid` per call (both pay one `Date.now()` per ID, the largest part of the hot path), and `orderedId.many()` is about 2.2x a `sparkid` loop because it amortizes the clock read.

---

## Non-Secure Version

For non-critical use cases (UI element IDs, temporary keys, etc.) there is also a `Math.random()` build, `nope-id/non-secure`, for environments where a CSPRNG is unavailable or unwanted:

```javascript
// ES Modules
import { nopeid, sortableId, prefixedId } from 'nope-id/non-secure'

nopeid()      // Uses Math.random(): NOT cryptographically secure
sortableId()  // Still has monotonic guarantee
prefixedId('user') // Still works the same way

// CommonJS
const { nopeid, sortableId } = require('nope-id/non-secure')
const id = nopeid()
```

**Warning:** Do not use for security-sensitive purposes like tokens, passwords, or session IDs!

> **Performance note:** the non-secure build is not the fast path. On Node.js the secure `nopeid()` is about 3x faster, because its pool is filled by one native base64url encode per refill while `Math.random()` output has to be unpacked character by character. Choose `nope-id/non-secure` for its contract, not for speed.

**Use cases for non-secure version:**
- UI element IDs (React keys, etc.)
- Temporary file names
- Log correlation IDs
- Test fixtures
- Any case where cryptographic security is not required

---

## Real-World Examples

### Database Primary Keys

```javascript
// ES Modules
import { prefixedId, orderedId } from 'nope-id'

// User table with prefixed IDs
const user = {
  id: prefixedId('usr'),  // "usr_V1StGXR8_Z5jdHi6B-myT"
  email: 'john@example.com'
}

// Orders with sortable, strictly-monotonic IDs (auto-sorted by creation time)
const order = {
  id: orderedId(),  // "1okw67hF111114mDXU1ez"
  userId: user.id,
  total: 99.99
}

// CommonJS
const { prefixedId, orderedId } = require('nope-id')
```

### API Token Generation

```javascript
// ES Modules
import { apiKey, secureToken, defineToken } from 'nope-id'

// Prefixed API key (unpooled, ephemeral, prefix validated)
const key = apiKey('sk_live', 40)        // "sk_live_<40 chars>"

// Refresh / session / password-reset tokens
const refreshToken = secureToken(48)     // 48-char URL-safe, CSPRNG, zeroized

// Typed token with a generate / is / parse triple
const SessionToken = defineToken('sess', { size: 48 })
const sessionToken = SessionToken.generate()

// CommonJS
const { apiKey, secureToken, defineToken } = require('nope-id')
```

> The `secureToken` family bypasses the `nopeid()` string pool: each call is its own CSPRNG fill, so a memory dump cannot reveal tokens that have not yet been issued. Use it for any bearer secret. Use `nopeid()` / `prefixedId()` for public IDs only.

### URL Shortener

```javascript
// ES Modules
import { slugId, shortId } from 'nope-id'

// Short URLs
const shortUrl = `https://short.ly/${slugId(8)}`
// "https://short.ly/a8b3c9d2"

// User-friendly codes
const shareCode = shortId(6)  // "Kp3Wn8" (no confusing characters)

// CommonJS
const { slugId, shortId } = require('nope-id')
```

### Distributed Systems

```javascript
// ES Modules
import { distributedId, orderedId, getFingerprint } from 'nope-id'

// Origin-tagged IDs (fingerprint prefix lets you trace which process emitted them)
const eventId = distributedId()
// "aB3x_V1StGXR8_Z5jdHi6B-my"

// Log with origin identification
console.log(`[${getFingerprint()}] Processing event ${eventId}`)

// Time-series data with sortable, strictly-monotonic IDs
const metric = {
  id: orderedId(),
  timestamp: new Date(),
  value: 42
}

// CommonJS
const { distributedId, orderedId, getFingerprint } = require('nope-id')
```

### React / Next.js

```jsx
// ES Modules (React)
import { nopeid, prefixedId } from 'nope-id'

function TodoList() {
  const [items, setItems] = useState([])
  // Create the ID together with the item, not while rendering: a key has to stay the same
  const add = text => setItems(list => [...list, { id: nopeid(), text }])
  return (
    <ul>
      {items.map(item => (
        <li key={item.id}>{item.text}</li>
      ))}
    </ul>
  )
}

function CreateUser() {
  const [userId] = useState(() => prefixedId('usr'))
  // ...
}

// Non-critical UI keys may also use the Math.random() build (never for secrets)
import { nopeid } from 'nope-id/non-secure'
```

### Express.js API

```javascript
// CommonJS
const express = require('express')
const { prefixedId, orderedId, uuid } = require('nope-id')

const app = express()

app.post('/users', (req, res) => {
  const user = {
    id: prefixedId('usr'),
    ...req.body
  }
  // Save user...
  res.json(user)
})

app.post('/orders', (req, res) => {
  const order = {
    id: orderedId(),  // Sortable, strictly-monotonic by creation time
    ...req.body
  }
  // Save order...
  res.json(order)
})

// For systems expecting UUID
app.post('/legacy-api', (req, res) => {
  const record = {
    id: uuid(),
    ...req.body
  }
  res.json(record)
})
```

---

## Comparison with nanoid

| Feature | nope-id | nanoid |
|---------|---------|--------|
| Secure random | ✅ | ✅ |
| URL-safe | ✅ | ✅ |
| TypeScript | ✅ | ✅ |
| ESM + CommonJS | ✅ | ⚠️ ESM-only |
| Prefixed IDs | ✅ | ❌ |
| Sortable IDs (ULID-like) | ✅ | ❌ |
| Monotonic guarantee | ✅ | ❌ |
| Timestamp decoding | ✅ | ❌ |
| Distributed IDs | ✅ | ❌ |
| Process fingerprint | ✅ | ❌ |
| UUID v4 | ✅ | ❌ |
| UUID v7 (time-ordered) | ✅ | ❌ |
| ULID (spec-compliant) | ✅ | ❌ |
| Monotonic ULID factory | ✅ | ❌ |
| Snowflake IDs | ✅ | ❌ |
| MongoDB ObjectId | ✅ | ❌ |
| Sqids (reversible encoding) | ✅ | ❌ |
| Typed IDs (TS template types) | ✅ | ❌ |
| Format validators (UUID/ULID) | ✅ | ❌ |
| Slug IDs | ✅ | ❌ |
| Short IDs (no lookalikes) | ✅ | ❌ |
| Batch generation | ✅ | ❌ |
| Validation | ✅ | ❌ |
| Collision calculator | ✅ | ❌ |
| Pre-built alphabets | ✅ (14) | Limited |

---

## Browser Support

Works in all modern browsers with Web Crypto API support.

```html
<script type="module">
  import { nopeid, prefixedId } from 'https://unpkg.com/nope-id/index.browser.js'

  console.log(nopeid())        // "V1StGXR8_Z5jdHi6B-myT"
  console.log(prefixedId('user')) // "user_V1StGXR8_..."
</script>
```

**Bundlers:** Vite, Parcel and esbuild pick this build for browser targets through the `browser` export condition; Rollup needs `nodeResolve({ browser: true })`. Platform-neutral modes set no such condition and resolve to the Node.js build, so `node:crypto` stays unresolved. Add the condition yourself: `--conditions=browser` in esbuild, `resolve: { conditionNames: ['browser', 'import', 'default'] }` in Rolldown. Use `import` in browser code: `require('nope-id')` resolves to the Node.js build.

---

## Security

nope-id is designed with security as a top priority. We've implemented multiple security hardening measures that go beyond basic cryptographic randomness.

### Cryptographic Security

- **Node.js**: `crypto.randomFillSync()` from `node:crypto` (CSPRNG)
- **Browser**: `crypto.getRandomValues()` (CSPRNG)

### Security Hardening

| Security Feature | Description |
|-----------------|-------------|
| **Reduced Timing Leaks** | `isValid()` checks every character with a table lookup and never returns early at the first invalid one, so its running time depends on the input length, not on where an invalid character sits |
| **Modulo Bias Elimination** | Uses rejection sampling to ensure perfectly uniform distribution for all alphabet sizes (not just powers of 2) |
| **Prototype Pollution Protection** | `alphabets` object is frozen with null prototype - immune to prototype pollution attacks |
| **Integer Overflow Protection** | `collisionProbability()` uses BigInt for accurate calculations with astronomically large numbers |
| **DoS Prevention** | `sortableId()`, `orderedId()` and `snowflake()` do not block on a frozen or rewound system clock, `customRandom()` throws on a `getRandom` that never yields a usable byte, and `defineId()`, `distributedId()`, `secureToken()` and sqids `minLength` enforce size limits |
| **Buffer Safety** | Requests above 64 KiB get a one-shot buffer, so the shared pool never grows; Web Crypto calls stay within their 65536-byte limit |

### Best Practices

- Use `secureToken()`, `apiKey()` or `defineToken()` for bearer secrets (session tokens, API keys, reset tokens)
- Use `orderedId()` for time-ordered, strictly-monotonic IDs
- Use `distributedId()` when an ID should show which process created it
- Only use `nope-id/non-secure` for non-security-critical purposes

### Reporting a Vulnerability

Please report suspected vulnerabilities privately, as described in [SECURITY.md](../SECURITY.md).

---

## Testing

nope-id has comprehensive test coverage with **497 tests** across 12 test suites, including security-specific tests.

### Run Tests

```bash
# Run all tests
npm test

# Run specific test suites
npm run test:core        # Core functions (nopeid, customAlphabet, random)
npm run test:features    # Features (prefixedId, sortableId, uuid, etc.)
npm run test:utils       # Utilities (isValid, collisionProbability)
npm run test:non-secure  # Non-secure version tests
npm run test:idtypes     # ID formats (uuidv7, ulid, snowflake, objectId)
npm run test:encoding    # Sqids, typed IDs, format validators
npm run test:secure-token # secureToken, apiKey, defineToken
npm run test:ordered-id  # orderedId, orderedId.many, parse, asciiBytes
npm run test:parity      # ESM/CJS/browser surface + error-message parity
npm run test:tiers       # customAlphabet refill tiers (native / pow-2 / rejection)
npm run test:properties # uniformity, timestamps, counters and pinned vectors in every build
npm run test:pack        # npm tarball manifest guard (exact shipped file list)

# Extra gates (also run in CI)
npm run test:types       # TypeScript declarations for import (ESM) and require (CommonJS)
npm run test:browser     # browser build under Node's Web Crypto and TextDecoder
npm run test:randomness  # statistical comparison vs nanoid
npm run test:all         # npm test + all three extra gates
```

### Test Coverage

| Test Suite | Tests | Description |
|------------|-------|-------------|
| **Core** | 88 | nopeid, customAlphabet, customRandom, random, alphabets |
| **Features** | 82 | prefixedId, sortableId, uuid, slugId, shortId, distributedId |
| **Utils** | 56 | isValid, collisionProbability, security tests |
| **Non-Secure** | 34 | Math.random() based version |
| **ID Types** | 46 | uuidv7, ulid, monotonicFactory, snowflake, objectId |
| **Encoding** | 39 | sqids, defineId, isValidUUID, isValidULID |
| **Secure Token** | 26 | secureToken, apiKey, defineToken |
| **Ordered ID** | 16 | orderedId, orderedId.many, parse, asciiBytes |
| **Properties** | 55 | uniform random positions, exact timestamps and counters, pinned vectors in every build |
| **Parity** | 26 | ESM/CJS/browser surface + byte-identical error messages |
| **Alphabet Tiers** | 27 | customAlphabet refill tiers, customRandom chunking |
| **Pack Manifest** | 2 | exact npm tarball file list (no stray files can ship) |
| **Total** | **497** | All tests passing |

### Security Tests

We have dedicated security tests that verify our hardening measures:

```
📦 isValid() Security
  ✅ rejects strings with null bytes
  ✅ rejects strings with unicode zero-width chars
  ✅ constant-time validation (timing attack prevention)

📦 Prototype Pollution Prevention
  ✅ alphabets object is frozen
  ✅ alphabets has null prototype
  ✅ alphabets cannot be modified
  ✅ alphabets does not inherit Object.prototype properties

📦 Modulo Bias Prevention (customAlphabet)
  ✅ uniform distribution for non-power-of-2 alphabet
  ✅ uniform distribution for 3-char alphabet

📦 Integer Overflow Prevention
  ✅ collisionProbability returns BigInt for large values
  ✅ BigInt is accurate for values exceeding MAX_SAFE_INTEGER
  ✅ totalPossible is clamped to MAX_SAFE_INTEGER

📦 Security: Entropy Quality
  ✅ random bytes have good entropy distribution
  ✅ generated IDs have good character distribution
  ✅ no predictable patterns in sequential IDs
  ✅ chi-square test for randomness
```

### Stress Tests

```
📦 Stress Tests
  ✅ rapid sequential generation (10000 IDs) - all unique
  ✅ pool exhaustion and refill cycle
  ✅ varying sizes in sequence
  ✅ alternating between different generators
```

### Randomness Comparison Test (vs nanoid)

We have a dedicated randomness comparison test against nanoid:

```bash
npm run test:randomness
```

| Test | nope-id | nanoid |
|------|---------|--------|
| Chi-Square Distribution | ✅ χ²=44.69 | ✅ χ²=48.96 |
| Uniqueness (100K IDs) | ✅ 0 duplicates | ✅ 0 duplicates |
| Bit Distribution | ✅ 50.03/49.97% | ✅ 49.95/50.05% |
| Sequential Correlation | ✅ 0.316 avg | ✅ 0.329 avg |
| Alphabet Coverage | ✅ 64/64 (100%) | ✅ 64/64 (100%) |
| Modulo Bias (3-char) | ✅ 1.05% deviation | ✅ 1.15% deviation |

---

## Performance

> **About these numbers.** These tables are refreshed automatically by a
> [GitHub Actions workflow](../.github/workflows/benchmark-on-pr.yml) on every PR
> against `main`, running on a shared `ubuntu-latest` runner. CI runners are
> typically slower than modern developer machines and production servers, so on
> real hardware nope-id often hits **higher** numbers than what you see here.
> Run `npm run benchmark` locally to see numbers on your own machine.

<!-- bench:meta:start -->
_Last refreshed: 2026-12-27, Node v26.x, ubuntu-latest (GitHub Actions)._
<!-- bench:meta:end -->

### nope-id vs nanoid Benchmark

**nope-id wins all 5 core benchmarks vs the latest nanoid** (exact version in the table below), and ships many extra ID formats and security hardening on top.

Run the benchmark yourself:

```bash
npm run benchmark
```

**Results (Node.js 20+, latest installed nanoid, auto-calibrated ~120 ms × best of 7 trials, with a global warmup for fairness; absolute numbers vary by machine):**

<!-- bench:comparison-table:start -->
| Test | nanoid 6.0.2 | nope-id | Winner |
|------|--------|---------|--------|
| Basic (21 chars) | ~26.8M ops/sec | **~58.4M ops/sec** | **nope-id ~2.2x** |
| Small (10 chars) | ~35.2M ops/sec | **~53.4M ops/sec** | **nope-id ~1.5x** |
| Large (64 chars) | ~11.7M ops/sec | **~37.5M ops/sec** | **nope-id ~3.2x** |
| Custom Alphabet | ~32.9M ops/sec | **~61.4M ops/sec** | **nope-id ~1.9x** |
| Batch (100 IDs) | ~242K ops/sec | **~651K ops/sec** | **nope-id ~2.7x** |
<!-- bench:comparison-table:end -->

**Result: nope-id wins 5/5 against nanoid** for URL-safe IDs, while providing many extra features and security hardening.

### Where the speed comes from (and where it doesn't)

nope-id is the fastest **JavaScript** library for a specific, very common job: a **cryptographically secure, URL-safe id over a full 64-character alphabet** (the nanoid niche). In that category it beats nanoid by a wide margin at every standard size (see the comparison table above for exact ratios), and it also produces UUIDv7 and ULID **far faster** than the dedicated packages (see the UUID and ULID tables below).

The speed comes from the engineering, not from cutting corners on randomness:

- **Cached pool string:** on refill, 49152 raw CSPRNG bytes are encoded **once** with a single native `Buffer.toString('base64url')` into a flat 65536-char string cached as `idPoolStr` (base64url's character set is exactly the URL-safe alphabet, and every char carries 6 uniform bits). Each `nopeid()` call then returns a single `idPoolStr.substring(start, end)`, a V8 SlicedString (O(1), zero-copy) for sizes ≥ 13 and a tiny inline copy below that, instead of paying a per-call encode cost. Same trick powers `customAlphabet`, `uuid()`, and friends.
- **Memory if you keep only a few IDs:** an ID of 13 or more characters is a slice of its 64 KB pool string, so one stored ID can keep that whole pool in memory. This does not matter when most IDs are kept. If you generate many and keep a few for a long time (session IDs in a `Map`), store a copy: `Buffer.from(id, 'latin1').toString('latin1')` in Node.js.
- **Native encode, no JS translate loop:** the refill does no per-byte JavaScript work and uses all 8 bits of every random byte (every 3 bytes become 4 characters). The browser build uses native `Uint8Array.toBase64` where available (current Chrome/Firefox/Safari) and keeps the 16-bit translate table as a fallback for older engines. Every browser pool decodes with a UTF-8 `TextDecoder`, identical for these ASCII characters and far faster than the `latin1` label (which is really windows-1252).
- **Pooled CSPRNG:** one `randomFillSync()` fill (`crypto.getRandomValues()` in the browser) covers thousands of IDs at the default size instead of one syscall per ID. `uuid()` goes further: it pre-formats 1820 v4 UUIDs (with version + RFC 4122 variant bits already patched per slot) into one 65520-char string (sized to stay under V8's large-string allocation cliff), so each call is just a `substring(start, start+36)`. `uuidv7()` does the same for its random part: a pool of 2048 pre-formatted 21-char tails with the hyphens and `[89ab]` variant already baked in, making each call the cached ms prefix plus one `substring`.
- **No bias, by construction:** `nopeid()`'s base64url chars are exact 6-bit groups of the CSPRNG stream (a bijection, nothing to reject), and non-power-of-2 custom alphabets keep full rejection sampling, so no path has modulo bias.
- **Shape-tiered `customAlphabet`:** the factory picks its refill strategy once per alphabet. An alphabet with exactly the hex, base64url or base64 character set, in any order (so `alphabets.filename` qualifies), is one native encode per refill; other power-of-2 lengths take a branch-free bulk translate; lengths where a byte cutoff keeps at least 95% of the random bytes (`numbers`, `alphanumeric`, the 36 characters of `slugId()`) reject each byte against that cutoff with a single table lookup; the rest use 16-bit double-digit rejection sampling, where each accepted uint16 below the largest multiple of len² yields **two** uniform characters. The hot path is always one `substring(start, end)`.
- **Cutoff rejection in `customRandom()`:** bytes below the largest multiple of the alphabet length map through a 256-entry table, so a 17-character alphabet keeps 99.6% of the random bytes (a power-of-2 mask would keep 53%), with almost no mispredicted branches. Power-of-2 alphabets take a branch-free translate.
- **Tables and caches instead of per-call scans:** `decodeTime()` and `decodeObjectIdTime()` decode through char-code tables (no case conversion, regex or `parseInt()` per call), the `defineId()`/`defineToken()` guards scan the body in place without slicing it, and `sqidsFactory()` caches its per-offset work alphabets, so a typical encode does no rotation or shuffle at all.
- **Time-prefix caching:** `sortableId()`, `ulid()`, `uuidv7()`, and `objectId()` re-encode their timestamp prefix only when the clock value actually changes, and take their random tails from pre-encoded pooled strings (`ulid()` repacks each 32-bit CSPRNG word into six bias-free 5-bit Crockford digits), so the per-call path is a short string concat. `objectId()` caches everything but its last counter byte and `monotonicFactory()` everything but its last character, so their common case is a two-piece concat.
- **Precomputed tables for everything else:** packed byte-to-hex 16-bit stores for `uuid()`/`uuidv7()`, Crockford char codes for `ulid()`/`monotonicFactory()`, plus reusable module-scope scratch buffers so the per-call path never allocates.

What nope-id does **not** try to beat:

- **Smaller-alphabet generators** like `uid` (16-char hex). A 21-char `uid` is ~84 bits; nope-id's 21 chars are ~126 bits, so at equal entropy nope-id is actually faster, but for short hex IDs `uid` is still a fine choice.

So nope-id's goal is to be the fastest **while preserving maximum randomness per character**, in one zero-dependency, dual-module package.

### UUID generation vs the `uuid` package and native `crypto.randomUUID()`

A benchmark is only meaningful against more than one tool (thanks to nanoid's author for the nudge in [#4](https://github.com/orhanayd/nope-id/issues/4)). Here's the honest picture for UUIDs:

<!-- bench:uuid-table:start -->
| Generator | ops/sec | |
|---|---|---|
| `crypto.randomUUID()` (Node native, v4) | ~7.0M | Node built-in (plain v4 only) |
| nope-id `uuid()` (v4) | **~32.6M** | 🥇 fastest pure-JS v4 |
| `@lukeed/uuid` `v4()` | ~6.9M | optimized pure-JS v4 |
| `uuid` package `v4()` | ~5.8M | |
| nope-id `uuidv7()` | ~12.4M | **~21x the `uuid` package's v7** |
| `uuid` package `v7()` | ~587K | |
<!-- bench:uuid-table:end -->

**Honest take:** nope-id's `uuid()` pre-formats 1820 v4 UUIDs per CSPRNG refill, so each call is just a `substring()`. Native `crypto.randomUUID()` batches its randomness too, but joins every UUID from small hex pieces on each call, so `uuid()` is several times faster whenever the UUID is actually used. (The benchmark keeps every generated ID. A loop that throws the results away lets V8 skip building the string, which makes native look much faster than it is.) If a plain v4 UUID is *all* you need and you do not want a dependency, the stdlib does the job: millions of UUIDs per second are plenty for most apps. But if you are already using nope-id for anything else (UUIDv7, ULID, Snowflake, ObjectId, Sqids, typed IDs, nanoid-style short IDs, or just faster URL-safe IDs than nanoid), there is no reason to reach for native; `uuid()` is faster, dual-module, and zero-dependency.

### ULID (sortable) vs the `ulid` package

ULIDs are an attractive alternative to UUIDs: **lexicographically sortable**, a compact **26 characters** (vs UUID's 36), Crockford base32 (URL-safe, case-insensitive), 128-bit and UUID-compatible, with a monotonic option that handles the same millisecond correctly. Unlike random UUID v4, their time prefix keeps database indexes from fragmenting.

nope-id ships a spec-compliant `ulid()` plus an isolated `monotonicFactory()`. Same 26-char format as the `ulid` package, both crypto-backed:

<!-- bench:ulid-table:start -->
| Generator | ops/sec |
|---|---|
| nope-id `ulid()` | **~12.3M** |
| `ulid` package | ~42K |
| nope-id `monotonicFactory()` | **~14.5M** |
| `ulid` package (monotonic) | ~2.2M |
<!-- bench:ulid-table:end -->

nope-id is far faster for plain `ulid()` because its random part comes from a pooled, pre-encoded string (one CSPRNG fill covers 3072 IDs), whereas the `ulid` package fetches randomness per character. Decode the timestamp from either with `decodeTime()`. (The `ulid` package is also zero-dependency.)

### Sortable head-to-head: `sparkid` vs nope-id `sortableId()`

Both are CSPRNG-backed, time-sortable + monotonic generators with similar internal architecture (pre-translated random-byte pool, lookup tables, cached prefix string). Defaults differ though: sparkid is 21-char Base58, nope-id's `sortableId()` is 22-char Crockford Base32 (22 is the safe minimum to keep the strong monotonic guarantee). So this is a natural-defaults comparison rather than a strict format-identical one.

<!-- bench:sortable-table:start -->
| Generator | ops/sec |
|---|---|
| nope-id `sortableId()` (22-char Crockford) | **~13.5M** |
| `sparkid` (21-char Base58) | ~9.9M |
<!-- bench:sortable-table:end -->

### Speed vs entropy: where each library lands

Two things matter for an id generator: **speed** and **entropy**, the amount of real randomness each id carries (its security against being guessed). These are all good libraries; the table shows the trade-off each one makes, measured at 21 characters where the length is configurable:

<!-- bench:speed-vs-entropy-table:start -->
| Generator | ops/sec | entropy / id | randomness source |
|---|---|---|---|
| **nope-id `nopeid()`** | **~58.4M** | **~126 bits (64-char URL-safe)** | **CSPRNG** |
| `uid/secure` | ~6.5M | ~84 bits (16-char hex) | CSPRNG |
| nanoid | ~26.8M | ~126 bits (64-char URL-safe) | CSPRNG |
| `sparkid` | ~9.9M | ~76 bits random (Base58, time-sortable) | CSPRNG |
| `rndm` | ~2.8M | ~125 bits, but predictable | `Math.random` (not secure) |
| `secure-random-string` | ~501K | ~126 bits (base64, not URL-safe) | CSPRNG |
| cuid2 `createId()` | ~6.2K | 24-char, hash-derived | CSPRNG + SHA-3 |
<!-- bench:speed-vs-entropy-table:end -->

Read as two axes, **speed** and **security**, every other library gives something up on one of them:

- **`uid/secure`** is fast, but pays with a smaller alphabet: ~84 bits per 21-char id against nope-id's ~126. For equal security you would have to make `uid` longer, at which point nope-id is already ahead per bit.
- **`rndm`** is fast too, but it is built on `Math.random`, so its bits are predictable; its own README calls it "not cryptographically secure."
- **`secure-random-string`** matches nope-id's entropy but is roughly 100x slower and emits base64 (not URL-safe).
- **cuid2** spends speed on purpose for a hardened, sharding-safe, hash-based model.
- **`sparkid`** is CSPRNG-backed, time-sortable + monotonic, and very fast in its niche; it spends 8 of its 21 chars on a Base58 timestamp prefix, leaving ~76 bits of unguessable randomness per id (close to ULID territory). If you want **maximum randomness per id**, nope-id's `nopeid()` keeps the full 126 bits at the same length. If you specifically want **sortable + monotonic** IDs, sparkid is a solid choice; nope-id's [`orderedId()`](#orderedid) has the same 21-char Base58 shape with one more random char per ID, and `ulid()`/`monotonicFactory()` produce ULID-compatible 26-char Crockford output.
- **nanoid** matches nope-id's entropy exactly (same 64-char alphabet); nope-id is simply <!-- bench:basic-21-ratio:start -->~2.2x<!-- bench:basic-21-ratio:end --> faster at the default 21-char size.

nope-id is the one row that has **all three at once**: maximum entropy per character (126 bits), a real CSPRNG, and top-tier speed. That is the whole design goal, fast without ever spending randomness to get there. (If a plain v4 UUID with its 122 bits is all you need and you do not want a dependency, the stdlib's `crypto.randomUUID()` does the job.)

### Extra Features Performance

These features are exclusive to nope-id (nanoid doesn't have them):

<!-- bench:extras-table:start -->
| Feature | Performance |
|---------|-------------|
| `sortableId()` | ~13.5M ops/sec |
| `prefixedId()` | ~44.5M ops/sec |
| `uuid()` | ~31.9M ops/sec |
| `slugId()` | ~20.7M ops/sec |
| `shortId()` | ~26M ops/sec |
| `isValid()` | ~18M ops/sec |
| `uuidv7()` | ~12.4M ops/sec |
| `ulid()` | ~12.2M ops/sec |
| `monotonicFactory()` | ~14.6M ops/sec |
| `snowflake` (factory) | ~4.1M ops/sec |
| `objectId()` | ~14.6M ops/sec |
| `sqids.encode()` | ~11.7M ops/sec |
<!-- bench:extras-table:end -->

---

## Disclaimer

While nope-id uses cryptographically secure random number generators (`crypto.randomFillSync` in Node.js, `crypto.getRandomValues` in browsers) and implements security best practices, **no software can guarantee 100% randomness or absolute security**. The quality of randomness ultimately depends on the underlying operating system's entropy source.

For extremely high-security applications (e.g., cryptographic keys, long-term secrets), consider using dedicated cryptographic libraries that have undergone formal security audits.

nope-id is provided "as is" without warranty of any kind. Always evaluate whether it meets your specific security requirements.

---

## License

MIT
