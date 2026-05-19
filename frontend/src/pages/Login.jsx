import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Lock, User, Crown, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { toast } from '../components/Toast';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const { login, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      navigate('/', { replace: true });
    }

    // Check query params if session expired
    const params = new URLSearchParams(location.search);
    if (params.get('expired') === 'true') {
      setErrorMsg('Your session has expired. Please log in again.');
      toast.warning('Session expired. Please log in.');
    }
  }, [user, navigate, location]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setErrorMsg('Please enter both username and password.');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    const res = await login(username, password);
    setLoading(false);

    if (res.success) {
      toast.success(`Welcome back, ${username}!`);
      // Redirect to previous page or dashboard
      const origin = location.state?.from?.pathname || '/';
      navigate(origin, { replace: true });
    } else {
      setErrorMsg(res.message);
      toast.error(res.message);
    }
  };

  return (
    <div class="min-h-screen flex items-center justify-center bg-slate-900 relative overflow-hidden font-sans">
      {/* Decorative Brand Circles for Premium Glassmorphism Look */}
      <div class="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-brand-500/10 blur-[120px]"></div>
      <div class="absolute -bottom-40 -right-40 w-96 h-96 rounded-full bg-blue-500/10 blur-[120px]"></div>

      {/* Main Login Card */}
      <div class="w-full max-w-md p-8 bg-slate-950/40 backdrop-blur-xl border border-slate-800 rounded-[32px] shadow-2xl relative z-10 mx-4">
        {/* Brand header */}
        <div class="flex flex-col items-center mb-8">
          <div class="w-14 h-14 rounded-2xl bg-brand-500 flex items-center justify-center text-white shadow-xl shadow-brand-500/25 mb-4">
            <Crown className="w-8 h-8" />
          </div>
          <h2 class="text-2xl font-extrabold text-white tracking-tight">NEW MALLIKAS</h2>
          <p class="text-slate-400 text-xs font-semibold uppercase tracking-widest mt-1">
            clothing retail pos
          </p>
        </div>

        {/* Display Error Prompt */}
        {errorMsg && (
          <div class="mb-6 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/25 text-rose-300 flex items-start space-x-3 text-xs animate-bounce-short">
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <span class="leading-normal font-medium">{errorMsg}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} class="space-y-5">
          {/* Username Input */}
          <div>
            <label class="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Username
            </label>
            <div class="relative">
              <span class="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-500">
                <User className="w-4 h-4" />
              </span>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter admin/cashier username"
                class="w-full pl-11 pr-4 py-3.5 bg-slate-900 border border-slate-800 rounded-2xl focus:border-brand-500 focus:ring-1 focus:ring-brand-500 text-white placeholder-slate-500 text-sm focus:outline-none transition-all duration-200"
                required
              />
            </div>
          </div>

          {/* Password Input */}
          <div>
            <label class="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Password
            </label>
            <div class="relative">
              <span class="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-500">
                <Lock className="w-4 h-4" />
              </span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                class="w-full pl-11 pr-4 py-3.5 bg-slate-900 border border-slate-800 rounded-2xl focus:border-brand-500 focus:ring-1 focus:ring-brand-500 text-white placeholder-slate-500 text-sm focus:outline-none transition-all duration-200"
                required
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            class="w-full py-4 px-4 bg-brand-500 hover:bg-brand-600 disabled:bg-brand-500/50 text-white text-sm font-bold rounded-2xl transition-all duration-200 shadow-lg shadow-brand-500/20 active:scale-[0.99] mt-6 flex items-center justify-center space-x-2"
          >
            {loading ? (
              <div class="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <span>Secure Sign In</span>
            )}
          </button>
        </form>

        {/* Demo Credentials Helper */}
        <div class="mt-8 pt-6 border-t border-slate-800/80 text-center">
          <p class="text-[11px] font-medium text-slate-500 uppercase tracking-wider mb-2">
            System Demo Accounts
          </p>
          <div class="flex justify-center space-x-4 text-[10px] text-slate-400 font-mono">
            <div>
              <span class="text-brand-500 font-bold">Admin:</span> ashraf / ashraf123
            </div>
            <div class="h-3 w-px bg-slate-800"></div>
            <div>
              <span class="text-blue-400 font-bold">Cashier:</span> arham / arham123
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
