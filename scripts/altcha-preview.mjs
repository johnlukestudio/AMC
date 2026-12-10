/**
 * Local preview of the ALTCHA check in public/forms/send.php.
 * The key is a stand-in. Production derives its key from the SMTP password.
 * This file never sends mail and is not a production secret.
 */
import { createHash, createHmac, randomBytes, randomInt } from "node:crypto"

export const PREVIEW_ALTCHA_KEY = createHash("sha256")
  .update("amc-altcha-v1\0local-preview")
  .digest("hex")

const seen = new Set()

export function createChallenge(key, ttlSeconds = 600, maxnumber = 25000) {
  const expires = Math.floor(Date.now() / 1000) + ttlSeconds
  const salt = `${randomBytes(12).toString("hex")}?expires=${expires}&`
  const number = randomInt(1, maxnumber + 1)
  const challenge = createHash("sha256").update(salt + number).digest("hex")
  const signature = createHmac("sha256", key).update(challenge).digest("hex")
  return { algorithm: "SHA-256", challenge, maxnumber, salt, signature }
}

export function verifyPayload(payloadB64, key) {
  if (!payloadB64 || !String(payloadB64).trim()) return "missing"
  let payload
  try {
    payload = JSON.parse(Buffer.from(String(payloadB64), "base64").toString("utf8"))
  } catch {
    return "invalid"
  }
  if (!payload || payload.algorithm !== "SHA-256") return "invalid"
  const number = payload.number
  if (!Number.isInteger(number) || number < 1) return "invalid"
  const salt = String(payload.salt || "")
  const challenge = String(payload.challenge || "")
  const signature = String(payload.signature || "")
  if (!salt || !challenge || !signature || salt.length > 200) return "invalid"
  const query = salt.includes("?") ? salt.slice(salt.indexOf("?") + 1) : ""
  const expires = Number(new URLSearchParams(query).get("expires") || 0)
  if (!expires) return "invalid"
  if (expires < Math.floor(Date.now() / 1000)) return "expired"
  const expect = createHash("sha256").update(salt + number).digest("hex")
  if (expect !== challenge) return "invalid"
  const expectSig = createHmac("sha256", key).update(challenge).digest("hex")
  if (expectSig !== signature) return "invalid"
  if (seen.has(signature)) return "replay"
  seen.add(signature)
  return ""
}
