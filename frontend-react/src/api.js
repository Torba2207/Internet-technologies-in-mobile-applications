// Talking to the PHP backend and hashing.

const API = '/backend/'

// SHA-256 of a string, as hex
export async function sha256(text) {
  const bytes = new TextEncoder().encode(text)
  const hash = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2, '0')).join('')
}

// Ask the server for a new one-time nonce
export async function requestNonce(signal) {
  const res = await fetch(API + 'nonce.php', { signal })
  if (!res.ok) {
    throw new Error('Could not get a nonce from the server.')
  }
  const data = await res.json()
  return data.nonce
}

// Send login + response. Returns { success, message }.
// The server answers 400/401 with JSON too, so read the body on any status.
export async function sendLogin(login, response) {
  const res = await fetch(API + 'login.php', {
    method: 'POST',
    // Form encoding, so PHP puts the fields into $_POST
    body: new URLSearchParams({ login, response }),
  })
  const data = await res.json().catch(() => null)
  return data ?? { success: false, message: 'Server error.' }
}
