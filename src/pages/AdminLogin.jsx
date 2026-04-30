import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { supabase } from '../supabaseClient';

function AdminLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Check if already logged in as admin
  useEffect(() => {
    const adminUser = localStorage.getItem('adminUser');
    if (adminUser) {
      const from = location.state?.from || '/admin-panel';
      navigate(from, { replace: true });
    }
  }, [navigate, location]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setError('');
    setLoading(true);

    try {
      const { data: admin, error: supabaseError } = await supabase
        .from('admins')
        .select('*')
        .eq('email', email)
        .single();

      if (supabaseError || !admin) {
        throw new Error('Invalid admin credentials!');
      }

      if (admin.password !== password) {
        throw new Error('Invalid admin credentials!');
      }

      localStorage.setItem(
        'adminUser',
        JSON.stringify({ id: admin.id, email: admin.email })
      );
      
      const from = location.state?.from || '/admin-panel';
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to login as admin. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen w-full flex overflow-hidden animate-fade-in bg-white">
      {/* Left Side - Seamless Branding (Same as User Login) */}
      <div className="hidden lg:flex lg:w-1/2 bg-[#124074] relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#124074] to-[#0a2544]"></div>
        <div className="absolute top-[-10%] right-[-10%] w-[60%] h-[60%] bg-blue-500 opacity-10 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-[60%] h-[60%] bg-emerald-500 opacity-10 rounded-full blur-[120px]"></div>

        <div className="relative z-10 flex flex-col justify-center items-center text-center p-12 w-full h-full">
          <div className="mb-10">
            <div className="flex flex-col items-center justify-center gap-6 mb-4">
              <img src="/logo.png" alt="Share4Good Logo" className="w-32 h-32 object-contain" />
              <h1 className="text-5xl font-bold text-white font-roboto tracking-tight">Share<span className="text-blue-400">4</span>Good</h1>
            </div>
          </div>
          <div className="flex items-center gap-3 px-6 py-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 mb-8">
            <ShieldCheck className="w-6 h-6 text-blue-400" />
            <span className="text-white font-bold tracking-widest uppercase text-sm">Administrator Access</span>
          </div>
          <p className="text-white/70 text-xl max-w-md font-medium leading-relaxed">Secure portal for authorized personnel. Please enter your administrative credentials.</p>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white relative">

        <div className="w-full max-w-lg">
          <div className="text-left mb-10">
            <h2 className="text-5xl font-bold text-gray-900 font-roboto tracking-tight">Admin Portal</h2>
            <p className="text-gray-600 mt-3 text-xl font-medium">Manage platform activity and donations</p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50/80 border-l-4 border-red-500 text-red-600 rounded-lg text-sm font-bold flex items-center gap-3">
              <span className="flex-shrink-0 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-8" autoComplete="off">
            <div>
              <label className="text-lg font-bold text-black tracking-wide ml-1">Admin Email</label>
              <div className="relative mt-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-16 px-6 bg-gray-50 border-gray-100 rounded-2xl focus:bg-white focus:ring-2 focus:ring-[#124074] focus:border-transparent transition-all outline-none text-gray-900 font-normal text-lg placeholder:text-base placeholder:font-light"
                  placeholder="Enter your admin email"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-lg font-bold text-black tracking-wide ml-1">Password</label>
              <div className="relative mt-2">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-16 px-6 pr-12 bg-gray-50 border-gray-100 rounded-2xl focus:bg-white focus:ring-2 focus:ring-[#124074] focus:border-transparent transition-all outline-none text-gray-900 font-normal text-lg placeholder:text-base placeholder:font-light"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-56 h-14 bg-[#124074] text-white rounded-2xl flex items-center justify-center active:scale-[0.98] transition-all shadow-xl shadow-blue-900/20 font-semibold text-lg ${loading ? 'opacity-70' : 'hover:bg-[#103866]'}`}
            >
              <span>{loading ? 'Authenticating...' : 'Login as Admin'}</span>
            </button>
          </form>

          <div className="mt-10 pt-10 border-t border-gray-100">
             <div className="flex items-center gap-2 text-gray-400">
                <Lock className="w-4 h-4" />
                <p className="text-sm font-medium tracking-tight italic">Secure Area • Authorized Personnel Only</p>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminLogin;