import test from "node:test"
import assert from "node:assert/strict"
import { createHmac } from "node:crypto"

import {
  checkRateLimit,
  isValidBrazilianPhone,
  isValidEmail,
  isValidEthereumAddress,
  sanitizeObject,
  validateJWT,
} from "./security-utils.ts"

function base64UrlEncode(value: string): string {
  return Buffer.from(value, "utf8").toString("base64url")
}

function createHS256Token(payload: Record<string, unknown>, secret: string): string {
  const header = { alg: "HS256", typ: "JWT" }
  const encodedHeader = base64UrlEncode(JSON.stringify(header))
  const encodedPayload = base64UrlEncode(JSON.stringify(payload))
  const content = `${encodedHeader}.${encodedPayload}`
  const signature = createHmac("sha256", secret).update(content).digest("base64url")
  return `${content}.${signature}`
}

test("isValidEthereumAddress", () => {
  assert.equal(isValidEthereumAddress("0x742d35Cc6634C0532925a3b844Bc454e4438f44e"), true)
  assert.equal(isValidEthereumAddress("0x123"), false)
})

test("isValidEmail", () => {
  assert.equal(isValidEmail("user@example.com"), true)
  assert.equal(isValidEmail("user.example.com"), false)
})

test("isValidBrazilianPhone", () => {
  assert.equal(isValidBrazilianPhone("11987654321"), true)
  assert.equal(isValidBrazilianPhone("(11) 98765-4321"), true)
  assert.equal(isValidBrazilianPhone("9999"), false)
})

test("checkRateLimit", async () => {
  const id = `test-${Date.now()}`
  assert.equal(checkRateLimit(id, 2, 20), true)
  assert.equal(checkRateLimit(id, 2, 20), true)
  assert.equal(checkRateLimit(id, 2, 20), false)

  await new Promise((resolve) => setTimeout(resolve, 25))
  assert.equal(checkRateLimit(id, 2, 20), true)
})

test("sanitizeObject mantém estrutura no server", () => {
  const sanitized = sanitizeObject({
    name: "<b>Alice</b>",
    nested: { note: "<script>alert(1)</script>" },
  })

  assert.equal(sanitized.name, "<b>Alice</b>")
  assert.equal(sanitized.nested.note, "<script>alert(1)</script>")
})

test("validateJWT aceita token válido com issuer/audience", async () => {
  const secret = "super-secret"
  const now = Math.floor(Date.now() / 1000)
  const token = createHS256Token(
    {
      sub: "user-1",
      iss: "loyalty-crypto",
      aud: "web-app",
      exp: now + 120,
    },
    secret,
  )

  const result = await validateJWT(token, secret, {
    issuer: "loyalty-crypto",
    audience: "web-app",
  })

  assert.equal(result.valid, true)
  assert.equal(result.payload?.sub, "user-1")
})

test("validateJWT rejeita token com segredo inválido", async () => {
  const token = createHS256Token({ exp: Math.floor(Date.now() / 1000) + 120 }, "secret-a")
  const result = await validateJWT(token, "secret-b")
  assert.equal(result.valid, false)
})

test("validateJWT rejeita token expirado", async () => {
  const secret = "secret-expired"
  const token = createHS256Token({ exp: Math.floor(Date.now() / 1000) - 10 }, secret)
  const result = await validateJWT(token, secret)
  assert.equal(result.valid, false)
})
