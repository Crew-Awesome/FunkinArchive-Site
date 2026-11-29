export function parseHttpUrl(value: string, maxLength = 2048): URL | null {
  if (!value || value.length > maxLength) return null
  try {
    const url = new URL(value)
    if ((url.protocol !== "http:" && url.protocol !== "https:") || url.username || url.password) return null
    return url
  } catch {
    return null
  }
}
