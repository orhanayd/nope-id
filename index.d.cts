/**
 * nope-id - Secure, fast, and collision-resistant unique ID generator
 *
 * CommonJS declarations for require('nope-id'). index.cjs sets module.exports
 * to nopeid itself with every named export attached, so the module is typed as a
 * callable `export =` (function + namespace). Mirrors index.d.ts: keep the two in
 * sync (tests/types.test.cts fails on any surface or signature drift).
 */

/**
 * Generate a secure unique ID
 * @param size - ID length (default: 21)
 * @returns Generated ID string (empty string if size <= 0)
 */
declare function nopeid(size?: number): string

declare namespace nopeid {
  /**
   * URL-safe alphabet for ID generation (64 characters)
   */
  export const urlAlphabet: string

  /**
   * Pre-built alphabets for different use cases
   */
  export const alphabets: {
    /** 0-9, A-Z, a-z (62 characters) */
    readonly alphanumeric: string
    /** a-z (26 characters) */
    readonly lowercase: string
    /** A-Z (26 characters) */
    readonly uppercase: string
    /** 0-9 (10 characters) */
    readonly numbers: string
    /** 0-9, a-f (16 characters) */
    readonly hexLower: string
    /** 0-9, A-F (16 characters) */
    readonly hexUpper: string
    /** Similar looking characters removed (48 characters) */
    readonly nolookalikes: string
    /** Even safer version with more removals (36 characters) */
    readonly nolookalikesSafe: string
    /** 0-1 (2 characters) */
    readonly binary: string
    /** 0-7 (8 characters) */
    readonly octal: string
    /** RFC 4648 Base32 (32 characters) */
    readonly base32: string
    /** Lowercase Base32 (32 characters) */
    readonly base32Lower: string
    /** Bitcoin Base58 (58 characters) */
    readonly base58: string
    /** Filename safe characters (64 characters) */
    readonly filename: string
  }

  /**
   * Generate cryptographically secure random bytes
   * @param bytes - Number of bytes to generate
   * @returns A fresh Uint8Array (a Buffer in Node.js). Use the array itself, not its `.buffer`:
   *   like most small Node.js Buffers it can be a view into a larger shared ArrayBuffer
   */
  export function random(bytes: number): Uint8Array

  /**
   * Create a custom ID generator with specific alphabet
   * @param alphabet - Custom alphabet: 1-256 unique Latin-1 characters (U+0000-U+00FF).
   *   The non-secure build (`nope-id/non-secure`) also accepts characters beyond Latin-1, except surrogate pairs (such as emoji).
   * @param defaultSize - Default ID size (default: 21)
   * @returns Function that generates IDs
   * @throws Error if alphabet is not a string, is empty, is longer than 256 characters,
   *   contains duplicate characters, or contains characters beyond Latin-1
   */
  export function customAlphabet(
    alphabet: string,
    defaultSize?: number
  ): (size?: number) => string

  /**
   * Create a custom ID generator with custom random function
   * @param alphabet - Custom alphabet (same rules as {@link customAlphabet})
   * @param defaultSize - Default ID size
   * @param getRandom - Custom random function: receives a byte count (at most 65536)
   *   and must return at least that many bytes
   * @returns Function that generates IDs. It throws if getRandom returns fewer bytes
   *   than requested, or a whole batch with no byte usable for the alphabet.
   *   Seeded output is reproducible within one version only: the byte-to-character
   *   mapping may change between releases.
   * @throws Error if the alphabet is invalid (see {@link customAlphabet})
   */
  export function customRandom(
    alphabet: string,
    defaultSize: number,
    getRandom: (bytes: number) => Uint8Array
  ): (size?: number) => string

  /**
   * Generate an ID with a prefix
   * @param prefix - Prefix string (e.g., 'user', 'order')
   * @param size - Random part length (default: 21)
   * @param separator - Separator between prefix and ID (default: '_')
   * @returns Prefixed ID string (e.g., 'user_abc123xyz')
   * @throws Error if prefix is not a string
   */
  export function prefixedId(
    prefix: string,
    size?: number,
    separator?: string
  ): string

  /**
   * Generate a ULID-like sortable ID with monotonic guarantee
   * Uses Crockford's Base32 for lexicographic sorting
   * Format: 10 chars timestamp + 12 chars random = 22 chars default
   * Same-millisecond IDs are guaranteed to be monotonically increasing
   * Sizes > 22 are padded with extra Crockford Base32 random chars; sizes < 22 are
   * truncated to the timestamp prefix, which weakens the same-millisecond monotonic /
   * uniqueness guarantee, so use size >= 22 when you rely on monotonicity.
   * @deprecated Prefer {@link orderedId}: fixed 21-char Base58, strictly monotonic,
   *             with explicit counter overflow handling. sortableId() is kept for
   *             backward compatibility.
   * @param size - Total ID length (default: 22), coerced to an integer like {@link nopeid}
   * @returns Sortable ID string (chronologically sortable; empty string if size <= 0)
   */
  export function sortableId(size?: number): string

  /**
   * Generate multiple IDs at once
   * @param count - Number of IDs to generate (max 1,000,000)
   * @param size - ID length (default: 21)
   * @returns Array of ID strings (empty array if count <= 0)
   * @throws Error if count exceeds the 1,000,000 maximum
   */
  export function generateMany(count: number, size?: number): string[]

  /**
   * Validate if a string is a valid ID for given alphabet
   * @param id - String to validate
   * @param alphabet - Alphabet to check against (default: urlAlphabet)
   * @returns true if valid, false otherwise
   */
  export function isValid(id: string, alphabet?: string): boolean

  /**
   * Collision probability information
   */
  export interface CollisionInfo {
    /** Total possible unique IDs, clamped to Number.MAX_SAFE_INTEGER (use totalPossibleBigInt for the exact value) */
    totalPossible: number
    /** Exact total possible unique IDs as a BigInt (alphabetSize ** idLength) */
    totalPossibleBigInt: bigint
    /** Probability of collision when generating 1 billion IDs */
    probabilityForBillion: number
    /** Number of IDs that can be safely generated (50% collision probability) */
    safeCount: number
    /** Years to generate 1 ID/ms before 1% collision probability */
    yearsFor1Percent: number
  }

  /**
   * Calculate collision probability for given ID parameters
   * @param idLength - Length of the ID
   * @param alphabetSize - Size of the alphabet (default: 64)
   * @returns Collision probability information
   * @throws Error if idLength or alphabetSize <= 0
   */
  export function collisionProbability(
    idLength: number,
    alphabetSize?: number
  ): CollisionInfo

  /**
   * nopeid() wrapped in a promise, for APIs that expect one (the id itself is made synchronously)
   * @param size - ID length (default: 21)
   * @returns Promise resolving to ID string
   */
  export function nopeidAsync(size?: number): Promise<string>

  /**
   * Generate a UUID v4 compatible string
   * @returns UUID v4 formatted string (e.g., 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx')
   */
  export function uuid(): string

  /**
   * Generate a slug-friendly ID (lowercase + numbers only)
   * @param size - ID length (default: 12)
   * @returns Slug-safe ID string
   */
  export function slugId(size?: number): string

  /**
   * Generate a short ID with no similar-looking characters
   * Good for user-facing codes like verification codes
   * @param size - ID length (default: 8)
   * @returns Short ID string
   */
  export function shortId(size?: number): string

  /**
   * Decode timestamp from a sortable ID
   * @param sortableIdStr - Sortable ID string (at least 10 characters)
   * @returns Date object representing the timestamp
   * @throws Error if ID is invalid or too short
   */
  export function decodeTime(sortableIdStr: string): Date

  /**
   * Get a unique fingerprint for the current process/device
   * Generated once per process and cached
   * @returns 4-character fingerprint string
   */
  export function getFingerprint(): string

  /**
   * Generate an ID with a process-fingerprint prefix. Useful for tracing the
   * origin of an ID in multi-process / multi-node systems. Collision resistance
   * comes from the random tail, so `size` must leave room for it.
   * Format: `fingerprint_randomPart`
   * @param size - Total ID length (default: 25; minimum: 16; maximum: 65536)
   * @returns ID string of the form `<fingerprint>_<random>`
   * @throws Error if size is not an integer in [16, 65536]
   */
  export function distributedId(size?: number): string

  /**
   * Generate a UUID v7 (RFC 9562) - time-ordered, index-friendly.
   * 48-bit Unix ms timestamp + version + variant + 74 random bits.
   * @returns UUID v7 string (e.g. '0192f3a1-...-7...-...')
   */
  export function uuidv7(): string

  /**
   * Generate a spec-compliant 26-char ULID (Crockford Base32).
   * 10 chars timestamp + 16 chars randomness. Non-monotonic per call;
   * use monotonicFactory() for guaranteed same-millisecond ordering.
   * @param seedTime - Optional timestamp in ms (default: Date.now());
   *   must be an integer in [0, 281474976710655] (the 48-bit ULID spec max)
   * @returns 26-character ULID string (decode the time with decodeTime())
   * @throws Error if seedTime is not an integer within the 48-bit range
   */
  export function ulid(seedTime?: number): string

  /**
   * Create a monotonic ULID generator with isolated state.
   * Same/backwards-millisecond calls increment the random part so output is
   * strictly increasing. Does not touch the global sortableId() state.
   * The generator throws if a fresh seedTime is not an integer in
   * [0, 281474976710655] (the 48-bit ULID spec max).
   * @returns A function that generates monotonic 26-char ULIDs
   */
  export function monotonicFactory(): (seedTime?: number) => string

  /** Options for {@link snowflakeFactory} */
  export interface SnowflakeOptions {
    /** 10-bit node/machine id (0-1023, default 0) */
    nodeId?: number
    /** Custom epoch in ms: a non-negative safe integer (default: Twitter epoch 1288834974657) */
    epoch?: number | bigint
  }

  /** Decoded Snowflake components */
  export interface SnowflakeParts {
    timestamp: Date
    nodeId: number
    sequence: number
  }

  /**
   * Create a Snowflake ID generator (distributed 64-bit id, returned as a string).
   * Layout: 41-bit timestamp | 10-bit nodeId | 12-bit sequence.
   * Each factory owns its own sequence/timestamp state (coordination-free per node).
   * If the clock is set back it keeps counting from its last timestamp, so ids stay
   * unique and increasing and the call never blocks.
   * @returns A function that returns the next snowflake id as a string; it throws
   *   'Snowflake clock is before the epoch' rather than emit a negative id
   * @throws Error if nodeId is not an integer in [0, 1023], or epoch is not a
   *   non-negative safe integer
   */
  export function snowflakeFactory(options?: SnowflakeOptions): () => string

  /**
   * Default single-node Snowflake generator (node id derived from the process fingerprint).
   * @returns Snowflake id as a string
   */
  export function snowflake(): string

  /**
   * Decode a snowflake id into its components.
   * @param id - Snowflake id: digit string (recommended: 64-bit ids exceed
   *   Number.MAX_SAFE_INTEGER), bigint, or safe non-negative integer, within 64 bits
   * @param epoch - Epoch used at generation (default: Twitter epoch)
   * @throws Error ('Invalid Snowflake ID' / 'Invalid snowflake epoch') on malformed input
   */
  export function decodeSnowflake(id: string | number | bigint, epoch?: number | bigint): SnowflakeParts

  /**
   * Generate a MongoDB ObjectId-compatible 24-char hex id.
   * 4-byte timestamp + 5-byte per-process value + 3-byte incrementing counter.
   * @returns 24-character lowercase hex string
   */
  export function objectId(): string

  /**
   * Extract the creation Date from an ObjectId (first 4 bytes = seconds since epoch).
   * @param id - 24-character lowercase or uppercase hex string
   * @throws Error if id is not a 24-character hex string
   */
  export function decodeObjectIdTime(id: string): Date

  /** Options for {@link sqidsFactory} */
  export interface SqidsOptions {
    /** Custom alphabet (string of >= 3 unique characters) */
    alphabet?: string
    /** Minimum output length: integer 0-255 (default 0) */
    minLength?: number
    /** Words to avoid in generated ids (default: none); words under 3 characters are ignored, like in the reference */
    blocklist?: string[]
  }

  /** Sqids encoder/decoder pair */
  export interface Sqids {
    /** Encode integers from 0 to Number.MAX_SAFE_INTEGER into a short reversible string; throws on anything else */
    encode(numbers: number[]): string
    /** Decode a string back into the original array of integers */
    decode(id: string): number[]
  }

  /**
   * Create a Sqids encoder/decoder for reversible integer <-> short-string mapping.
   * Obfuscation only - NOT encryption.
   * @throws Error if alphabet is not a string of >= 3 unique characters, or minLength
   *   is not an integer in [0, 255]
   */
  export function sqidsFactory(options?: SqidsOptions): Sqids

  /** Options for {@link defineId} */
  export interface DefineIdOptions {
    /** Random part length (default 21, max 65536) */
    size?: number
    /** Separator between prefix and random part (default '_') */
    separator?: string
    /** Alphabet for the random part (default urlAlphabet) */
    alphabet?: string
  }

  /** A typed prefixed-id helper returned by {@link defineId} (assumes the default '_' separator for its type) */
  export interface TypedId<P extends string> {
    /** Generate a new prefixed id of the form `${P}_${string}` */
    generate(): `${P}_${string}`
    /** Type guard: narrows value to `${P}_${string}` when true */
    is(value: unknown): value is `${P}_${string}`
    /** Parse into { prefix, id } or null if it does not match */
    parse(value: string): { prefix: P; id: string } | null
  }

  /**
   * Define a typed prefixed-id helper (Stripe-style), e.g. `defineId('user')`.
   * The template-literal return type gives compile-time safety on generated ids.
   * @param prefix - The id prefix (e.g. 'user', 'order')
   * @throws Error if prefix is not a string, size is not an integer in [1, 65536],
   *   or alphabet is invalid (see {@link customAlphabet})
   */
  export function defineId<P extends string>(prefix: P, options?: DefineIdOptions): TypedId<P>

  /**
   * Validate a UUID string (any version 1-8 by default).
   * @param id - String to validate
   * @param version - Optional specific version (1-8) to require
   */
  export function isValidUUID(id: string, version?: number): boolean

  /**
   * Validate a 26-character Crockford Base32 ULID.
   * @param id - String to validate
   */
  export function isValidULID(id: string): boolean

  /**
   * Generate a bearer token for security-sensitive use cases (URL-safe, 64-char
   * alphabet, bias-free CSPRNG). Unlike {@link nopeid}, secureToken() does not
   * cache or pre-generate future tokens; each call allocates its own local buffer,
   * fills it from CSPRNG, maps to the alphabet, and zeros the raw bytes before
   * returning. The returned JavaScript string itself cannot be zeroized; store
   * HASHED tokens (e.g. SHA-256) in your database, never the raw token.
   * @param size - Token length in characters (default 48, min 32, max 65536)
   * @throws Error if size is not an integer in [32, 65536]
   */
  export function secureToken(size?: number): string

  /**
   * Generate a prefixed API key, e.g. 'nope_live_<token>'.
   * Body is generated via {@link secureToken}. Store HASHED API keys.
   * @param prefix - Brand/scope prefix (default 'nope_live'). Must be non-empty
   *                 and contain no whitespace; everything else is up to you.
   * @param size - Body length in characters (default 40, min 32, max 65536)
   */
  export function apiKey(prefix?: string, size?: number): string

  /** Options for {@link defineToken} */
  export interface DefineTokenOptions {
    /** Body length (default 40, min 32, max 65536) */
    size?: number
    /** Separator between prefix and body (default '_') */
    separator?: string
  }

  /** A typed prefixed-token helper returned by {@link defineToken} (assumes '_' separator for its template-literal type) */
  export interface TypedToken<P extends string> {
    /** Generate a new prefixed token of the form `${P}_${string}` */
    generate(): `${P}_${string}`
    /** Type guard: narrows value to `${P}_${string}` when true */
    is(value: unknown): value is `${P}_${string}`
    /** Parse into { prefix, token } or null if it does not match */
    parse(value: string): { prefix: P; token: string } | null
  }

  /**
   * Define a typed prefixed-token helper (Stripe-style), e.g. defineToken('sk_live').
   * The body is produced by {@link secureToken} (unpooled, ephemeral); the alphabet
   * is fixed to the URL-safe 64-char set for stability of security primitives.
   */
  export function defineToken<P extends string>(prefix: P, options?: DefineTokenOptions): TypedToken<P>

  /** Components extracted from an orderedId() by {@link OrderedId.parse} */
  export interface OrderedIdParts {
    /** Creation time (millisecond precision) */
    timestamp: Date
    /** Same-millisecond sequence counter (0..58^5-1) */
    counter: number
    /** The 8-char random tail */
    random: string
  }

  /** orderedId(): fixed 21-char Base58, sortable, strictly monotonic */
  export interface OrderedId {
    /** Generate a 21-char Base58 ID. Strictly monotonic; safe across clock rewinds. */
    (): string
    /**
     * 21-byte ASCII representation of a fresh orderedId(): Base58 char codes in
     * latin1, one byte per character. NOT a packed binary form (Base58 does not
     * pack cleanly into bytes).
     */
    asciiBytes(): Uint8Array
    /** Parse a 21-char orderedId into its components. Throws on invalid input. */
    parse(id: string): OrderedIdParts
    /**
     * Generate `count` strictly-monotonic, sortable IDs as an array. Reads the
     * wall clock once per batch (and again every 4096 IDs), amortizing Date.now()
     * across the batch with no background timer and no change to the per-call
     * orderedId() path. Ordering is always exact; an embedded timestamp may lag
     * real time by up to the time it takes to emit ~4096 IDs. `count <= 0` returns
     * `[]`; `count > 1_000_000` throws.
     */
    many(count: number): string[]
  }

  /**
   * Sortable, strictly-monotonic 21-char Base58 ID. Layout: 8 ts + 5 counter + 8 random.
   * Lexicographic sort matches creation order. Clock rewinds are clamped; counter
   * overflow bumps the synthetic clock forward by 1 ms with no busy-wait.
   *
   * Not a bearer secret: the timestamp prefix reveals creation time. For secrets
   * use {@link secureToken} or {@link apiKey}.
   */
  export const orderedId: OrderedId

  export { nopeid as default, nopeid }
}

export = nopeid
