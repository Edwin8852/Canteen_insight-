import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Eye, EyeOff, UtensilsCrossed, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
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
    return <Navigate to={user.role?.toLowerCase() === 'admin' ? '/admin/dashboard' : '/staff/dashboard'} replace />;
  }

  const onSubmit = async (data) => {
    try {
      setIsLoading(true);
      const userData = await login(data.email, data.password);
      
      if (userData.role?.toLowerCase() === 'admin') {
        navigate('/admin/dashboard', { replace: true });
      } else {
        navigate('/staff/dashboard', { replace: true });
      }
    } catch (error) {
      // Error toast is handled globally in api.js interceptor, but we can do local state if needed
      console.error(error);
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
              <label className="block text-sm font-semibold text-secondary mb-2">Email Address</label>
              <input
                type="email"
                {...register('email')}
                placeholder="admin@canteen.com"
                className={`w-full px-5 py-3 border ${errors.email ? 'border-red-500' : 'border-border'} rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all bg-surface bg-opacity-20`}
              />
              {errors.email && <p className="text-red-500 text-xs mt-2 font-medium">{errors.email.message}</p>}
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
              <a href="#" className="text-sm font-bold text-primary hover:text-orangeDark transition-colors">
                Forgot Password?
              </a>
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

          <div className="mt-8 text-center">
            <p className="text-sm text-textLight">
              Default Admin: <span className="font-bold text-secondary">admin@canteen.com</span> / <span className="font-bold text-secondary">admin123</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
