export async function request(url, options = {}) {
  const response = await fetch(url, options)

  let data = null
  const text = await response.text()
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = text
    }
  }

  if (!response.ok) {
    const message =
      (data && (data.message || data.detail || data.error)) ||
      `Verzoek mislukt (${response.status})`
    const error = new Error(message)
    error.status = response.status
    throw error
  }

  return data
}
