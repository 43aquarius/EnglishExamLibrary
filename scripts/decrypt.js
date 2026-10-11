// 解密 NanguaEnglish 的 catalog.json / papers/*.json
// AES-256-GCM + PBKDF2-SHA-256 (150000 iterations)
// additionalData = resourcePath (e.g. "./data/catalog.json")

const fs = require('fs');
const crypto = require('crypto');

const PASSPHRASE = 'zyy20269';
const ITERATIONS = 150000;
const KEY_LENGTH = 32; // 256 bits
const ALGO = 'aes-256-gcm';

function b64ToBuf(b64) {
  return Buffer.from(b64, 'base64');
}

function deriveKey(salt) {
  return crypto.pbkdf2Sync(PASSPHRASE, salt, ITERATIONS, KEY_LENGTH, 'sha256');
}

function decrypt(envelope, resourcePath) {
  const salt = b64ToBuf(envelope.salt);
  const iv = b64ToBuf(envelope.iv);
  const dataWithTag = b64ToBuf(envelope.data);

  // AES-GCM: ciphertext || tag (last 16 bytes)
  const tag = dataWithTag.slice(dataWithTag.length - 16);
  const ciphertext = dataWithTag.slice(0, dataWithTag.length - 16);

  const key = deriveKey(salt);

  const decipher = crypto.createDecipheriv(ALGO, key, iv);
  decipher.setAuthTag(tag);
  // additionalData = resourcePath (normalized like the JS code)
  // JS: String(path).split('\\').join('/').replace(/^\.\//, '').replace(/^\/+/, '')
  const aad = String(resourcePath)
    .split('\\')
    .join('/')
    .replace(/^\.\//, '')
    .replace(/^\/+/, '');
  decipher.setAAD(Buffer.from(aad, 'utf8'));

  let decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  return JSON.parse(decrypted.toString('utf8'));
}

// 测试：解密 catalog.json
const file = process.argv[2] || '/tmp/catalog.json';
const resourcePath = process.argv[3] || './data/catalog.json';

const envelope = JSON.parse(fs.readFileSync(file, 'utf8'));
console.log('Envelope keys:', Object.keys(envelope));
console.log('alg:', envelope.alg, 'kdf:', envelope.kdf, 'iterations:', envelope.iterations);

try {
  const data = decrypt(envelope, resourcePath);
  console.log('Decrypted successfully!');
  console.log('Type:', Array.isArray(data) ? 'array' : typeof data);
  console.log('Length:', Array.isArray(data) ? data.length : Object.keys(data).length);
  console.log('Sample:', JSON.stringify(data.slice ? data.slice(0, 2) : Object.keys(data).slice(0, 5), null, 2));
} catch (e) {
  console.error('Decryption failed:', e.message);
}
