// src/composables/useCrypto.ts
// Wrapper WebCrypto compatible con navegador para cifrar/descifrar RSA-OAEP
// Inspirado en tu encrypter.ts (node:crypto), adaptado para WebCrypto. :contentReference[oaicite:3]{index=3}

function pemToArrayBuffer(pem: string): ArrayBuffer {
  const b64 = pem.replace(/-----(BEGIN|END) (RSA )?(PUBLIC|PRIVATE) KEY-----/g, '').replace(/\s+/g, '')
  const binary = atob(b64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes.buffer
}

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
  const pkcs8 = pemToArrayBuffer(pem)
  return crypto.subtle.importKey(
    'pkcs8',
    pkcs8,
    { name: 'RSA-OAEP', hash: 'SHA-256' },
    true,
    ['decrypt']
  )
}

export async function encryptWithPublicKey(publicKeyPem: string, plaintext: string): Promise<string> {
  const pub = await importPublicKey(publicKeyPem)
  const enc = new TextEncoder().encode(plaintext)
  const cipher = await crypto.subtle.encrypt({ name: 'RSA-OAEP' }, pub, enc)
  // base64
  const bytes = new Uint8Array(cipher)
  let b64 = ''
  for (let i = 0; i < bytes.length; i++) b64 += String.fromCharCode(bytes[i])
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
