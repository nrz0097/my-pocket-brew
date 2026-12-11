export interface ParsedTakaran {
  /** True when a positive numeric quantity was found and can be scaled proportionally */
  scalable: boolean
  /** Original numeric value (> 0 when scalable) */
  value: number
  /** Text preceding the number */
  prefix: string
  /** Text following the number, preserving original spacing (e.g. " gr", " ml", " ml/gr") */
  suffix: string
  /** Trimmed unit label for inline input display (e.g. "gr", "ml", "pcs") */
  unit: string
  /** Whether the original number used a comma as decimal separator */
  usesComma: boolean
  /** Original raw takaran string */
  raw: string
}

const TAKARAN_NUMBER_REGEX = /^([^0-9]*?)(\d+(?:[.,]\d+)?)(.*)$/

/**
 * Parse a recipe measurement string such as "9 gr", "48 ml", "10 ml/gr", or "15,5 gr"
 * into its numeric value and surrounding unit text.
 */
export function parseTakaran(takaran: string): ParsedTakaran {
  const raw = takaran ?? ''
  const trimmed = raw.trim()
  if (!trimmed) {
    return {
      scalable: false,
      value: 0,
      prefix: '',
      suffix: '',
      unit: '',
      usesComma: false,
      raw,
    }
  }

  const match = TAKARAN_NUMBER_REGEX.exec(trimmed)
  if (!match) {
    return {
      scalable: false,
      value: 0,
      prefix: '',
      suffix: '',
      unit: '',
      usesComma: false,
      raw,
    }
  }

  const [, prefix, numStr, suffix] = match
  const normalized = numStr.replace(',', '.')
  const value = Number.parseFloat(normalized)

  if (!Number.isFinite(value) || value <= 0) {
    return {
      scalable: false,
      value: 0,
      prefix: '',
      suffix: '',
      unit: '',
      usesComma: false,
      raw,
    }
  }

  return {
    scalable: true,
    value,
    prefix,
    suffix,
    unit: suffix.trim(),
    usesComma: numStr.includes(','),
    raw,
  }
}

/**
 * Format a scaled numeric amount cleanly for baristas:
 * - Values < 1 keep up to 2 decimal places (e.g. 0.25, 0.5)
 * - Values >= 1 keep up to 1 decimal place (e.g. 53.3, 10)
 * - Trailing zeros are removed
 */
export function formatAngkaTakaran(value: number, usesComma = false): string {
  if (!Number.isFinite(value) || value <= 0) return '0'
  const decimals = value < 1 ? 2 : 1
  const rounded = Number(value.toFixed(decimals))
  const text = String(rounded)
  return usesComma ? text.replace('.', ',') : text
}

/**
 * Compute and format the scaled takaran string given a parsed original takaran and scale factor.
 */
export function formatScaledTakaran(parsed: ParsedTakaran, scaleFactor: number): string {
  if (!parsed.scalable) {
    return parsed.raw || '-'
  }
  const scaled = parsed.value * scaleFactor
  return `${parsed.prefix}${formatAngkaTakaran(scaled, parsed.usesComma)}${parsed.suffix}`
}

/**
 * Parse a user-entered numeric string (accepting "." or "," as decimal separator).
 * Returns null if empty, non-numeric, or <= 0.
 */
export function parseInputAngka(raw: string): number | null {
  const cleaned = raw.trim().replace(',', '.')
  if (!cleaned) return null
  const num = Number(cleaned)
  if (!Number.isFinite(num) || num <= 0) return null
  return num
}

/**
 * Format the scale multiplier badge (e.g. "0.5×", "1.11×", "2×").
 */
export function formatSkalaBadge(scaleFactor: number): string {
  if (!Number.isFinite(scaleFactor) || scaleFactor <= 0) return '1×'
  const rounded = Number(scaleFactor.toFixed(2))
  return `${rounded}×`
}
