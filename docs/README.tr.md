# nope-id

> 🌐 **Başka dilde oku:** [English](README.md) · [Türkçe](README.tr.md) · [Русский](README.ru.md)

JavaScript için minik, güvenli, URL-dostu benzersiz string ID üreteci.

**Daha hızlı, daha güvenli ve ekstra özelliklerle gelen bir nanoid alternatifi!**

<!-- bench:headline:start -->
- **Daha Hızlı** - nanoid'den 1.5x ila 3.2x daha hızlı (CSPRNG, tam URL-safe alfabe); 5 temel benchmark'ın hepsini kazanıyor ([benchmark'lara bak](#performans))
<!-- bench:headline:end -->
- **Güvenlik Sertleştirilmiş** - Azaltılmış zamanlama sızıntı doğrulayıcıları, modulo bias eliminasyonu, prototype pollution koruması ([güvenlik](#güvenlik))
- **İyi Test Edilmiş** - Güvenlik ve entropi testleri dahil 497 test ([test etme](#test-etme))
- **Kriptografik Olarak Güvenli** - Platformun CSPRNG'sini kullanır (Node.js'te `crypto.randomFillSync()`, tarayıcıda `crypto.getRandomValues()`)
- **Sıfır Bağımlılık** - Dış bağımlılık yok
- **URL-safe** - `A-Za-z0-9_-` karakterlerini kullanır
- **Dual Module** - Hem ESM (`import`) hem CommonJS (`require`) ile çalışır
- **TypeScript** - Hem `import` hem `require` için tam tür tanımları
- **Çakışmaya Dayanıklı** - Kesin monotonik sortable ID'ler, kaynak-etiketli dağıtık ID'ler
- **Birçok ID Formatı** - UUID v4 & **v7**, **ULID** (spec uyumlu + monotonik factory), **Snowflake**, **MongoDB ObjectId**
- **Ekstra Özellikler** - Prefix'li ID'ler, sortable ID'ler, **Sqids** (geri çevrilebilir kodlama), **typed ID'ler**, format doğrulayıcılar ve daha fazlası!

## Kurulum

```bash
npm install nope-id
```

## Hızlı Başlangıç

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

## API Referansı

### Çekirdek Fonksiyonlar

#### `nopeid(size = 21)`

Güvenli, URL-safe benzersiz bir ID üretir.

```javascript
// ES Modules
import { nopeid } from 'nope-id'

nopeid()    // "V1StGXR8_Z5jdHi6B-myT" (21 karakter)
nopeid(10)  // "IRFa-VaY2b" (10 karakter)
nopeid(32)  // "V1StGXR8_Z5jdHi6B-myTV1StGXR8_Z5" (32 karakter)
nopeid(0)   // "" (sıfır/negatif için boş string)

// CommonJS
const { nopeid } = require('nope-id')
const id = nopeid() // "V1StGXR8_Z5jdHi6B-myT"
```

#### `customAlphabet(alphabet, defaultSize = 21)`

Kendi alfabenizle özel bir ID üreteci oluşturur.

```javascript
// ES Modules
import { customAlphabet } from 'nope-id'

// Hex ID'ler
const hexId = customAlphabet('0123456789abcdef', 16)
hexId()   // "4f90d13a42f17f80"
hexId(8)  // "a3b2c1d4"

// Sadece rakamlar
const numericId = customAlphabet('0123456789', 8)
numericId() // "48293751"

// Özel karakterler
const customId = customAlphabet('ABCDEFGHIJKLMNOPQRSTUVWXYZ', 6)
customId() // "BKWXYZ"

// Binary ID'ler
const binaryId = customAlphabet('01', 16)
binaryId() // "1010110011001010"

// CommonJS
const { customAlphabet } = require('nope-id')
const hexGen = customAlphabet('0123456789abcdef', 16)
const id = hexGen() // "4f90d13a42f17f80"
```

> **Alfabe kuralları:** Latin-1 (U+0000 ile U+00FF arası) karakterlerden oluşan, 1 ile 256 arası tekrarsız karakter; aksi halde hata fırlatır. Karakter kümesi tam olarak hex, base64url veya base64 olan bir alfabe (sırası fark etmez) tamamen native hızlı yolu kullanır. `nope-id/non-secure` ise Kiril gibi Latin-1 dışı karakterleri de kabul eder, ama emoji gibi surrogate çiftlerinde hata fırlatır.

#### `customRandom(alphabet, defaultSize, getRandom)`

Kendi random fonksiyonunuzla özel ID üreteci oluşturur.

```javascript
// ES Modules
import { customRandom } from 'nope-id'

// Özel random kaynağı kullan
const customGen = customRandom(
  'abcdef',
  10,
  (size) => new Uint8Array(size).fill(1)  // Test için deterministik
)
customGen() // Deterministik çıktı

// CommonJS
const { customRandom } = require('nope-id')
```

> `getRandom(bytes)` her çağrıda en fazla 65536 bayt ister (`crypto.getRandomValues`'u sarmalamak güvenlidir) ve en az o kadar bayt döndürmelidir. Alfabe için hiç kullanılabilir bayt üretmeyen bir üreteç sonsuz döngüye girmek yerine hata fırlatır. Seed'li bir üreteçle çıktı yalnızca aynı sürüm içinde tekrarlanabilir: baytların karakterlere eşlenmesi sürümler arasında değişebilir.

#### `random(bytes)`

Kriptografik olarak güvenli rastgele byte'lar üretir.

```javascript
// ES Modules
import { random } from 'nope-id'

const bytes = random(16)  // Uint8Array(16) random byte ile
const bytes2 = random(32) // Uint8Array(32) random byte ile

// CommonJS
const { random } = require('nope-id')
const bytes = random(16)
```

---

### ID Üretim Fonksiyonları

#### `prefixedId(prefix, size = 21, separator = '_')`

Prefix'li bir ID üretir, veritabanı kayıtları için idealdir!

```javascript
// ES Modules
import { prefixedId } from 'nope-id'

prefixedId('user')           // "user_V1StGXR8_Z5jdHi6B-myT"
prefixedId('order', 10)      // "order_IRFa-VaY2b"
prefixedId('prod', 8, '-')   // "prod-Z5jdHi6B"
prefixedId('cust', 12, ':')  // "cust:a1b2c3d4e5f6"

// Gerçek dünya örnekleri
const userId = prefixedId('usr')       // "usr_V1StGXR8_Z5jdHi6B-myT"
const orderId = prefixedId('ord')      // "ord_IRFa-VaY2bKwxyz..."
const productId = prefixedId('prod')   // "prod_Z5jdHi6B-myT..."
const transactionId = prefixedId('txn') // "txn_8_Z5jdHi6B..."

// CommonJS
const { prefixedId } = require('nope-id')
const id = prefixedId('user') // "user_V1StGXR8_Z5jdHi6B-myT"
```

#### `sortableId(size = 22)`

> **Legacy API.** Yeni sıralanabilir ID'ler için [`orderedId()`](#orderedid)'yi tercih edin.

Monotonik garantili ULID-benzeri sortable ID üretir. Lexicographic sıralama için Crockford Base32 kullanır.

**Özellikler:**
- 10 karakter timestamp + 12 karakter random = 22 karakter varsayılan
- Kronolojik olarak sıralanabilir (lexicographic sıra)
- Aynı milisaniyedeki ID'ler kesin olarak monotonik artar
- `decodeTime()` ile timestamp çözülebilir
- 22'den büyük boyutlar ekstra Crockford Base32 random karakterlerle uzatılır; 22'den küçük boyutlar timestamp prefix'ine kadar kısaltılır (monotonik garantiyi korumak için size ≥ 22 kullanın)

```javascript
// ES Modules
import { sortableId, decodeTime } from 'nope-id'

const id1 = sortableId() // "01HGW2BBK0QZRMTX12345A"
// biraz bekle...
const id2 = sortableId() // "01HGW2BBK1ABCDEFGHJKMN"

// Kronolojik olarak sıralanabilir
console.log(id1 < id2) // true

// Aynı milisaniye - monotonik artar
const ids = []
for (let i = 0; i < 5; i++) {
  ids.push(sortableId())
}
// Hepsi benzersiz ve kesin olarak artıyor
// ids[0] < ids[1] < ids[2] < ids[3] < ids[4]

// Özel boyut
sortableId(30) // 30 karakter sortable ID

// Timestamp'i çöz
const id = sortableId()
const date = decodeTime(id)
console.log(date) // ID üretildiğinde oluşan Date objesi

// CommonJS
const { sortableId, decodeTime } = require('nope-id')
const id = sortableId()
const timestamp = decodeTime(id)
```

#### `decodeTime(sortableIdStr)`

Bir sortable ID'den timestamp'i çıkarır.

```javascript
// ES Modules
import { sortableId, decodeTime } from 'nope-id'

const id = sortableId()
const date = decodeTime(id)

console.log(date)            // 2024-01-15T10:30:00.000Z
console.log(date.getTime())  // 1705314600000

// Hata yönetimi
try {
  decodeTime('invalid')  // hata fırlatır
} catch (e) {
  console.log('Geçersiz sortable ID')
}

// CommonJS
const { sortableId, decodeTime } = require('nope-id')
```

#### `generateMany(count, size = 21)`

Tek seferde birden çok benzersiz ID üretir.

```javascript
// ES Modules
import { generateMany } from 'nope-id'

const ids = generateMany(5)
// ["V1StGXR8_Z5jdHi6B-myT", "IRFa-VaY2bKwxyz...", ...]

const shortIds = generateMany(100, 8)
// 8 karakterlik 100 kısa ID

generateMany(0)   // [] (boş array)
generateMany(-5)  // [] (boş array)

// Toplu insert örneği
const userIds = generateMany(1000, 21)
await db.users.insertMany(
  userIds.map(id => ({ id, createdAt: new Date() }))
)

// CommonJS
const { generateMany } = require('nope-id')
const ids = generateMany(100)
```

#### `uuid()`

UUID v4 uyumlu bir string üretir.

```javascript
// ES Modules
import { uuid } from 'nope-id'

uuid() // "110ec58a-a0f2-4ac4-8393-c866d813b8d1"
uuid() // "f47ac10b-58cc-4372-a567-0e02b2c3d479"

// UUID bekleyen veritabanlarında kullanım
const user = {
  id: uuid(),
  name: 'John'
}

// CommonJS
const { uuid } = require('nope-id')
const id = uuid()
```

#### `slugId(size = 12)`

Slug-dostu ID üretir (sadece küçük harf + rakam). URL'ler için mükemmel!

```javascript
// ES Modules
import { slugId } from 'nope-id'

slugId()   // "a8b3c9d2e1f4"
slugId(8)  // "x7y2z9w4"
slugId(16) // "a1b2c3d4e5f6g7h8"

// URL-dostu kullanım
const articleSlug = `my-article-${slugId()}`
// "my-article-a8b3c9d2e1f4"

// CommonJS
const { slugId } = require('nope-id')
const slug = slugId()
```

#### `shortId(size = 8)`

Karışık görünümlü karakterler içermeyen (0/O, 1/l/I yok) kısa ID üretir. Kullanıcıya yönelik kodlar için mükemmel!

```javascript
// ES Modules
import { shortId } from 'nope-id'

shortId()   // "aBc7XyW9"
shortId(6)  // "Kp3Wn8"
shortId(10) // "aBc7XyW9Kp"

// Şunlar için ideal:
// - Doğrulama kodları
// - Kısa URL'ler
// - Kullanıcının okuyabileceği referanslar
// - Bilet numaraları

const verificationCode = shortId(6) // "Kp3Wn8"
const ticketNumber = shortId(8)     // "aBc7XyW9"

// CommonJS
const { shortId } = require('nope-id')
const code = shortId(6)
```

#### `nopeidAsync(size = 21)`

Promise bekleyen API'ler için promise'e sarılmış `nopeid()`. ID'nin kendisi senkron üretilir.

```javascript
// ES Modules
import { nopeidAsync } from 'nope-id'

const id = await nopeidAsync()     // "V1StGXR8_Z5jdHi6B-myT"
const id2 = await nopeidAsync(32)  // 32 karakter async ID

// Paralel üretim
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

### Dağıtık Sistem Fonksiyonları

#### `getFingerprint()`

Mevcut process/cihaz için benzersiz bir fingerprint döndürür. Bir kez üretilir ve cache'lenir.

```javascript
// ES Modules
import { getFingerprint } from 'nope-id'

const fp = getFingerprint() // "aB3x" (4 karakter)
const fp2 = getFingerprint() // "aB3x" (aynı değer, cache'lenmiş)

// Dağıtık sistemlerde origin'i tanımlamak için kullanışlı
console.log(`Process tarafından üretilen ID: ${getFingerprint()}`)

// CommonJS
const { getFingerprint } = require('nope-id')
const fingerprint = getFingerprint()
```

#### `distributedId(size = 25)`

Process fingerprint önekli bir ID üretir. Çok-süreçli / çok-node'lu sistemlerde ID kaynağını izlemek için kullanışlıdır. Çakışma direnci rastgele kuyruktan gelir, bu yüzden `size` ona yer bırakmalı (16 ile 65536 arası; diğer değerler hata fırlatır).

**Format:** `fingerprint_randomPart`

```javascript
// ES Modules
import { distributedId, getFingerprint } from 'nope-id'

distributedId()   // "aB3x_V1StGXR8_Z5jdHi6B-my" (25 karakter)
distributedId(30) // "aB3x_V1StGXR8_Z5jdHi6B-myTxK9q" (30 karakter)
distributedId(8)  // hata fırlatır: size 16 ile 65536 arasında olmalı

// Çok-süreçli / çok-node'lu sistemlerde her kaynağın ID'leri kendi fingerprint'ini taşır
// Node 1: "aB3x_V1StGXR8_Z5jdHi6B-my"
// Node 2: "kL9m_IRFa-VaY2bKwxyz12aBc"
// Node 3: "pQ7r_Z5jdHi6B-myTV1St8Qw3"

// Bir ID'yi hangi kaynak ürettiğini belirle
const id = distributedId()
const nodeFingerprint = id.slice(0, 4) // her zaman 4 karakter, "_" içerebilir
console.log(`Üreten node: ${nodeFingerprint}`)

// CommonJS
const { distributedId } = require('nope-id')
const id = distributedId()
```

---

### Yardımcı Fonksiyonlar

#### `isValid(id, alphabet = urlAlphabet)`

Bir string'in verilen alfabe için geçerli bir ID olup olmadığını doğrular.

```javascript
// ES Modules
import { isValid, urlAlphabet, alphabets } from 'nope-id'

isValid('V1StGXR8_Z5jdHi6B-myT')  // true
isValid('')                        // false
isValid(null)                      // false
isValid('abc@#$')                  // false (geçersiz karakter)

// Özel alfabe ile doğrula
isValid('abc123', 'abc123')        // true
isValid('ABC', 'abc')              // false
isValid('12345678', alphabets.numbers) // true

// CommonJS
const { isValid } = require('nope-id')
const valid = isValid('V1StGXR8_Z5jdHi6B-myT')
```

#### `collisionProbability(idLength, alphabetSize = 64)`

Verilen parametreler için çakışma olasılığını hesaplar.

```javascript
// ES Modules
import { collisionProbability } from 'nope-id'

const info = collisionProbability(21)
console.log(info)
// {
//   totalPossible: 9007199254740991,   // MAX_SAFE_INTEGER'a sınırlandırılmış (tam değer için totalPossibleBigInt kullan)
//   totalPossibleBigInt: 85070591730234615865843651857942052864n, // 64^21 ≈ 8.5e37
//   probabilityForBillion: 5.877471748233966e-21, // Math.expm1 ile doğru hesaplanır
//   safeCount: 1.086e+19,              // bu kadar ID üretildikten sonra ~%50 çakışma
//   yearsFor1Percent: 4.133e+7         // 1 ID/ms hızında %1 çakışmaya kaç yıl
// }

// Farklı uzunlukları karşılaştır
collisionProbability(8)   // Çok daha yüksek çakışma riski
collisionProbability(32)  // Çok düşük çakışma riski

// Özel alfabe boyutu
collisionProbability(21, 62)  // Sadece alphanumeric
collisionProbability(21, 16)  // Sadece hex

// CommonJS
const { collisionProbability } = require('nope-id')
const info = collisionProbability(21)
```

---

### Hazır Alfabeler

```javascript
// ES Modules
import { alphabets, customAlphabet } from 'nope-id'

// Mevcut alfabeler
alphabets.alphanumeric    // "0-9A-Za-z" (62 karakter)
alphabets.lowercase       // "a-z" (26 karakter)
alphabets.uppercase       // "A-Z" (26 karakter)
alphabets.numbers         // "0-9" (10 karakter)
alphabets.hexLower        // "0-9a-f" (16 karakter)
alphabets.hexUpper        // "0-9A-F" (16 karakter)
alphabets.nolookalikes    // Karıştırılan karakterler yok (48 karakter)
alphabets.nolookalikesSafe // Ekstra güvenli versiyon (36 karakter)
alphabets.binary          // "01" (2 karakter)
alphabets.octal           // "0-7" (8 karakter)
alphabets.base32          // RFC 4648 Base32 (32 karakter)
alphabets.base32Lower     // Küçük harf Base32 (32 karakter)
alphabets.base58          // Bitcoin Base58 (58 karakter)
alphabets.filename        // Dosya-adı-güvenli (64 karakter)

// customAlphabet ile kullanım
const hexGen = customAlphabet(alphabets.hexLower, 32)
hexGen() // "a1b2c3d4e5f67890abcdef1234567890"

const base58Gen = customAlphabet(alphabets.base58, 22)
base58Gen() // Bitcoin tarzı ID

const safeGen = customAlphabet(alphabets.nolookalikesSafe, 8)
safeGen() // Çok okunabilir kod

// CommonJS
const { alphabets, customAlphabet } = require('nope-id')
const gen = customAlphabet(alphabets.hexLower, 16)
```

---

## Ek ID Formatları & Yardımcılar

Bu güvenli-sadece üreteçler ve yardımcılar tree-shakeable named export olarak sunulur ve `nopeid()`'in **hot path'ine hiç dokunmaz**; sadece kullanacağınızı import edin.

### `uuidv7()`

Zaman-sıralı UUID (RFC 9562), veritabanı-indeksi dostu ve oluşturma zamanına göre sıralanabilir. Aynı milisaniyede üretilen ID'lerin sırası rastgeledir; bu önemliyse [`orderedId()`](#orderedid) kullanın. İlk 48 bit Unix-ms timestamp'i kodlar.

```javascript
import { uuidv7, isValidUUID } from 'nope-id'

uuidv7()                  // "0192f3c1-8e2a-7b3c-9d4e-5f60718293a4"
isValidUUID(uuidv7(), 7)  // true
```

### `ulid(seedTime?)` & `monotonicFactory()`

Spec-uyumlu 26-karakter ULID (Crockford Base32: 10 timestamp + 16 random). `ulid()` her çağrıda taze randomness kullanır; `monotonicFactory()` aynı milisaniye içinde kesin olarak artan ID'leri garanti eden, **izole** state'e sahip bir üreteç döndürür (global `sortableId()` state'ine dokunmaz).

```javascript
import { ulid, monotonicFactory, decodeTime } from 'nope-id'

ulid()              // "01ARZ3NDEKTSV4RRFFQ69G5FAV"
decodeTime(ulid())  // Date

const next = monotonicFactory()
next() < next()     // true (aynı ms, kesin olarak artar)
```

`seedTime`, `[0, 281474976710655]` aralığında bir tamsayı olmalıdır (48-bit ULID spec üst sınırı); diğer her şey (NaN, negatifler, kesirli sayılar, `Date` nesneleri) hata fırlatır.

### `snowflakeFactory(options)`, `snowflake()` & `decodeSnowflake(id)`

Twitter-tarzı 64-bit dağıtık ID'ler **string** olarak döndürülür (BigInt-güvenli). Layout: 41-bit timestamp · 10-bit node id · 12-bit sequence. Her factory kendi sequence state'ine sahiptir (node başına koordinasyonsuz).

```javascript
import { snowflakeFactory, decodeSnowflake, snowflake } from 'nope-id'

const next = snowflakeFactory({ nodeId: 1 })  // opsiyonel: { epoch }
const id = next()                              // "1838219834727337984"
decodeSnowflake(id)  // { timestamp: Date, nodeId: 1, sequence: 0 }

snowflake()  // varsayılan tek-node üreteç (node id fingerprint'ten türetilir)
```

`nodeId`, 0 ile 1023 arasında bir tamsayı olmalıdır, aksi halde hata fırlatır. `epoch` (varsayılan `1288834974657`, Twitter epoch'u) milisaniye cinsinden negatif olmayan güvenli bir tamsayı (safe integer) olmalıdır; epoch'tan önceki bir saat değeri `Snowflake clock is before the epoch` hatası fırlatır. Bozuk id veya epoch değerleri `Invalid Snowflake ID` / `Invalid snowflake epoch` hatası fırlatır.

### `objectId()` & `decodeObjectIdTime(id)`

MongoDB ObjectId-uyumlu 24-karakter hex (4-byte timestamp + 5-byte process başına değer + 3-byte counter).

```javascript
import { objectId, decodeObjectIdTime } from 'nope-id'

objectId()                      // "65f1c3e2a1b2c3d4e5f60718"
decodeObjectIdTime(objectId())  // Date
```

### `sqidsFactory(options)`: geri çevrilebilir integer kodlama

Negatif olmayan integer dizilerini kısa, URL-safe, **geri çevrilebilir** string'lere kodlar, örneğin sıralı veritabanı ID'lerini URL'lerde gizlemek için. Bu obfuscation'dır, **şifreleme değil**.

```javascript
import { sqidsFactory } from 'nope-id'

const sqids = sqidsFactory()        // { alphabet? (3+ tekrarsız karakter), minLength? (0-255), blocklist? }
const id = sqids.encode([1, 2, 3])  // "86Rf07"
sqids.decode(id)                    // [1, 2, 3]
```

> Varsayılan **hiçbir** küfür blocklist'i içermez (boyutu küçük tutmak için). İhtiyacınız varsa kendi `blocklist`'inizi geçirin.

### `defineId(prefix, options?)`: typed prefix'li ID'ler

Stripe-tarzı typed ID'ler bir üreteç, type guard ve parser ile gelir. TypeScript'te üretilen ID `` `${prefix}_${string}` `` olarak typed'tır.

```typescript
import { defineId } from 'nope-id'

const UserId = defineId('user')   // { size? (1-65536), separator?, alphabet? }
const id = UserId.generate()      // tip: `user_${string}`
UserId.is(id)                     // true (type guard tipi daraltır)
UserId.parse(id)                  // { prefix: 'user', id: '<21 karakter>' }
UserId.parse('user_abc')          // null (yanlış uzunluk)
```

### `isValidUUID(id, version?)` & `isValidULID(id)`

UUID ve ULID string'leri için format doğrulayıcıları.

```javascript
import { isValidUUID, isValidULID, uuidv7 } from 'nope-id'

isValidUUID('110ec58a-a0f2-4ac4-8393-c866d813b8d1')  // true
isValidUUID(uuidv7(), 7)                              // true (versiyon sabitlenmiş)
isValidULID('01ARZ3NDEKTSV4RRFFQ69G5FAV')             // true
```

> Bu formatlar kriptografik randomness kullanır ve **sadece güvenli versiyonda** vardır; `nope-id/non-secure`'da yer almazlar.

---

## Sıralanabilir, monotonik ID'ler

### `orderedId()`

Sabit formatlı, kesin monotonik, leksikografik olarak sıralanabilir 21 karakterlik Base58 ID. Düzen: 8 zaman damgası + 5 sayaç + 8 rastgele.

[sparkid](https://www.npmjs.com/package/sparkid) ile aynı 21 karakterlik Base58 yapısındadır; saat geri gittiğinde aynı şekilde clamp uygular ve sayaç taşmasında zamanı ileri iter. Bunlara ek olarak ID başına bir taze rastgele karakter daha taşır (8 karakter, ~47 bit; sparkid'de 7 karakter, ~41 bit). Node 22'de çağrı başına `sparkid`'in yaklaşık 1.1 katı, `orderedId.many()` ise bir `sparkid` döngüsünün yaklaşık 2.2 katı ölçülür (çok süreçli Welch t-testi, `benchmarks/orderedid-vs-sparkid.bench.js`).

```javascript
import { orderedId } from 'nope-id'

orderedId()                                // "1okw67hF111114mDXU1ez"

// Kesin monotonluk NTP düzeltmeleri, container resume vb. durumlarda korunur.
// Date.now() geri gittiğinde orderedId daha büyük olan cache'lenmiş prefix'i yeniden
// kullanır ve sayacı ilerletmeye devam eder; sonraki ID yine kesinlikle daha büyüktür.
orderedId() < orderedId() // true

// Zaman, sayaç ve rastgele kuyruğu geri ayrıştır
orderedId.parse('1okw67hF111114mDXU1ez')
// { timestamp: Date, counter: 0, random: '4mDXU1ez' }

// 21 baytlık ASCII gösterimi (latin1 karakter kodları; paketlenmiş binary DEĞİL)
orderedId.asciiBytes() // Uint8Array(21)

// Toplu üretim: saati batch başına bir kez (ve her 4096 ID'de bir) okur, bu yüzden
// orderedId()'yi döngüde çağırmaktan ID başına daha hızlıdır. Her zaman kesinlikle artar.
orderedId.many(1000) // 1000 sıralanabilir ID'lik string[]
```

**`orderedId()`'yi `sortableId()` yerine ne zaman seçmeli:**
- Kesin monotoniktir (`b > a`), sadece azalmayan değil.
- Sayaç taşması, busy-wait döngüsü yerine sentetik bir zaman ilerletmesi yapar.
- Saat geri gitmesi clamp'lenir; daha önce döndürdüğünden daha küçük bir zaman damgasını asla üretmez.
- Çıktı her zaman 21 karakterdir; boyut parametresi yok, truncation tuzağı yok.

`sortableId()` legacy bir API'dir; yeni kodda `orderedId()`'yi tercih edin.

**`orderedId.many(count)` ile toplu üretim**

`orderedId.many(count)`, `count` adet kesin monotonik ID'den oluşan bir dizi döndürür. Saati batch'in başında bir kez, sonra yalnızca her 4096 ID'de bir okur; böylece ID başına `Date.now()` maliyeti, hiçbir arka plan timer'ı olmadan ve per-call `orderedId()` yoluna hiç dokunmadan batch geneline yayılır. Sıralama her zaman kesindir (sayaç, aynı milisaniyedeki ID'leri ayırır); gömülü zaman damgası en fazla ~4096 ID üretme süresi kadar gerçek zamanın gerisinde kalabilir (pratikte milisaniyenin altında). Node 22 üzerinde bu, `orderedId()`'yi döngüde çağırmanın kabaca 1.9 katı throughput'tur. `count <= 0` `[]` döndürür; `count > 1_000_000` hata fırlatır.

```javascript
const ids = orderedId.many(10000) // 10.000 sıralanabilir ID, her 4096'da bir saat okuması
ids[0] < ids[1] // true (kesinlikle artar)
```

> orderedId tasarımı gereği sıralanabilirdir; prefix'i oluşturulma zamanını açığa çıkarır. **Bunu bir bearer secret olarak kullanmayın.** Secret'lar için `secureToken()` kullanın.

---

## Güvenli token'lar (bearer secret'lar)

`nopeid()`, throughput için uzun ömürlü, cache'lenmiş bir havuz string'inin substring'lerini döndürür. Bu cache public ID'ler için sorun değildir; ama bearer secret'lar (API key'leri, session token'ları, parola sıfırlama token'ları) için, bir bellek dökümünün henüz talep edilmemiş token'ları açığa çıkarabileceği anlamına gelir. `secureToken` ailesi bu risk sınıfını ortadan kaldırır: her çağrı kendi buffer'ını ayırır, CSPRNG'den doldurur, alfabeye eşler ve geri dönmeden önce ham baytları sıfırlar.

> Döndürülen JavaScript string'inin kendisi sıfırlanamaz; V8 string'leri değişmezdir ve GC heap'inde yaşar. Tehdit modeliniz bellekten temizlenebilir secret'lar gerektiriyorsa, baytları `Buffer`/`Uint8Array` olarak tutun ve asla `.toString()` yapmayın.

### `secureToken(size = 48)`

```javascript
import { secureToken } from 'nope-id'

secureToken()       // 48 karakterlik URL-safe token (varsayılan)
secureToken(64)     // 64 karakterlik token
secureToken(32)     // 32 minimumdur; daha küçüğü hata fırlatır
secureToken(65536)  // 65536 maksimumdur; daha büyüğü hata fırlatır
```

- URL-safe 64 karakterlik alfabe (`A-Za-z0-9_-`)
- Bias'sız (`byte & 63`)
- Gelecek-token cache'i yok; ham baytlar string'e çevrildikten sonra sıfırlanır
- **Token'ları hash'lenmiş saklayın** (örn. SHA-256), asla ham token'ı değil

### `apiKey(prefix = 'nope_live', size = 40)`

```javascript
import { apiKey } from 'nope-id'

apiKey()                       // "nope_live_<40 karakter>"
apiKey('sk_live', 40)          // "sk_live_<40 karakter>"
apiKey('myapp_test', 32)       // "myapp_test_<32 karakter>"
```

`secureToken` üzerine ince bir sarmalayıcı: prefix'i doğrular (boş değil, boşluk yok) ve `_` ile birleştirir. İsimlendirme kuralı (Stripe tarzı `sk_live_`, GitHub tarzı `ghp_` vb.) size kalmış.

### `defineToken(prefix, options?)`: tipli güvenli token'lar

Stripe tarzı: bir `generate` / `is` / `parse` üçlüsü; fakat gövde `secureToken`'dan gelir ve alfabe, kararlılık için URL-safe 64 karaktere sabitlenmiştir.

```javascript
import { defineToken } from 'nope-id'

const SessionToken = defineToken('sess', { size: 48 })

const t = SessionToken.generate()    // "sess_<48 karakter>"
SessionToken.is(t)                   // true
SessionToken.parse(t)                // { prefix: 'sess', token: '<48 karakter>' }
SessionToken.is('sess_short')        // false (uzunluk zorlanır)
```

---

## Doğru ID'yi seçin

| Kullanım durumu | API | Boyut | Neden |
|---|---|---|---|
| Log / request ID | `nopeid(16)` | 16 | En hızlı, havuzlu, public-safe |
| Public URL ID | `nopeid(21)` | 21 | 126 bit, public ID'ler için gelecek-token sorunu yok |
| DB object ID | `nopeid(21)` veya `orderedId()` | 21 | Rastgele veya sıralanabilir |
| Sıralanabilir DB primary key | `orderedId()` | 21 | Leksikografik sıralanabilir, kesin monotonik, B-tree dostu |
| Davet / doğrulama kodu | `shortId(12)` | 12 | Benzer karakterler yok, kullanıcı yazabilir |
| API anahtarı | `apiKey('myapp_live', 40)` | önek + 40 | Önekli, havuzsuz, 240+ bit |
| Oturum token'ı | `secureToken(48)` | 48 | Havuzsuz, geçici |
| Parola sıfırlama token'ı | `secureToken(48)` | 48 | Tek kullanımlık; saklamadan önce hash'leyin |
| E-posta doğrulama | `secureToken(40)` | 40 | TTL + tek kullanımlık |
| Ödeme / yüksek değer | `secureToken(64)` | 64 | Maksimum entropi bütçesi |

Net kural:
- **Havuzlu, hızlı, public-safe** → `nopeid()` ailesi
- **Havuzsuz, geçici, sunucu secret'ı** → `secureToken()` ailesi
- **Zaman-sıralı, monotonik, DB-dostu** → `orderedId()`

---

## Güvenlik profilleri

- `nopeid()` public, gizli olmayan tanımlayıcılar için optimize edilmiştir. Havuzlanmış string cache'i bellekte gelecekteki ID'lere ait bir pencere tutabilir; public ID'ler için kabul edilebilir, bearer secret'lar için uygun değildir.
- `orderedId()` sıralanabilir, monotonik tanımlayıcılar için optimize edilmiştir ve oluşturulma zamanını prefix'inde bilerek açığa çıkarır. Gizli değildir; paylaşılması güvenlidir. Performans için 8 karakterlik rastgele kuyruğunu havuzlanmış bir cache'ten alır (CSPRNG'den toplu doldurulur), bu yüzden bir bellek dökümü gelecekteki rastgele kuyruk verisini içerebilir; `orderedId()` bir bearer secret olmadığı için bu kabul edilebilir. Henüz üretilmemiş değerlerin tahmin edilemezliği önemliyse `secureToken()` kullanın.
- `secureToken()` bearer secret'lar için optimize edilmiştir. Gelecek-token cache'i yoktur; ham baytlar string'e çevrildikten sonra sıfırlanır (döndürülen string'in kendisi sıfırlanamaz, bu bir JavaScript kısıtıdır).
- `apiKey()` ve `defineToken()`, `secureToken()` üzerine kolaylık sarmalayıcılarıdır: aynı güvenlik profili, artı sabit bir prefix.
- `objectId()`, `uuidv7()`, `ulid()`, `snowflake()` ve `sqidsFactory()` çıktısı **yapısal tanımlayıcılardır**, bearer secret değildir: zaman, sıra veya makine kimliği kodlarlar ve tahmin edilemezliğin önemli olduğu yerlerde kullanılmamalıdır.
- `sortableId()` legacy'dir; yeni kodda `orderedId()`'yi tercih edin.

> **Benchmark politikası.** `sparkid`, `nanoid`, `ulid` vb. karşısında "X'ten hızlı" iddiası bu README'ye yalnızca aynı makine / Node sürümü / test düzeneğindeki ölçümler destekliyorsa yazılır; aksi halde "karşılaştırılabilir performans" denir. `orderedId()` ile `sparkid` çok süreçli Welch t-testiyle ölçülür (`benchmarks/orderedid-vs-sparkid.bench.js`): Node 22'de (darwin/arm64) `orderedId()` çağrı başına `sparkid`'in yaklaşık 1.1 katıdır (ikisi de ID başına bir `Date.now()` öder, sıcak yolun en büyük kısmı budur), `orderedId.many()` ise saat okumasını batch'e yaydığı için bir `sparkid` döngüsünün yaklaşık 2.2 katıdır.

---

## Güvenli Olmayan Versiyon

Kritik olmayan kullanımlar için (UI element ID'leri, geçici anahtarlar vb.), CSPRNG'nin bulunmadığı ya da istenmediği ortamlara yönelik bir `Math.random()` build'i de var, `nope-id/non-secure`:

```javascript
// ES Modules
import { nopeid, sortableId, prefixedId } from 'nope-id/non-secure'

nopeid()      // Math.random() kullanır: kriptografik olarak güvenli DEĞİL
sortableId()  // Hâlâ monotonik garanti var
prefixedId('user') // Aynı şekilde çalışır

// CommonJS
const { nopeid, sortableId } = require('nope-id/non-secure')
const id = nopeid()
```

**Uyarı:** Token'lar, parolalar veya session ID'leri gibi güvenlik-hassas amaçlar için KULLANMAYIN!

> **Performans notu:** non-secure build hızlı yol değildir. Node.js'te secure `nopeid()` yaklaşık 3 kat daha hızlıdır, çünkü havuzu her dolumda tek bir native base64url encode ile doluyor; `Math.random()` çıktısı ise karakter karakter açılmak zorunda. `nope-id/non-secure`'u hız için değil, sözleşmesi için seçin.

**Non-secure versiyon kullanım durumları:**
- UI element ID'leri (React key'leri vb.)
- Geçici dosya adları
- Log korelasyon ID'leri
- Test fixture'ları
- Kriptografik güvenliğin gerekli olmadığı her durum

---

## Gerçek Dünya Örnekleri

### Veritabanı Primary Key'leri

```javascript
// ES Modules
import { prefixedId, orderedId } from 'nope-id'

// Prefix'li ID'lerle user tablosu
const user = {
  id: prefixedId('usr'),  // "usr_V1StGXR8_Z5jdHi6B-myT"
  email: 'john@example.com'
}

// Kesin monotonik, sortable ID'lerle order'lar (oluşturma zamanına göre otomatik sıralı)
const order = {
  id: orderedId(),  // "1okw67hF111114mDXU1ez"
  userId: user.id,
  total: 99.99
}

// CommonJS
const { prefixedId, orderedId } = require('nope-id')
```

### API Token Üretimi

```javascript
// ES Modules
import { apiKey, secureToken, defineToken } from 'nope-id'

// Önekli API anahtarı (havuzsuz, geçici, önek doğrulanır)
const key = apiKey('sk_live', 40)        // "sk_live_<40 karakter>"

// Refresh / oturum / parola sıfırlama token'ları
const refreshToken = secureToken(48)     // 48 karakter URL-safe, CSPRNG, sıfırlanır

// generate / is / parse üçlüsü olan tipli token
const SessionToken = defineToken('sess', { size: 48 })
const sessionToken = SessionToken.generate()

// CommonJS
const { apiKey, secureToken, defineToken } = require('nope-id')
```

> `secureToken` ailesi `nopeid()` string havuzunu bypass eder: her çağrı kendi CSPRNG dolumudur, bu yüzden bir bellek dump'ı henüz üretilmemiş token'ları açığa çıkaramaz. Bearer secret'lar için bunu kullanın. Genel ID'ler için `nopeid()` / `prefixedId()` yeterlidir.

### URL Kısaltıcı

```javascript
// ES Modules
import { slugId, shortId } from 'nope-id'

// Kısa URL'ler
const shortUrl = `https://short.ly/${slugId(8)}`
// "https://short.ly/a8b3c9d2"

// Kullanıcı dostu kodlar
const shareCode = shortId(6)  // "Kp3Wn8" (karıştırılabilir karakter yok)

// CommonJS
const { slugId, shortId } = require('nope-id')
```

### Dağıtık Sistemler

```javascript
// ES Modules
import { distributedId, orderedId, getFingerprint } from 'nope-id'

// Kaynak etiketli ID'ler (fingerprint öneki, ID'yi hangi sürecin ürettiğini gösterir)
const eventId = distributedId()
// "aB3x_V1StGXR8_Z5jdHi6B-my"

// Kaynak bilgisiyle log
console.log(`[${getFingerprint()}] Event işleniyor ${eventId}`)

// Kesin monotonik, sortable ID'lerle zaman-serisi verisi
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
  // ID'yi render sırasında değil, öğeyle birlikte üretin: key hep aynı kalmalı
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

// Kritik olmayan UI key'leri Math.random() build'ini de kullanabilir (gizli değerler için asla)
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
  // User kaydet...
  res.json(user)
})

app.post('/orders', (req, res) => {
  const order = {
    id: orderedId(),  // Oluşturma zamanına göre sıralanabilir, kesin monotonik
    ...req.body
  }
  // Order kaydet...
  res.json(order)
})

// UUID bekleyen sistemler için
app.post('/legacy-api', (req, res) => {
  const record = {
    id: uuid(),
    ...req.body
  }
  res.json(record)
})
```

---

## nanoid ile Karşılaştırma

| Özellik | nope-id | nanoid |
|---------|---------|--------|
| Güvenli random | ✅ | ✅ |
| URL-safe | ✅ | ✅ |
| TypeScript | ✅ | ✅ |
| ESM + CommonJS | ✅ | ⚠️ Sadece ESM |
| Prefix'li ID'ler | ✅ | ❌ |
| Sortable ID'ler (ULID-benzeri) | ✅ | ❌ |
| Monotonik garanti | ✅ | ❌ |
| Timestamp çözme | ✅ | ❌ |
| Dağıtık ID'ler | ✅ | ❌ |
| Process fingerprint | ✅ | ❌ |
| UUID v4 | ✅ | ❌ |
| UUID v7 (zaman-sıralı) | ✅ | ❌ |
| ULID (spec-uyumlu) | ✅ | ❌ |
| Monotonik ULID factory | ✅ | ❌ |
| Snowflake ID'ler | ✅ | ❌ |
| MongoDB ObjectId | ✅ | ❌ |
| Sqids (geri çevrilebilir kodlama) | ✅ | ❌ |
| Typed ID'ler (TS template tipleri) | ✅ | ❌ |
| Format doğrulayıcılar (UUID/ULID) | ✅ | ❌ |
| Slug ID'ler | ✅ | ❌ |
| Kısa ID'ler (karışık yok) | ✅ | ❌ |
| Toplu üretim | ✅ | ❌ |
| Doğrulama | ✅ | ❌ |
| Çakışma hesaplayıcı | ✅ | ❌ |
| Hazır alfabeler | ✅ (14) | Sınırlı |

---

## Tarayıcı Desteği

Web Crypto API desteği olan tüm modern tarayıcılarda çalışır.

```html
<script type="module">
  import { nopeid, prefixedId } from 'https://unpkg.com/nope-id/index.browser.js'

  console.log(nopeid())        // "V1StGXR8_Z5jdHi6B-myT"
  console.log(prefixedId('user')) // "user_V1StGXR8_..."
</script>
```

**Bundler'lar:** Vite, Parcel ve esbuild tarayıcı hedeflerinde bu build'i `browser` export koşuluyla seçer; Rollup için `nodeResolve({ browser: true })` gerekir. Platformdan bağımsız (neutral) modlar bu koşulu vermez ve Node.js build'ine çözümlenir, `node:crypto` da çözülemez. Koşulu kendiniz ekleyin: esbuild'de `--conditions=browser`, Rolldown'da `resolve: { conditionNames: ['browser', 'import', 'default'] }`. Tarayıcı kodunda `import` kullanın: `require('nope-id')` Node.js build'ine çözümlenir.

---

## Güvenlik

nope-id güvenliği öncelikli olarak tasarlanmıştır. Temel kriptografik randomness'ın ötesinde birden çok güvenlik sertleştirme önlemi uygulanmıştır.

### Kriptografik Güvenlik

- **Node.js**: `node:crypto` içindeki `crypto.randomFillSync()` (CSPRNG)
- **Tarayıcı**: `crypto.getRandomValues()` (CSPRNG)

### Güvenlik Sertleştirme

| Güvenlik Özelliği | Açıklama |
|-----------------|-------------|
| **Azaltılmış Zamanlama Sızıntısı** | `isValid()` her karakteri bir tablo okumasıyla kontrol eder ve ilk geçersiz karakterde erken dönmez; çalışma süresi geçersiz karakterin konumuna değil, girdinin uzunluğuna bağlıdır |
| **Modulo Bias Eliminasyonu** | Tüm alfabe boyutları için (sadece 2'nin kuvvetleri değil) mükemmel uniform dağılımı sağlamak için rejection sampling kullanır |
| **Prototype Pollution Koruması** | `alphabets` objesi null prototype ile donmuştur, prototype pollution saldırılarına karşı bağışıklıdır |
| **Integer Overflow Koruması** | `collisionProbability()` astronomik büyüklükteki sayılarla doğru hesaplama için BigInt kullanır |
| **DoS Önleme** | `sortableId()`, `orderedId()` ve `snowflake()` donmuş ya da geri alınmış bir sistem saatinde süreci bloklamaz, `customRandom()` hiç kullanılabilir bayt vermeyen bir `getRandom`'da hata fırlatır; `defineId()`, `distributedId()`, `secureToken()` ve sqids `minLength` boyut sınırı uygular |
| **Buffer Güvenliği** | 64 KiB üzerindeki istekler tek seferlik bir buffer alır, böylece paylaşılan havuz hiç büyümez; Web Crypto çağrıları 65536 baytlık sınırın içinde kalır |

### En İyi Uygulamalar

- Bearer secret'lar (session token'ları, API anahtarları, sıfırlama token'ları) için `secureToken()`, `apiKey()` veya `defineToken()` kullanın
- Zaman-sıralı, kesin monotonik ID'ler için `orderedId()` kullanın
- Bir ID'nin hangi süreçte üretildiği görünsün istiyorsanız `distributedId()` kullanın
- `nope-id/non-secure`'u sadece güvenlik-kritik olmayan amaçlar için kullanın

### Güvenlik Açığı Bildirimi

Şüphelendiğiniz güvenlik açıklarını [SECURITY.md](../SECURITY.md)'de anlatıldığı gibi gizli olarak bildirin.

---

## Test Etme

nope-id, güvenlik-spesifik testler dahil **497 test** ile 12 test suite'inde kapsamlı test kapsamına sahiptir.

### Testleri Çalıştırma

```bash
# Tüm testleri çalıştır
npm test

# Belirli test suite'leri çalıştır
npm run test:core        # Çekirdek fonksiyonlar (nopeid, customAlphabet, random)
npm run test:features    # Özellikler (prefixedId, sortableId, uuid, vb.)
npm run test:utils       # Yardımcılar (isValid, collisionProbability)
npm run test:non-secure  # Non-secure versiyon testleri
npm run test:idtypes     # ID formatları (uuidv7, ulid, snowflake, objectId)
npm run test:encoding    # Sqids, typed ID'ler, format doğrulayıcılar
npm run test:secure-token # secureToken, apiKey, defineToken
npm run test:ordered-id  # orderedId, orderedId.many, parse, asciiBytes
npm run test:parity      # ESM/CJS/browser yüzeyi + hata mesajı paritesi
npm run test:tiers       # customAlphabet refill tier'ları (native / 2'nin kuvveti / rejection)
npm run test:properties # her build'de dağılım, timestamp, sayaç ve sabit vektörler
npm run test:pack        # npm tarball manifest guard'ı (paketlenen dosya listesi)

# Ek kontroller (CI'da da çalışır)
npm run test:types       # import (ESM) ve require (CommonJS) için TypeScript tanımları
npm run test:browser     # Node'un Web Crypto ve TextDecoder'ı altında browser build'i
npm run test:randomness  # nanoid'e karşı istatistiksel karşılaştırma
npm run test:all         # npm test + üç ek kontrolün hepsi
```

### Test Kapsamı

| Test Suite | Test | Açıklama |
|------------|-------|-------------|
| **Core** | 88 | nopeid, customAlphabet, customRandom, random, alphabets |
| **Features** | 82 | prefixedId, sortableId, uuid, slugId, shortId, distributedId |
| **Utils** | 56 | isValid, collisionProbability, güvenlik testleri |
| **Non-Secure** | 34 | Math.random() bazlı versiyon |
| **ID Types** | 46 | uuidv7, ulid, monotonicFactory, snowflake, objectId |
| **Encoding** | 39 | sqids, defineId, isValidUUID, isValidULID |
| **Secure Token** | 26 | secureToken, apiKey, defineToken |
| **Ordered ID** | 16 | orderedId, orderedId.many, parse, asciiBytes |
| **Properties** | 55 | her build'de eşit dağılımlı rastgele konumlar, birebir timestamp ve sayaçlar, sabitlenmiş vektörler |
| **Parity** | 26 | ESM/CJS/browser yüzeyi + bayt-özdeş hata mesajları |
| **Alphabet Tiers** | 27 | customAlphabet refill tier'ları, customRandom chunk'lama |
| **Pack Manifest** | 2 | npm tarball dosya listesi (başıboş dosya paketlenemez) |
| **Toplam** | **497** | Hepsi geçiyor |

### Güvenlik Testleri

Sertleştirme önlemlerimizi doğrulayan özel güvenlik testlerimiz var:

```
📦 isValid() Güvenliği
  ✅ null byte içeren string'leri reddediyor
  ✅ unicode sıfır-genişlik karakterleri içeren string'leri reddediyor
  ✅ erken-dönüşsüz doğrulama (zamanlama sızıntısını azaltır)

📦 Prototype Pollution Önleme
  ✅ alphabets objesi donmuş
  ✅ alphabets null prototype'a sahip
  ✅ alphabets değiştirilemez
  ✅ alphabets Object.prototype özelliklerini miras almıyor

📦 Modulo Bias Önleme (customAlphabet)
  ✅ 2'nin kuvveti olmayan alfabe için uniform dağılım
  ✅ 3-karakter alfabe için uniform dağılım

📦 Integer Overflow Önleme
  ✅ büyük değerler için collisionProbability BigInt döndürüyor
  ✅ MAX_SAFE_INTEGER'ı aşan değerler için BigInt doğru
  ✅ totalPossible MAX_SAFE_INTEGER'a sınırlandırılmış

📦 Güvenlik: Entropy Kalitesi
  ✅ random byte'lar iyi entropy dağılımına sahip
  ✅ üretilen ID'ler iyi karakter dağılımına sahip
  ✅ sıralı ID'lerde öngörülebilir desen yok
  ✅ randomness için chi-square testi
```

### Stres Testleri

```
📦 Stres Testleri
  ✅ hızlı sıralı üretim (10000 ID) - hepsi benzersiz
  ✅ pool tükenme ve yeniden doldurma döngüsü
  ✅ sıralamada değişen boyutlar
  ✅ farklı üreteçler arasında geçiş
```

### Randomness Karşılaştırma Testi (vs nanoid)

nanoid'e karşı özel bir randomness karşılaştırma testimiz var:

```bash
npm run test:randomness
```

| Test | nope-id | nanoid |
|------|---------|--------|
| Chi-Kare Dağılımı | ✅ χ²=44.69 | ✅ χ²=48.96 |
| Benzersizlik (100K ID) | ✅ 0 duplicate | ✅ 0 duplicate |
| Bit Dağılımı | ✅ 50.03/49.97% | ✅ 49.95/50.05% |
| Sıralı Korelasyon | ✅ 0.316 ort | ✅ 0.329 ort |
| Alfabe Kapsamı | ✅ 64/64 (%100) | ✅ 64/64 (%100) |
| Modulo Bias (3-karakter) | ✅ %1.05 sapma | ✅ %1.15 sapma |

---

## Performans

> **Bu sayılar hakkında.** Bu tablolar `main`'e açılan her PR'da paylaşılan bir `ubuntu-latest` runner'ında çalışan bir
> [GitHub Actions workflow'u](../.github/workflows/benchmark-on-pr.yml) tarafından otomatik yenilenir. CI runner'ları
> tipik olarak modern geliştirici makinelerinden ve production sunucularından daha yavaştır, dolayısıyla gerçek donanımda
> nope-id genellikle burada gördüğünüzden **daha yüksek** rakamlara ulaşır.
> Kendi makinenizde sayıları görmek için `npm run benchmark` çalıştırın.

<!-- bench:meta:start -->
_Son güncelleme: 2026-12-27, Node v26.x, ubuntu-latest (GitHub Actions)._
<!-- bench:meta:end -->

### nope-id vs nanoid Benchmark

**nope-id, güncel nanoid'e karşı 5 temel benchmark'ın hepsini kazanıyor** (tam sürüm aşağıdaki tabloda), ve üzerine birçok ekstra ID formatı ve güvenlik sertleştirmesi sunuyor.

Benchmark'ı kendiniz çalıştırın:

```bash
npm run benchmark
```

**Sonuçlar (Node.js 20+, kurulu güncel nanoid, auto-kalibrasyonlu ~120 ms × en iyi 7 deneme, fairness için global warmup; absolute sayılar makineye göre değişir):**

<!-- bench:comparison-table:start -->
| Test | nanoid 6.0.2 | nope-id | Kazanan |
|------|--------|---------|--------|
| Temel (21 karakter) | ~26.8M op/sn | **~58.4M op/sn** | **nope-id ~2.2x** |
| Küçük (10 karakter) | ~35.2M op/sn | **~53.4M op/sn** | **nope-id ~1.5x** |
| Büyük (64 karakter) | ~11.7M op/sn | **~37.5M op/sn** | **nope-id ~3.2x** |
| Özel Alfabe | ~32.9M op/sn | **~61.4M op/sn** | **nope-id ~1.9x** |
| Toplu (100 ID) | ~242K op/sn | **~651K op/sn** | **nope-id ~2.7x** |
<!-- bench:comparison-table:end -->

**Sonuç: nope-id, URL-safe ID'lerde nanoid'e karşı 5/5 kazanıyor**, ve üzerine birçok ekstra özellik ve güvenlik sertleştirmesi sunuyor.

### Hız nereden geliyor (ve nereden gelmiyor)

nope-id, çok yaygın belirli bir iş için en hızlı **JavaScript** kütüphanesidir: **tam 64-karakter alfabe üzerinde kriptografik olarak güvenli, URL-safe bir id** (nanoid'in kategorisi). Bu kategoride her standart boyutta nanoid'i geniş bir farkla geçer (kesin oranlar için yukarıdaki karşılaştırma tablosuna bakın), ve ayrıca özel paketlerden **çok daha hızlı** UUIDv7 ve ULID üretir (aşağıdaki UUID ve ULID tablolarına bakın).

Hız mühendislikten gelir, randomness'tan ödün vermekten değil:

- **Cache'lenmiş pool string'i:** Refill'de 49152 ham CSPRNG byte'ı, tek bir native `Buffer.toString('base64url')` çağrısıyla **bir kez** 65536 karakterlik flat bir string'e encode edilir ve `idPoolStr` olarak cache'lenir (base64url'in karakter seti URL-safe alfabenin birebir aynısıdır ve her karakter 6 uniform bit taşır). Her `nopeid()` çağrısı tek bir `idPoolStr.substring(start, end)` döndürür: ≥ 13 boyutlar için V8 SlicedString (O(1), zero-copy), altında küçük inline copy; çağrı başına encode maliyeti ödenmez. Aynı trick `customAlphabet`, `uuid()` ve arkadaşlarına da güç veriyor.
- **Az sayıda ID saklıyorsanız bellek:** 13 ve daha uzun bir ID, 64 KB'lık havuz string'inin bir dilimidir; saklanan tek bir ID bütün havuzu bellekte tutabilir. ID'lerin çoğu saklanıyorsa bunun önemi yoktur. Çok ID üretip azını uzun süre saklıyorsanız (`Map` içindeki oturum ID'leri gibi) kopyasını saklayın: Node.js'te `Buffer.from(id, 'latin1').toString('latin1')`.
- **Native encode, JS çeviri döngüsü yok:** Refill'de byte başına hiç JavaScript işi yoktur ve her random byte'ın 8 bit'inin tamamı kullanılır (her 3 byte 4 karakter olur). Browser build'i, destekleyen motorlarda (güncel Chrome/Firefox/Safari) native `Uint8Array.toBase64` kullanır, eski motorlar için 16-bit çeviri tablosu fallback olarak durur. Browser'daki her havuz UTF-8 `TextDecoder` ile decode edilir: bu ASCII karakterler için aynı sonucu verir ve `latin1` etiketinden (aslında windows-1252) çok daha hızlıdır.
- **Havuzlanmış CSPRNG:** Bir `randomFillSync()` dolumu (browser'da `crypto.getRandomValues()`), varsayılan boyutta ID başına bir syscall yerine binlerce ID'yi kapsar. `uuid()` daha ileri gider: 1820 v4 UUID'i (her slot için version + RFC 4122 variant bit'leri zaten yamanmış halde) tek bir 65520-karakter string'e pre-format eder (V8'in büyük-string allocation uçurumunun altında kalacak şekilde boyutlandırılmıştır), böylece her çağrı sadece bir `substring(start, start+36)`. `uuidv7()` random kısmı için aynısını yapar: hyphen'ları ve `[89ab]` variant'ı önceden gömülmüş 2048 adet 21-karakter pre-format kuyruk havuzu; her çağrı cache'lenmiş ms prefix'i + tek bir `substring`.
- **Bias yok, tasarım gereği:** `nopeid()`'in base64url karakterleri CSPRNG akışının tam 6-bit gruplarıdır (bijeksiyon, reddedilecek bir şey yok); 2'nin kuvveti olmayan custom alfabeler ise tam rejection sampling'i korur, yani hiçbir path'te modulo bias yoktur.
- **Alfabe şekline göre tier'lı `customAlphabet`:** Factory, refill stratejisini alfabe başına bir kez seçer. Karakter kümesi tam olarak hex, base64url veya base64 olan bir alfabe (sırası fark etmez, yani `alphabets.filename` da dahil) refill başına tek bir native encode'dur; diğer 2'nin kuvveti uzunluklar dalsız bir toplu çeviri kullanır; bir bayt eşiğinin (cutoff) rastgele baytların en az %95'ini tuttuğu uzunluklar (`numbers`, `alphanumeric`, `slugId()`'nin 36 karakteri) her baytı tek bir tablo okumasıyla bu eşiğe göre eler; geri kalanlar 16-bit çift-hane rejection sampling kullanır: len²'nin en büyük katının altında kabul edilen her uint16 **iki** uniform karakter verir. Sıcak yol her zaman tek bir `substring(start, end)`'dir.
- **`customRandom()`'da eşik (cutoff) ile eleme:** Alfabe uzunluğunun en büyük katının altındaki baytlar 256 girişli bir tablo üzerinden eşlenir; böylece 17 karakterlik bir alfabe rastgele baytların %99.6'sını tutar (2'nin kuvveti bir maske %53'ünü tutardı) ve neredeyse hiç dal tahmin hatası olmaz. 2'nin kuvveti alfabeler dalsız bir çeviri kullanır.
- **Çağrı başı taramalar yerine tablolar ve cache'ler:** `decodeTime()` ve `decodeObjectIdTime()` karakter kodu tablolarıyla çözer (çağrı başına büyük/küçük harf dönüşümü, regex veya `parseInt()` yok); `defineId()`/`defineToken()` guard'ları gövdeyi kesip ayırmadan yerinde tarar; `sqidsFactory()` offset başına work alfabelerini cache'ler, böylece tipik bir encode hiç rotasyon ya da karıştırma yapmaz.
- **Zaman-prefix cache'i:** `sortableId()`, `ulid()`, `uuidv7()` ve `objectId()` timestamp prefix'lerini yalnızca saat değeri gerçekten değiştiğinde yeniden encode eder; random kuyruklarını önceden encode edilmiş pool string'lerinden alır (`ulid()` her 32-bit CSPRNG word'ünü altı bias'sız 5-bit Crockford digit'ine yeniden paketler). Per-call path kısa bir string concat'ten ibarettir. `objectId()` son sayaç baytı, `monotonicFactory()` ise son karakteri dışındaki her şeyi cache'ler; yaygın durum iki parçalı bir concat'tir.
- **Diğer her şey için precomputed tablolar:** `uuid()`/`uuidv7()` için paketlenmiş 16-bit byte-to-hex store'ları, `ulid()`/`monotonicFactory()` için Crockford char kodları, artı per-call path'inin asla allocate etmemesi için yeniden kullanılan modül-seviye scratch buffer'ları.

nope-id'nin yenmeye çalış**madığı** şeyler:

- **Küçük-alfabe üreteçleri** `uid` gibi (16-karakter hex). 21-karakter `uid` ~84 bittir; nope-id'in 21 karakteri ~126 bittir, dolayısıyla eşit entropi için nope-id zaten ileridedir, ama kısa hex ID'ler için `uid` hâlâ iyi bir seçim.

Yani nope-id'in amacı **karakter başına maksimum randomness'ı korurken** en hızlı olmak, tek bir zero-dependency, dual-module pakette.

### `uuid` paketi ve native `crypto.randomUUID()`'a karşı UUID üretimi

Bir benchmark yalnızca birden fazla araca karşı anlamlıdır (nanoid yazarına [#4](https://github.com/orhanayd/nope-id/issues/4)'teki dürtüsü için teşekkürler). UUID'ler için dürüst resim:

<!-- bench:uuid-table:start -->
| Üretici | op/sn | |
|---|---|---|
| `crypto.randomUUID()` (Node native, v4) | ~7.0M | Node yerleşik (yalnız düz v4) |
| nope-id `uuid()` (v4) | **~32.6M** | 🥇 en hızlı saf-JS v4 |
| `@lukeed/uuid` `v4()` | ~6.9M | optimize saf-JS v4 |
| `uuid` package `v4()` | ~5.8M | |
| nope-id `uuidv7()` | ~12.4M | **`uuid` paketinin v7'sinin ~21x'i** |
| `uuid` package `v7()` | ~587K | |
<!-- bench:uuid-table:end -->

**Dürüst yaklaşım:** nope-id'in `uuid()`'i her CSPRNG yenilemesinde 1820 v4 UUID'i önceden formatlıyor, böylece her çağrı sadece bir `substring()`. Native `crypto.randomUUID()` de rastgeleliğini toplu alıyor, ama her çağrıda UUID'i küçük hex parçalarından birleştiriyor; bu yüzden UUID gerçekten kullanıldığında `uuid()` birkaç kat daha hızlı. (Benchmark üretilen her ID'yi saklar. Sonuçları atan bir döngüde V8 string'i oluşturmayı atlayabilir ve native olduğundan çok daha hızlı görünür.) Eğer tek ihtiyacınız düz bir v4 UUID ise ve bağımlılık istemiyorsanız stdlib işinizi görür: saniyede milyonlarca UUID çoğu uygulamaya yeter. Ama nope-id'i zaten başka bir şey için kullanıyorsanız (UUIDv7, ULID, Snowflake, ObjectId, Sqids, typed ID'ler, nanoid tarzı kısa ID'ler ya da sadece nanoid'den hızlı URL-safe ID'ler), native'e başvurmaya gerek yok; `uuid()` daha hızlı, dual-module ve zero-dependency.

### `ulid` paketine karşı ULID (sortable)

ULID'ler UUID'lere çekici bir alternatiftir: **lexicographic olarak sıralanabilir**, kompakt **26 karakter** (UUID'in 36'sına karşı), Crockford base32 (URL-safe, case-insensitive), 128-bit ve UUID-uyumlu, aynı milisaniyeyi doğru işleyen monotonik bir seçenekle. Rastgele UUID v4'ün aksine, zaman prefix'leri veritabanı indekslerinin parçalanmasını önler.

nope-id spec-uyumlu bir `ulid()` plus izole bir `monotonicFactory()` sunar. `ulid` paketi ile aynı 26-karakter formatı, ikisi de crypto-backed:

<!-- bench:ulid-table:start -->
| Üretici | op/sn |
|---|---|
| nope-id `ulid()` | **~12.3M** |
| `ulid` package | ~42K |
| nope-id `monotonicFactory()` | **~14.5M** |
| `ulid` package (monotonic) | ~2.2M |
<!-- bench:ulid-table:end -->

nope-id, düz `ulid()` için çok daha hızlıdır çünkü rastgele kısmı havuzlanmış, önceden encode edilmiş bir string'den gelir (tek bir CSPRNG dolumu 3072 ID'ye yeter), oysa `ulid` paketi karakter başına randomness alır. Her ikisinden de timestamp'i `decodeTime()` ile çözün. (`ulid` paketi de zero-dependency'dir.)

### Sortable head-to-head: `sparkid` vs nope-id `sortableId()`

İkisi de CSPRNG-tabanlı, zaman-sıralı + monotonik üreteç ve mimari olarak benzer (önceden çevrilmiş random-byte havuzu, lookup tablosu, cached prefix string). Varsayılan ayarları farklı: sparkid 21-karakter Base58, nope-id `sortableId()` 22-karakter Crockford Base32 (22 güçlü monotonik garantiyi sağlam tutacak güvenli minimum). Yani bu strict format-aynı değil, doğal varsayılan ayarlar karşılaştırması.

<!-- bench:sortable-table:start -->
| Üretici | op/sn |
|---|---|
| nope-id `sortableId()` (22-char Crockford) | **~13.5M** |
| `sparkid` (21-char Base58) | ~9.9M |
<!-- bench:sortable-table:end -->

### Hız vs entropi: her kütüphane nerede duruyor

Bir id üreteci için iki şey önemlidir: **hız** ve **entropi**, her id'nin taşıdığı gerçek randomness miktarı (tahmin edilmeye karşı güvenliği). Hepsi iyi kütüphanelerdir; tablo her birinin uzunluğun yapılandırılabilir olduğu 21 karakterde ölçülen trade-off'unu gösterir:

<!-- bench:speed-vs-entropy-table:start -->
| Üretici | op/sn | entropi / id | rastgelelik kaynağı |
|---|---|---|---|
| **nope-id `nopeid()`** | **~58.4M** | **~126 bit (64-karakter URL-safe)** | **CSPRNG** |
| `uid/secure` | ~6.5M | ~84 bit (16-karakter hex) | CSPRNG |
| nanoid | ~26.8M | ~126 bit (64-karakter URL-safe) | CSPRNG |
| `sparkid` | ~9.9M | ~76 bit rastgele (Base58, zaman-sıralı) | CSPRNG |
| `rndm` | ~2.8M | ~125 bit, ama öngörülebilir | `Math.random` (güvenli değil) |
| `secure-random-string` | ~501K | ~126 bit (base64, URL-safe değil) | CSPRNG |
| cuid2 `createId()` | ~6.2K | 24-karakter, hash-türevli | CSPRNG + SHA-3 |
<!-- bench:speed-vs-entropy-table:end -->

İki eksen olarak okuyun, **hız** ve **güvenlik**, diğer her kütüphane bunlardan birinde bir şey verir:

- **`uid/secure`** hızlıdır, ama daha küçük bir alfabe ile ödüllendirir: nope-id'in ~126'sına karşı 21-karakter id başına ~84 bit. Eşit güvenlik için `uid`'i uzatmanız gerekir, o noktada nope-id zaten bit başına önde.
- **`rndm`** da hızlıdır, ama `Math.random` üzerine kuruludur, dolayısıyla bit'leri öngörülebilir; kendi README'si onu "kriptografik olarak güvenli değil" olarak adlandırır.
- **`secure-random-string`** nope-id'in entropi'sine eşittir ama kabaca 100x daha yavaştır ve base64 (URL-safe değil) yayar.
- **cuid2** sertleştirilmiş, sharding-güvenli, hash-bazlı bir model için bilerek hız harcar.
- **`sparkid`** CSPRNG-tabanlı, zaman-sıralı, monotonik ve kendi alanında oldukça hızlı; 21 karakterin 8'ini Base58 zaman önekine harcıyor ve id başına ~76 bit tahmin edilemez rastgelelik bırakıyor (ULID seviyesi). **Id başına maksimum rastgelelik** istiyorsanız nope-id'in `nopeid()`'i aynı uzunlukta tam 126 biti korur. Özellikle **sortable + monotonik** ID istiyorsanız sparkid sağlam bir seçimdir; nope-id'in [`orderedId()`](#orderedid)'si aynı 21 karakterlik Base58 yapısında ve ID başına bir rastgele karakter daha taşır, `ulid()`/`monotonicFactory()` ise ULID uyumlu 26 karakterlik Crockford çıktı üretir.
- **nanoid** nope-id'in entropi'sine tam olarak eşittir (aynı 64-karakter alfabe); nope-id sadece varsayılan 21-karakter boyutta <!-- bench:basic-21-ratio:start -->~2.2x<!-- bench:basic-21-ratio:end --> daha hızlıdır.

nope-id **üçünü birden** sağlayan tek satırdır: karakter başına maksimum entropi (126 bit), gerçek bir CSPRNG ve en üst düzey hız. Tüm tasarım amacı budur, randomness'tan asla harcamadan hızlı olmak. (Tek ihtiyacınız 122 bitlik düz bir v4 UUID ise ve bağımlılık istemiyorsanız stdlib'deki `crypto.randomUUID()` işinizi görür.)

### Ekstra Özellikler Performansı

Bu özellikler nope-id'e özeldir (nanoid'de yoktur):

<!-- bench:extras-table:start -->
| Özellik | Performans |
|---------|-------------|
| `sortableId()` | ~13.5M op/sn |
| `prefixedId()` | ~44.5M op/sn |
| `uuid()` | ~31.9M op/sn |
| `slugId()` | ~20.7M op/sn |
| `shortId()` | ~26M op/sn |
| `isValid()` | ~18M op/sn |
| `uuidv7()` | ~12.4M op/sn |
| `ulid()` | ~12.2M op/sn |
| `monotonicFactory()` | ~14.6M op/sn |
| `snowflake` (factory) | ~4.1M op/sn |
| `objectId()` | ~14.6M op/sn |
| `sqids.encode()` | ~11.7M op/sn |
<!-- bench:extras-table:end -->

---

## Sorumluluk Reddi

nope-id kriptografik olarak güvenli random number generator'lar (Node.js'te `crypto.randomFillSync`, tarayıcıda `crypto.getRandomValues`) kullansa ve güvenlik best practice'lerini uygulasa da, **hiçbir yazılım %100 randomness veya mutlak güvenlik garanti edemez**. Randomness kalitesi nihai olarak işletim sisteminin entropy kaynağına bağlıdır.

Aşırı yüksek güvenlik uygulamaları için (örn. kriptografik anahtarlar, uzun-vadeli sırlar), resmi güvenlik denetimleri geçmiş özel kriptografik kütüphaneleri değerlendirin.

nope-id "olduğu gibi" hiçbir garanti olmaksızın sağlanmıştır. Spesifik güvenlik gereksinimlerinizi karşılayıp karşılamadığını her zaman değerlendirin.

---

## Lisans

MIT
