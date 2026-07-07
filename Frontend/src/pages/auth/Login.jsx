import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Eye, EyeOff, UtensilsCrossed, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

const loginSchema = z.object({
  identifier: z.string().min(1, 'Email or Mobile Number is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const Login = () => {
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(loginSchema),
  });

  // Redirect if already logged in
  if (isAuthenticated && user) {
    if (user.role?.toLowerCase() === 'customer' && user.isFirstLogin) {
      return <Navigate to="/customer/change-password" replace />;
    }
    
    if (user.role?.toLowerCase() === 'admin') {
      return <Navigate to="/admin/dashboard" replace />;
    } else if (user.role?.toLowerCase() === 'chef') {
      return <Navigate to="/chef/dashboard" replace />;
    } else if (user.role?.toLowerCase() === 'customer') {
      return <Navigate to="/customer/dashboard" replace />;
    } else {
      return <Navigate to="/staff/dashboard" replace />;
    }
  }

  const onSubmit = async (data) => {
    try {
      console.log('--- FRONTEND LOGIN SUBMIT ---');
      console.log('Payload:', data);
      setIsLoading(true);
      const userData = await login(data.identifier, data.password);
      console.log('Login Response UserData:', userData);
      
      if (userData.role?.toLowerCase() === 'customer' && userData.isFirstLogin) {
        console.log('Redirecting to Change Password');
        navigate('/customer/change-password', { replace: true });
        return;
      }
      
      console.log('Redirecting to standard dashboard for role:', userData.role);
      if (userData.role?.toLowerCase() === 'admin') {
        navigate('/admin/dashboard', { replace: true });
      } else if (userData.role?.toLowerCase() === 'chef') {
        navigate('/chef/dashboard', { replace: true });
      } else if (userData.role?.toLowerCase() === 'customer') {
        navigate('/customer/dashboard', { replace: true });
      } else {
        navigate('/staff/dashboard', { replace: true });
      }
    } catch (error) {
      console.error('FRONTEND LOGIN ERROR:', error.response?.data || error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-background">
      {/* Left Side: Branding & Illustration */}
      <div className="hidden lg:flex w-1/2 bg-secondary text-white flex-col justify-center items-center p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[url('https://images.unsplash.com/photo-1555939594-58d7cb561ad1?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80')] bg-cover bg-center mix-blend-overlay"></div>
        
        <div className="z-10 text-center max-w-md">
          <div className="flex justify-center items-center gap-3 mb-8">
            <div className="p-4 bg-primary rounded-2xl shadow-lg">
              <UtensilsCrossed size={48} className="text-white" />
            </div>
          </div>
          <h1 className="text-5xl font-bold mb-6 text-white tracking-tight">Canteen Insight</h1>
          <p className="text-lg text-gray-300 leading-relaxed">
            Enterprise resource planning made delicious. Manage your inventory, track live orders, and predict sales with powerful AI insights.
          </p>
        </div>
      </div>

      {/* Right Side: Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 sm:p-12">
        <div className="w-full max-w-md bg-white p-8 rounded-3xl shadow-xl border border-border">
          <div className="mb-10 text-center lg:text-left">
            <h2 className="text-3xl font-bold text-secondary mb-2">Welcome Back</h2>
            <p className="text-textLight">Please enter your credentials to continue.</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-secondary mb-2">Email or Mobile Number</label>
              <input
                type="text"
                {...register('identifier')}
                placeholder="Enter Email or Mobile Number"
                className={`w-full px-5 py-3 border ${errors.identifier ? 'border-red-500' : 'border-border'} rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all bg-surface bg-opacity-20`}
              />
              {errors.identifier && <p className="text-red-500 text-xs mt-2 font-medium">{errors.identifier.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-secondary mb-2">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  {...register('password')}
                  placeholder="••••••••"
                  className={`w-full px-5 py-3 border ${errors.password ? 'border-red-500' : 'border-border'} rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all bg-surface bg-opacity-20`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-textLight hover:text-primary transition-colors"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              {errors.password && <p className="text-red-500 text-xs mt-2 font-medium">{errors.password.message}</p>}
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 rounded border-border text-primary focus:ring-primary" />
                <span className="text-sm text-textLight font-medium">Remember me</span>
              </label>
              <button
                type="button"
                onClick={() => toast('Please contact your administrator to reset your password.', { icon: 'ℹ️' })}
                className="text-sm font-bold text-primary hover:text-orangeDark transition-colors"
              >
                Forgot Password?
              </button>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-primary hover:bg-orangeDark text-white font-bold py-3.5 px-4 rounded-xl transition-all shadow-md hover:shadow-lg disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  Authenticating...
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>


        </div>
      </div>
    </div>
  );
};

export default Login;
