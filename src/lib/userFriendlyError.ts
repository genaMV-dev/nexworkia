import axios from 'axios'

function getServerMessage(data: unknown): string {
  if (typeof data === 'string') return data
  if (!data || typeof data !== 'object') return ''

  if ('message' in data && typeof data.message === 'string') {
    return data.message
  }

  if ('message' in data && Array.isArray(data.message)) {
    return data.message.join(' ')
  }

  if ('error' in data && typeof data.error === 'string') {
    return data.error
  }

  return ''
}

export function getUserFriendlyError(
  error: unknown,
  fallback: string,
): string {
  if (!axios.isAxiosError(error)) return fallback

  const status = error.response?.status
  const serverMessage = getServerMessage(error.response?.data).toLowerCase()

  if (!error.response) {
    return 'Unable to connect. Check your internet connection and try again.'
  }

  if (
    status === 401 &&
    /(invalid credentials|incorrect password|invalid password|email or password)/i.test(
      serverMessage,
    )
  ) {
    return 'The email or password is incorrect. Check your details and try again.'
  }

  if (
    (status === 400 || status === 409 || status === 422) &&
    /(already exists|already registered|duplicate|email.*taken)/i.test(
      serverMessage,
    )
  ) {
    return 'An account with this email already exists. Try signing in instead.'
  }

  if (status === 401) {
    return 'Your session may have expired. Please sign in again and retry.'
  }

  if (status === 403) {
    return 'You do not have permission to do this. Please check your account access.'
  }

  if (status === 404) {
    return 'The requested information could not be found.'
  }

  if (status === 400 || status === 422) {
    return 'Some information is missing or invalid. Please review the fields and try again.'
  }

  if (status === 409) {
    return 'This change conflicts with existing information. Please review your details and try again.'
  }

  if (status === 429) {
    return 'There have been too many attempts. Please wait a moment and try again.'
  }

  if (status !== undefined && status >= 500) {
    return 'The service is temporarily unavailable. Please try again later.'
  }

  return fallback
}
