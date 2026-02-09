import DOMPurify from "dompurify"
import { createHmac, timingSafeEqual } from "node:crypto"

// Sanitiza strings para prevenir XSS
export function sanitizeInput(input: string): string {
  if (typeof window === "undefined") return input
  return DOMPurify.sanitize(input)
}

// Valida endereços de carteira Ethereum
export function isValidEthereumAddress(address: string): boolean {
  return /^0x[a-fA-F0-9]{40}$/.test(address)
}

// Valida emails
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

// Valida números de telefone brasileiros
export function isValidBrazilianPhone(phone: string): boolean {
  // Remove caracteres não numéricos
  const numericPhone = phone.replace(/\D/g, "")
  // Verifica se tem entre 10 e 11 dígitos (com ou sem DDD)
  return /^(?:\d{10,11})$/.test(numericPhone)
}

// Gera um nonce aleatório para proteção CSRF
export function generateNonce(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
}

// Limita a taxa de requisições (rate limiting)
const requestCounts: Record<string, { count: number; timestamp: number }> = {}

export function checkRateLimit(identifier: string, limit = 5, timeWindowMs = 60000): boolean {
  const now = Date.now()

  if (!requestCounts[identifier]) {
    requestCounts[identifier] = { count: 1, timestamp: now }
    return true
  }

  const record = requestCounts[identifier]

  // Resetar contador se estiver fora da janela de tempo
  if (now - record.timestamp > timeWindowMs) {
    record.count = 1
    record.timestamp = now
    return true
  }

  // Verificar se excedeu o limite
  if (record.count >= limit) {
    return false
  }

  // Incrementar contador
  record.count++
  return true
}

export interface JWTValidationOptions {
  issuer?: string
  audience?: string | string[]
  clockToleranceSec?: number
}

interface JwtHeader {
  alg?: string
  typ?: string
}

interface JwtPayload {
  exp?: number
  iss?: string
  aud?: string | string[]
  [key: string]: unknown
}

function decodeBase64Url(input: string): string {
  const normalized = input.replace(/-/g, "+").replace(/_/g, "/")
  const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4)
  return Buffer.from(padded, "base64").toString("utf8")
}

function parseJwtPart<T>(encodedPart: string): T | null {
  try {
    return JSON.parse(decodeBase64Url(encodedPart)) as T
  } catch {
    return null
  }
}

function hasExpectedAudience(tokenAudience: string | string[] | undefined, expected: string | string[]): boolean {
  if (!tokenAudience) return false
  const expectedList = Array.isArray(expected) ? expected : [expected]
  const tokenList = Array.isArray(tokenAudience) ? tokenAudience : [tokenAudience]
  return expectedList.some((aud) => tokenList.includes(aud))
}

// Função para validar tokens JWT com verificação criptográfica HS256
export async function validateJWT(
  token: string,
  secret: string,
  options: JWTValidationOptions = {},
): Promise<{ valid: boolean; payload?: JwtPayload }> {
  try {
    if (!token || !secret) return { valid: false }

    // Evita validação de segredo compartilhado no cliente
    if (typeof window !== "undefined") return { valid: false }

    const parts = token.split(".")
    if (parts.length !== 3) return { valid: false }

    const [encodedHeader, encodedPayload, encodedSignature] = parts
    const header = parseJwtPart<JwtHeader>(encodedHeader)
    const payload = parseJwtPart<JwtPayload>(encodedPayload)

    if (!header || !payload || header.alg !== "HS256") return { valid: false }

    const content = `${encodedHeader}.${encodedPayload}`
    const expectedSignature = createHmac("sha256", secret).update(content).digest("base64url")

    const providedSignatureBuffer = Buffer.from(encodedSignature)
    const expectedSignatureBuffer = Buffer.from(expectedSignature)

    if (
      providedSignatureBuffer.length !== expectedSignatureBuffer.length ||
      !timingSafeEqual(providedSignatureBuffer, expectedSignatureBuffer)
    ) {
      return { valid: false }
    }

    const now = Math.floor(Date.now() / 1000)
    const clockTolerance = options.clockToleranceSec ?? 0

    if (typeof payload.exp === "number" && now > payload.exp + clockTolerance) {
      return { valid: false }
    }

    if (options.issuer && payload.iss !== options.issuer) {
      return { valid: false }
    }

    if (options.audience && !hasExpectedAudience(payload.aud, options.audience)) {
      return { valid: false }
    }

    return { valid: true, payload }
  } catch {
    return { valid: false }
  }
}

// Função para sanitizar objetos recursivamente
export function sanitizeObject<T extends Record<string, unknown>>(obj: T): T {
  const result = {} as T

  for (const key in obj) {
    if (typeof obj[key] === "string") {
      result[key] = sanitizeInput(obj[key] as string) as T[Extract<keyof T, string>]
    } else if (typeof obj[key] === "object" && obj[key] !== null) {
      result[key] = sanitizeObject(obj[key] as Record<string, unknown>) as T[Extract<keyof T, string>]
    } else {
      result[key] = obj[key] as T[Extract<keyof T, string>]
    }
  }

  return result
}
