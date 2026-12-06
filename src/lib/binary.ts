/**
 * Binary encode/decode utilities for secure document transmission.
 *
 * Security layer:
 *   photo → binary string → XOR encrypt → transmit → XOR decrypt → binary string → photo
 *   On return: verified photo + encrypted verification code → binary → photo
 */

/**
 * XOR encryption key for binary photo/face data.
 * MUST be set via AURU_XOR_KEY environment variable in production.
 * No default — forces explicit configuration.
 */
const XOR_KEY = process.env.AURU_XOR_KEY!

if (!XOR_KEY) {
  throw new Error(
    'AURU_XOR_KEY environment variable is required. Set a strong random key for production.'
  )
}

/**
 * Convert a File to a binary string (0s and 1s).
 */
export async function fileToBinary(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer()
  const bytes = new Uint8Array(arrayBuffer)
  let binary = ''
  for (let i = 0; i < bytes.length; i++) {
    binary += bytes[i].toString(2).padStart(8, '0')
  }
  return binary
}

/**
 * Convert a binary string (0s and 1s) back to a blob URL for display.
 */
export function binaryToBlobUrl(binary: string, mimeType: string): string {
  const byteCount = binary.length / 8
  const bytes = new Uint8Array(byteCount)
  for (let i = 0; i < byteCount; i++) {
    bytes[i] = parseInt(binary.substring(i * 8, i * 8 + 8), 2)
  }
  const blob = new Blob([bytes], { type: mimeType })
  return URL.createObjectURL(blob)
}

/**
 * XOR "encrypt" a binary string with a repeating key.
 * The key itself is converted to binary and XORed bit-by-bit.
 */
export function encryptBinary(binary: string, key: string = XOR_KEY): string {
  const keyBinary = key
    .split('')
    .map((c) => c.charCodeAt(0).toString(2).padStart(8, '0'))
    .join('')
  let result = ''
  for (let i = 0; i < binary.length; i++) {
    const b = binary[i] === '1' ? 1 : 0
    const k = keyBinary[i % keyBinary.length] === '1' ? 1 : 0
    result += (b ^ k).toString()
  }
  return result
}

/**
 * XOR decrypt — same operation as encrypt since XOR is symmetric.
 */
export function decryptBinary(encrypted: string, key: string = XOR_KEY): string {
  return encryptBinary(encrypted, key)
}

/**
 * Generate a cryptographically secure random verification code (e.g. "01100101").
 * Uses crypto.getRandomValues() instead of Math.random() for security.
 */
export function generateVerificationCode(length: number = 8): string {
  const bits: string[] = []
  const randomValues = new Uint8Array(length)
  crypto.getRandomValues(randomValues)
  for (let i = 0; i < length; i++) {
    bits.push(randomValues[i] < 128 ? '0' : '1')
  }
  return bits.join('')
}

/**
 * Embed a verification code into binary data by XORing a header block.
 * Returns binary string with code embedded at the start (fixed 32-bit header).
 */
export function embedVerificationCode(
  binary: string,
  code: string
): string {
  const codeBinary = code
    .split('')
    .map((c) => c.charCodeAt(0).toString(2).padStart(8, '0'))
    .join('')
  // 32-bit header: code length (8 bits) + code bits padded to 24 bits
  const header = codeBinary.padStart(32, '0')
  return header + binary
}

/**
 * Extract verification code from binary data (first 32 bits).
 */
export function extractVerificationCode(binary: string): {
  code: string
  payload: string
} {
  const header = binary.substring(0, 32)
  const payload = binary.substring(32)
  // Decode header: first 8 bits = length, rest = code bits
  let code = ''
  for (let i = 0; i < header.length; i += 8) {
    const byte = header.substring(i, i + 8)
    if (byte === '00000000') break
    code += String.fromCharCode(parseInt(byte, 2))
  }
  return { code, payload }
}
