export const PREVIEW_ALTCHA_KEY: string

export function createChallenge(
  key: string,
  ttlSeconds?: number,
  maxnumber?: number,
): {
  algorithm: string
  challenge: string
  maxnumber: number
  salt: string
  signature: string
}

export function verifyPayload(payloadB64: string, key: string): string
