import { useEffect, useState } from 'react'
import { requestNonce, sendLogin, sha256 } from './api.js'

const NONCE_ERROR = { success: false, message: 'Could not get a nonce from the server.' }

function LoginForm() {
  const [login, setLogin] = useState('')
  const [password, setPassword] = useState('')
  const [nonce, setNonce] = useState('')
  const [errors, setErrors] = useState({ login: false, password: false })
  const [result, setResult] = useState(null) // { success, message } or null
  const [sending, setSending] = useState(false)

  // 0. Ask the server for a nonce when the form appears.
  useEffect(() => {
    const controller = new AbortController()
    requestNonce(controller.signal)
      .then(setNonce)
      .catch(err => {
        if (err.name !== 'AbortError') setResult(NONCE_ERROR)
      })
    return () => controller.abort()
  }, [])

  // A new nonce after each attempt: the server spends the old one every time
  async function reloadNonce() {
    setNonce('')
    try {
      setNonce(await requestNonce())
    } catch {
      setResult(NONCE_ERROR)
    }
  }

  async function handleSubmit(e) {
    e.preventDefault() // don't reload the page

    // 1-2. Take values and check they are not empty
    const trimmedLogin = login.trim()
    const newErrors = { login: trimmedLogin === '', password: password === '' }
    setErrors(newErrors)
    if (newErrors.login || newErrors.password) {
      return
    }
    if (!nonce) {
      setResult({ success: false, message: 'No nonce yet. Try again.' })
      return
    }

    setSending(true)
    try {
      // 3. Response = SHA-256( SHA-256(password) + nonce ).
      //    The password itself never leaves the browser.
      const response = await sha256(await sha256(password) + nonce)
      console.log({ login: trimmedLogin, response })

      // 4. Send to the server
      setResult(await sendLogin(trimmedLogin, response))
    } catch {
      setResult({ success: false, message: 'Server error.' })
    } finally {
      setPassword('')
      setSending(false)
      reloadNonce()
    }
  }

  return (
    <div className="row g-0 min-vh-100 justify-content-center align-items-md-center">
      <div className="col-12 col-md-6 col-lg-4 bg-dark text-white p-4 p-md-5 d-flex flex-column justify-content-center">
        <form onSubmit={handleSubmit} noValidate>

          <div className="row mb-3">
            <label htmlFor="login" className="col-12 col-md-4 col-form-label">Login</label>
            <div className="col-12 col-md-8">
              <input
                type="text"
                id="login"
                className={'form-control' + (errors.login ? ' is-invalid' : '')}
                value={login}
                onChange={e => {
                  setLogin(e.target.value)
                  setErrors({ ...errors, login: false }) // remove red error when user types
                }}
              />
              <div className="invalid-feedback">Please enter your login.</div>
            </div>
          </div>

          <div className="row mb-3">
            <label htmlFor="password" className="col-12 col-md-4 col-form-label">Password</label>
            <div className="col-12 col-md-8">
              <input
                type="password"
                id="password"
                className={'form-control' + (errors.password ? ' is-invalid' : '')}
                value={password}
                onChange={e => {
                  setPassword(e.target.value)
                  setErrors({ ...errors, password: false })
                }}
              />
              <div className="invalid-feedback">Please enter your password.</div>
            </div>
          </div>

          <div className="row mb-4">
            <label htmlFor="nonce" className="col-12 col-md-4 col-form-label">Nonce</label>
            <div className="col-12 col-md-8">
              <input type="text" id="nonce" className="form-control" value={nonce} disabled />
            </div>
          </div>

          <button type="submit" className="btn btn-light w-100" disabled={sending}>
            {sending ? 'Sending…' : 'Send'}
          </button>

          {result && (
            <div
              className={'alert mt-3 mb-0 ' + (result.success ? 'alert-success' : 'alert-danger')}
              role="alert"
            >
              {result.message}
            </div>
          )}

        </form>
      </div>
    </div>
  )
}

export default LoginForm
