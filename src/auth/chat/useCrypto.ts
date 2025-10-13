// Utilidades RSA WebCrypto con soporte para:
// - PUBLIC KEY (SPKI)
// - PRIVATE KEY (PKCS#8)
// - RSA PRIVATE KEY (PKCS#1) ← se envuelve a PKCS#8 en memoria

// ---------- helpers de PEM ↔ ArrayBuffer ----------
function pemToArrayBuffer(pem: string): ArrayBuffer {
  const b64 = pem.replace(/-----(BEGIN|END) (RSA )?(PUBLIC|PRIVATE) KEY-----/g, '').replace(/\s+/g, '')
  const bin = atob(b64)
  const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  return bytes.buffer
}

// DER length encoder (definite, short/long form)
function encodeDerLength(len: number): Uint8Array {
  if (len < 0x80) return new Uint8Array([len])
  const bytes: number[] = []
  let tmp = len
  while (tmp > 0) { bytes.unshift(tmp & 0xff); tmp >>= 8 }
  return new Uint8Array([0x80 | bytes.length, ...bytes])
}

// Envuelve un RSAPrivateKey (PKCS#1 DER) dentro de un PrivateKeyInfo (PKCS#8 DER)
function wrapPkcs1ToPkcs8(pkcs1Der: Uint8Array): ArrayBuffer {
  // AlgorithmIdentifier for rsaEncryption: 1.2.840.113549.1.1.1 → 06 09 2A 86 48 86 F7 0D 01 01 01, NULL → 05 00
  const algId = new Uint8Array([0x30, 0x0d, 0x06, 0x09, 0x2a, 0x86, 0x48, 0x86, 0xf7, 0x0d, 0x01, 0x01, 0x01, 0x05, 0x00])

  const version = new Uint8Array([0x02, 0x01, 0x00]) // INTEGER 0
  const pkOctet = new Uint8Array([0x04, ...Array.from(encodeDerLength(pkcs1Der.length)), ...pkcs1Der]) // OCTET STRING

  const seqInnerLen = version.length + algId.length + pkOctet.length
  const seq = new Uint8Array([0x30, ...Array.from(encodeDerLength(seqInnerLen)), ...version, ...algId, ...pkOctet])
  return seq.buffer
}

// ---------- import/export ----------
export async function importPublicKey(pem: string): Promise<CryptoKey> {
  const spki = pemToArrayBuffer(pem)
  return crypto.subtle.importKey(
    'spki',
    spki,
    { name: 'RSA-OAEP', hash: 'SHA-256' },
    true,
    ['encrypt']
  )
}

export async function importPrivateKey(pem: string): Promise<CryptoKey> {
  const isPkcs1 = /BEGIN RSA PRIVATE KEY/.test(pem)
  let der = new Uint8Array(pemToArrayBuffer(pem))
  if (isPkcs1) {
    // envolver PKCS#1 → PKCS#8
    der = new Uint8Array(wrapPkcs1ToPkcs8(der))
  }
  return crypto.subtle.importKey(
    'pkcs8',
    der,
    { name: 'RSA-OAEP', hash: 'SHA-256' },
    true,
    ['decrypt']
  )
}

export async function exportPublicKeyPem(publicKey: CryptoKey): Promise<string> {
  const spki = await crypto.subtle.exportKey('spki', publicKey)
  const b64 = btoa(String.fromCharCode(...new Uint8Array(spki)))
  const body = b64.match(/.{1,64}/g)?.join('\n') ?? b64
  return `-----BEGIN PUBLIC KEY-----\n${body}\n-----END PUBLIC KEY-----`
}

export async function exportPrivateKeyPem(privateKey: CryptoKey): Promise<string> {
  const pkcs8 = await crypto.subtle.exportKey('pkcs8', privateKey)
  const b64 = btoa(String.fromCharCode(...new Uint8Array(pkcs8)))
  const body = b64.match(/.{1,64}/g)?.join('\n') ?? b64
  return `-----BEGIN PRIVATE KEY-----\n${body}\n-----END PRIVATE KEY-----`
}

// ---------- cifrado/descifrado ----------
export async function encryptWithPublicKey(publicKeyPem: string, plaintext: string): Promise<string> {
  const pub = await importPublicKey(publicKeyPem)
  const enc = new TextEncoder().encode(plaintext)
  const cipher = await crypto.subtle.encrypt({ name: 'RSA-OAEP' }, pub, enc)
  const bytes = new Uint8Array(cipher)
  let b64 = ''
  for (let i = 0; i < bytes.length; i++) b64 += String.fromCharCode(bytes[i] || 0)
  return btoa(b64)
}

export async function decryptWithPrivateKey(privateKeyPem: string, b64cipher: string): Promise<string> {
  const priv = await importPrivateKey(privateKeyPem)
  const bin = atob(b64cipher)
  const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  const plainBuf = await crypto.subtle.decrypt({ name: 'RSA-OAEP' }, priv, bytes)
  return new TextDecoder().decode(plainBuf)
}

// ---------- generación y “bootstrap” local ----------
export async function generateRsaKeyPair(): Promise<CryptoKeyPair> {
  return crypto.subtle.generateKey(
    { name: 'RSA-OAEP', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' },
    true,
    ['encrypt', 'decrypt']
  )
}

/**
 * Asegura que el cliente tenga un par de claves listo:
 * 1) Si existen en .env (PUBLIC_KEY_RSA/PRIVATE_KEY_RSA), las usa.
 * 2) Si no, genera un par, lo guarda en localStorage y loguea la pública (para copiar/compartir).
 */
export async function ensureMyKeyPair() {
  // ⬅️ usar las variables con prefijo VITE_
  const envPriv = (import.meta.env.VITE_PRIVATE_KEY_RSA as string | undefined) || null
  const envPub = (import.meta.env.VITE_PUBLIC_KEY_RSA as string | undefined) || null

  if (envPriv && envPub) {
    localStorage.setItem('myPrivateKeyPem', envPriv)
    localStorage.setItem('myPublicKeyPem', envPub)
    return { privatePem: envPriv, publicPem: envPub }
  }

  // intenta recuperar de localStorage
  let priv = localStorage.getItem('myPrivateKeyPem')
  let pub = localStorage.getItem('myPublicKeyPem')
  if (priv && pub) return { privatePem: priv, publicPem: pub }

  // genera nuevo par
  const pair = await generateRsaKeyPair()
  pub = await exportPublicKeyPem(pair.publicKey)
  priv = await exportPrivateKeyPem(pair.privateKey)
  localStorage.setItem('myPublicKeyPem', pub)
  localStorage.setItem('myPrivateKeyPem', priv)
  console.info('[crypto] Generated key pair. Public key PEM:\n', pub)
  return { privatePem: priv, publicPem: pub }
}