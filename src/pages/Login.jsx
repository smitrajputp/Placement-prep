import React from 'react'
import { useNavigate } from 'react-router-dom'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const Login = () => {
  const navigate = useNavigate()
  const [state, setState] = React.useState('login')
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState('')
  const [success, setSuccess] = React.useState('')
  const [formData, setFormData] = React.useState({ name: '', email: '', password: '' })

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    if (error) setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)
    try {
      const endpoint = state === 'login' ? '/api/auth/login' : '/api/auth/register'
      const body = state === 'login'
        ? { email: formData.email, password: formData.password }
        : { name: formData.name, email: formData.email, password: formData.password }

      const res = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.errors?.[0]?.msg || data.message || 'Something went wrong.')
        return
      }

      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))
      setSuccess(data.message)
      setTimeout(() => navigate('/'), 800)
    } catch (err) {
      setError('Unable to connect to server. Make sure the backend is running.')
    } finally {
      setLoading(false)
    }
  }

  const switchState = () => {
    setState(prev => prev === 'login' ? 'register' : 'login')
    setError('')
    setSuccess('')
    setFormData({ name: '', email: '', password: '' })
  }

  return (
    <div className='flex justify-center items-center min-h-screen bg-gray-900'>
      <form onSubmit={handleSubmit} className="w-full sm:w-[350px] text-center bg-gray-900 rounded-2xl px-8">
        <h1 className="text-white text-3xl mt-10 font-medium">
          {state === 'login' ? 'Login' : 'Sign up'}
        </h1>
        <p className="text-gray-400 text-sm mt-2">
          {state === 'login' ? 'Please sign in to continue' : 'Create your account'}
        </p>

        {error && (
          <div className="mt-4 px-4 py-2.5 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm text-left">
            {error}
          </div>
        )}
        {success && (
          <div className="mt-4 px-4 py-2.5 bg-green-500/10 border border-green-500/30 rounded-xl text-green-400 text-sm text-left">
            {success}
          </div>
        )}

        {state !== 'login' && (
          <div className="flex items-center mt-6 w-full bg-white/5 ring-2 ring-white/10 focus-within:ring-indigo-500/60 h-12 rounded-full overflow-hidden pl-6 gap-2 transition-all">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="text-white/60 shrink-0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/></svg>
            <input type="text" name="name" placeholder="Full name" className="w-full bg-transparent text-white placeholder-white/40 border-none outline-none text-sm" value={formData.name} onChange={handleChange} required minLength={2} />
          </div>
        )}

        <div className="flex items-center w-full mt-4 bg-white/5 ring-2 ring-white/10 focus-within:ring-indigo-500/60 h-12 rounded-full overflow-hidden pl-6 gap-2 transition-all">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="text-white/60 shrink-0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"/><rect x="2" y="4" width="20" height="16" rx="2"/></svg>
          <input type="email" name="email" placeholder="Email address" className="w-full bg-transparent text-white placeholder-white/40 border-none outline-none text-sm" value={formData.email} onChange={handleChange} required />
        </div>

        <div className="flex items-center mt-4 w-full bg-white/5 ring-2 ring-white/10 focus-within:ring-indigo-500/60 h-12 rounded-full overflow-hidden pl-6 gap-2 transition-all">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="text-white/60 shrink-0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
          <input type="password" name="password" placeholder="Password" className="w-full bg-transparent text-white placeholder-white/40 border-none outline-none text-sm" value={formData.password} onChange={handleChange} required minLength={6} />
        </div>

        {state === 'login' && (
          <div className="mt-3 text-left">
            <button type="button" className="text-sm text-indigo-400 hover:underline">Forgot password?</button>
          </div>
        )}

        <button type="submit" disabled={loading} className="mt-4 w-full h-11 rounded-full text-white text-sm font-medium bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 disabled:cursor-not-allowed transition-all flex justify-center items-center gap-2">
          {loading ? (
            <>
              <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/></svg>
              {state === 'login' ? 'Signing in...' : 'Creating account...'}
            </>
          ) : (state === 'login' ? 'Login' : 'Sign up')}
        </button>

        <p onClick={switchState} className="text-gray-400 text-sm mt-3 mb-11 cursor-pointer">
          {state === 'login' ? "Don't have an account?" : 'Already have an account?'}
          <span className="text-indigo-400 hover:underline ml-1">click here</span>
        </p>
      </form>

      <div className='fixed inset-0 -z-10 pointer-events-none'>
        <div className='absolute left-1/2 top-20 -translate-x-1/2 w-[980px] h-[460px] bg-gradient-to-tr from-indigo-800/35 to-transparent rounded-full blur-3xl' />
        <div className='absolute right-12 bottom-10 w-[420px] h-[220px] bg-gradient-to-bl from-indigo-700/35 to-transparent rounded-full blur-2xl' />
      </div>
    </div>
  )
}

export default Login