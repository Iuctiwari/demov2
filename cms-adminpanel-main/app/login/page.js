'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import API from '../../lib/api';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [debugError, setDebugError] = useState('');
  const [loading, setLoading]   = useState(false);
  const isDev = process.env.NODE_ENV !== 'production';

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setDebugError('');
    setLoading(true);
    try {
      const res = await API.post('/auth/login', { email, password });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      router.push('/dashboard');
    } catch (err) {
      const serverMessage = err.response?.data?.message;
      const status = err.response?.status;
      const code = err.code;

      setError(serverMessage || 'Login failed. Check credentials.');

      if (isDev) {
        const debugParts = [
          status ? `status=${status}` : null,
          code ? `code=${code}` : null,
          serverMessage ? `message=${serverMessage}` : null,
          !err.response ? 'no-response (network/CORS/proxy issue likely)' : null,
        ].filter(Boolean);

        setDebugError(debugParts.join(' | ') || String(err.message || 'Unknown login error'));
        console.error('Login debug:', {
          status,
          code,
          message: serverMessage,
          fullError: err,
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="bg-black p-8 rounded-xl shadow-md w-full max-w-md">

        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-800">Polyester CMS</h1>
          <p className="text-gray-500 text-sm mt-1">Admin Panel — Sign in to continue</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-lg mb-4">
            {error}
          </div>
        )}
        {isDev && debugError && (
          <div className="bg-amber-50 border border-amber-300 text-amber-800 text-xs px-3 py-2 rounded-lg mb-4 break-words">
            Debug: {debugError}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-blacl-700 mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@polyester.com"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-black-700 mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg text-sm transition disabled:opacity-50"
          >
            {loading ? 'Signing in....' : 'Sign In'}
          </button>
        </form>

      </div>
    </div>
  );
}
