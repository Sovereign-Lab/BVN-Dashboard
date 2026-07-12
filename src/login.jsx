import React, { useState } from 'react';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { theme } from './constant/theme';
import authService from './services/authservices';
import {useNavigate} from "react-router-dom";
import { useAuth } from './context/AuthContext';

const LoginPage = () => {
  const [email, setEmail] = useState('washim@effix.io');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { refreshUser } = useAuth();


  const handleLogin = async (e) => {
  e.preventDefault();

  try {
    setLoading(true);

    const payload = { email, password };
    const response = await authService.login(payload);

    // console.log(response);
    

      if (response.success) {
          localStorage.setItem("token", response.tokens.accessToken);
        await refreshUser();
        navigate('/dashboard')
      } else {
      alert(response.message || "Login failed");
    }
  } catch (error) {
    console.error(error);
    alert(error.response?.data?.message || "Something went wrong");
  } finally {
    setLoading(false);
  }
};
  return (
    <div 
      className="min-h-screen flex flex-col items-center justify-center p-4 md:p-8 font-sans"
      style={{ backgroundColor: theme.colors.slate[50] }}
    >
      
      {/* Container */}
      <div className="w-full max-w-5xl bg-white rounded-3xl shadow-xl shadow-slate-200/50 overflow-hidden border border-slate-100 flex flex-col md:flex-row">
        
        {/* Left Column: Visual & Brand Content */}
        <div className="hidden md:flex flex-1 p-12 flex-col justify-between" style={{ backgroundColor: theme.colors.slate[50] }}>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-slate-900 rounded-full flex items-center justify-center text-white font-bold text-lg">L</div>
            <span className="text-2xl font-bold tracking-tight" style={{ color: theme.colors.slate[900] }}>Liquidcrest</span>
          </div>
          
          <div className="space-y-6">
            <h1 className="text-4xl font-bold leading-tight" style={{ color: theme.colors.slate[700] }}>
              BVN Validation Dashboard:<br /> 
              <span style={{ color: theme.colors.primary.DEFAULT }}>Validate Customer's BVN</span>
            </h1>
            <p style={{ color: theme.colors.slate[500] }} className="text-lg max-w-sm">
              Manage your BVN validations efficiently.
            </p>
          </div>
        </div>

        {/* Right Column: Sign In Form */}
        <div className="flex-1 p-8 md:p-12 flex flex-col justify-center">
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-2" style={{ color: theme.colors.slate[900] }}>Sign In to Your Workspace</h2>
            <p style={{ color: theme.colors.slate[500] }} className="text-sm">Welcome back! Please enter your details.</p>
          </div>

          <form className="space-y-6" onSubmit={handleLogin}>
            <div>
              <label className="block text-sm font-semibold mb-2" style={{ color: theme.colors.slate[700] }}>Business Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:border-teal-500 outline-none transition-all"
                  style={{ '--tw-ring-color': theme.colors.primary.ring }}
                  placeholder="name@company.com"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-semibold" style={{ color: theme.colors.slate[700] }}>Password</label>
                <button type="button" className="text-xs font-bold hover:underline" style={{ color: theme.colors.primary.DEFAULT }}>Forgot password?</button>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-12 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:border-teal-500 outline-none transition-all"
                  style={{ '--tw-ring-color': theme.colors.primary.ring }}
                  placeholder="Enter your password"
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 font-bold text-xs"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
  type="submit"
  disabled={loading}
  className={`w-full py-3.5 text-white font-bold rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 ${
    loading ? "opacity-70 cursor-not-allowed" : ""
  }`}
  style={{
    backgroundColor: theme.colors.primary.DEFAULT,
    boxShadow: `0 4px 14px ${theme.colors.primary.ring}`,
  }}
>
  {loading ? (
    <>
      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
      Signing In...
    </>
  ) : (
    "Sign In"
  )}
</button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;