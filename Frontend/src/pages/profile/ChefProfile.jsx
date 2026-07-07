import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { motion } from 'framer-motion';
import { User, Mail, Shield, Calendar, Key, Loader2, CheckCircle2, Flame, UtensilsCrossed } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import api from '../../services/api';
import toast from 'react-hot-toast';

const ChefProfile = () => {
  const { user } = useAuth();
  const [newPassword, setNewPassword] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  const changePasswordMutation = useMutation({
    mutationFn: async (password) => {
      const res = await api.patch('/auth/change-password', { newPassword: password });
      return res.data;
    },
    onSuccess: () => {
      toast.success('Password updated successfully!');
      setNewPassword('');
      setIsChangingPassword(false);
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to update password');
    }
  });

  const handlePasswordUpdate = () => {
    if (newPassword.length < 6) {
      toast.error('Password must be at least 6 characters long');
      return;
    }
    changePasswordMutation.mutate(newPassword);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-20">
      {/* Header Section */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative bg-gradient-to-r from-orange-600 to-red-600 rounded-3xl p-8 md:p-12 overflow-hidden shadow-lg border border-border"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-10 rounded-full blur-3xl -mr-20 -mt-20"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white opacity-10 rounded-full blur-2xl -ml-10 -mb-10"></div>
        
        <div className="relative z-10 flex flex-col md:flex-row items-center gap-6">
          <div className="w-32 h-32 bg-white rounded-full flex items-center justify-center shadow-xl border-4 border-white/20">
            <span className="text-5xl font-black text-orange-600">
              {user?.name?.charAt(0) || 'C'}
            </span>
          </div>
          <div className="text-center md:text-left text-white">
            <h1 className="text-4xl font-extrabold tracking-tight mb-2">{user?.name || 'Chef'}</h1>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 text-white/90">
              <span className="flex items-center gap-1.5 bg-white/20 px-3 py-1 rounded-full text-sm font-semibold backdrop-blur-md">
                <UtensilsCrossed size={16} />
                {user?.role || 'Chef'}
              </span>
              <span className="flex items-center gap-1.5 bg-white/20 px-3 py-1 rounded-full text-sm font-semibold backdrop-blur-md">
                <CheckCircle2 size={16} />
                Active Profile
              </span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Content Section */}
      <motion.div 
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 lg:grid-cols-3 gap-6"
      >
        {/* Personal Details */}
        <motion.div variants={item} className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl p-8 shadow-sm border border-border/60 hover:shadow-md transition-shadow">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-secondary">Personal Information</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-textLight mb-2">
                  <User size={16} />
                  Full Name
                </label>
                <div className="text-lg font-medium text-secondary">{user?.name || 'Not Available'}</div>
              </div>
              
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-textLight mb-2">
                  <Mail size={16} />
                  Email Address
                </label>
                <div className="text-lg font-medium text-secondary">{user?.email || 'Not Available'}</div>
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-textLight mb-2">
                  <Shield size={16} />
                  Role / Permissions
                </label>
                <div className="text-lg font-medium text-secondary capitalize">{user?.role || 'Chef'}</div>
              </div>
              
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-textLight mb-2">
                  <Calendar size={16} />
                  Joined Date
                </label>
                <div className="text-lg font-medium text-secondary">
                  {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 'Recently'}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-8 shadow-sm border border-border/60 hover:shadow-md transition-shadow">
            <h2 className="text-2xl font-bold text-secondary mb-6">Security Settings</h2>
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between p-4 border border-gray-100 rounded-2xl bg-gray-50/50 gap-4">
              <div className="flex items-center gap-4 flex-1">
                <div className="p-3 bg-white rounded-xl shadow-sm border border-border">
                  <Key size={24} className="text-orange-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-secondary">Account Password</h3>
                  <p className="text-sm text-textLight">Change your login password</p>
                  
                  {isChangingPassword && (
                    <div className="mt-3 flex gap-2">
                      <input 
                        type="password"
                        placeholder="Enter new password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="flex-1 px-3 py-2 text-sm border border-border rounded-lg outline-none focus:border-orange-500"
                      />
                    </div>
                  )}
                </div>
              </div>
              
              <div className="flex gap-2 w-full md:w-auto">
                {isChangingPassword ? (
                  <>
                    <button 
                      onClick={() => { setIsChangingPassword(false); setNewPassword(''); }}
                      className="px-4 py-2 text-sm font-bold text-gray-500 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors flex-1 md:flex-none"
                    >
                      Cancel
                    </button>
                    <button 
                      onClick={handlePasswordUpdate}
                      disabled={changePasswordMutation.isPending}
                      className="px-4 py-2 text-sm font-bold text-white bg-orange-600 hover:bg-orange-700 rounded-lg transition-colors flex-1 md:flex-none flex items-center justify-center min-w-[80px]"
                    >
                      {changePasswordMutation.isPending ? <Loader2 className="animate-spin" size={16} /> : 'Save'}
                    </button>
                  </>
                ) : (
                  <button 
                    onClick={() => setIsChangingPassword(true)}
                    className="w-full md:w-auto px-4 py-2 text-sm font-bold text-orange-600 bg-orange-50 hover:bg-orange-100 rounded-lg transition-colors"
                  >
                    Update
                  </button>
                )}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Quick Stats / Info Widget */}
        <motion.div variants={item} className="space-y-6">
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-border/60">
            <h3 className="text-lg font-bold text-secondary mb-4">Kitchen Shift Status</h3>
            <div className="flex items-center gap-4 mb-6">
              <div className="relative">
                <div className="w-16 h-16 rounded-full border-4 border-orange-100 flex items-center justify-center">
                  <Flame size={24} className="text-orange-500" />
                </div>
                <span className="absolute bottom-0 right-0 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white"></span>
              </div>
              <div>
                <p className="font-bold text-secondary text-lg">Cooking</p>
                <p className="text-sm text-textLight">Ready to accept orders</p>
              </div>
            </div>
            
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 rounded-xl bg-surface/50 border border-border/50">
                <span className="text-sm font-medium text-textLight">Dishes Prepared</span>
                <span className="font-bold text-secondary">Active tracking</span>
              </div>
              <div className="flex justify-between items-center p-3 rounded-xl bg-surface/50 border border-border/50">
                <span className="text-sm font-medium text-textLight">Performance</span>
                <span className="font-bold text-green-600">Excellent</span>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-3xl p-6 text-white shadow-lg relative overflow-hidden">
            <div className="relative z-10">
              <h3 className="text-lg font-bold mb-2 flex items-center gap-2">
                Need Help?
              </h3>
              <p className="text-sm text-gray-300 mb-4 line-clamp-3">
                If you encounter issues with the kitchen display or assigned orders, please contact the administrative desk.
              </p>
              <button className="w-full py-2.5 bg-white/10 hover:bg-white/20 rounded-xl text-sm font-bold transition-colors border border-white/20">
                Contact Admin
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default ChefProfile;
