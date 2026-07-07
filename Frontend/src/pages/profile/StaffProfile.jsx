import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { motion } from 'framer-motion';
import { User, Mail, Shield, Calendar, Clock, CheckCircle2, Key, Edit2 } from 'lucide-react';

const StaffProfile = () => {
  const { user } = useAuth();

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

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header Section */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative bg-gradient-to-r from-primary to-orangeDark rounded-3xl p-8 md:p-12 overflow-hidden shadow-lg border border-border"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-10 rounded-full blur-3xl -mr-20 -mt-20"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white opacity-10 rounded-full blur-2xl -ml-10 -mb-10"></div>
        
        <div className="relative z-10 flex flex-col md:flex-row items-center gap-6">
          <div className="w-32 h-32 bg-white rounded-full flex items-center justify-center shadow-xl border-4 border-white/20">
            <span className="text-5xl font-black text-primary">
              {user?.name?.charAt(0) || 'S'}
            </span>
          </div>
          <div className="text-center md:text-left text-white">
            <h1 className="text-4xl font-extrabold tracking-tight mb-2">{user?.name || 'Staff Member'}</h1>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 text-white/90">
              <span className="flex items-center gap-1.5 bg-white/20 px-3 py-1 rounded-full text-sm font-semibold backdrop-blur-md">
                <Shield size={16} />
                {user?.role || 'Staff'}
              </span>
              <span className="flex items-center gap-1.5 bg-white/20 px-3 py-1 rounded-full text-sm font-semibold backdrop-blur-md">
                <CheckCircle2 size={16} />
                Active Account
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
              <button className="p-2 text-primary hover:bg-primary/10 rounded-xl transition-colors">
                <Edit2 size={20} />
              </button>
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
                <div className="text-lg font-medium text-secondary capitalize">{user?.role || 'Staff'}</div>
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
            <div className="flex items-center justify-between p-4 border border-gray-100 rounded-2xl bg-gray-50/50">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-white rounded-xl shadow-sm border border-border">
                  <Key size={24} className="text-primary" />
                </div>
                <div>
                  <h3 className="font-bold text-secondary">Account Password</h3>
                  <p className="text-sm text-textLight">Change your login password</p>
                </div>
              </div>
              <button className="px-4 py-2 text-sm font-bold text-primary bg-primary/10 hover:bg-primary/20 rounded-lg transition-colors">
                Update
              </button>
            </div>
          </div>
        </motion.div>

        {/* Quick Stats / Info Widget */}
        <motion.div variants={item} className="space-y-6">
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-border/60">
            <h3 className="text-lg font-bold text-secondary mb-4">Current Shift Status</h3>
            <div className="flex items-center gap-4 mb-6">
              <div className="relative">
                <div className="w-16 h-16 rounded-full border-4 border-emerald-100 flex items-center justify-center">
                  <Clock size={24} className="text-emerald-500" />
                </div>
                <span className="absolute bottom-0 right-0 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white"></span>
              </div>
              <div>
                <p className="font-bold text-secondary text-lg">On Duty</p>
                <p className="text-sm text-textLight">Started at 9:00 AM</p>
              </div>
            </div>
            
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 rounded-xl bg-surface/50 border border-border/50">
                <span className="text-sm font-medium text-textLight">Orders Processed</span>
                <span className="font-bold text-secondary">42 Today</span>
              </div>
              <div className="flex justify-between items-center p-3 rounded-xl bg-surface/50 border border-border/50">
                <span className="text-sm font-medium text-textLight">Tokens Verified</span>
                <span className="font-bold text-secondary">85 Today</span>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-secondary to-gray-800 rounded-3xl p-6 text-white shadow-lg relative overflow-hidden">
            <div className="relative z-10">
              <h3 className="text-lg font-bold mb-2 flex items-center gap-2">
                Need Help?
              </h3>
              <p className="text-sm text-gray-300 mb-4 line-clamp-3">
                If you need assistance with the POS system or token verification, contact the Admin desk.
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

export default StaffProfile;
