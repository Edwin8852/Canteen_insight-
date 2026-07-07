import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { UserCircle, Save, Key, Loader2, Phone, Mail, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';

const CustomerProfile = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  
  const [formData, setFormData] = useState({
    name: '',
    address: ''
  });

  const { data: profile, isLoading } = useQuery({
    queryKey: ['customerProfile'],
    queryFn: async () => {
      const response = await api.get('/customer/profile');
      return response.data.data.profile;
    }
  });

  useEffect(() => {
    if (profile) {
      setFormData({
        name: profile.user?.name || '',
        address: profile.address || ''
      });
    }
  }, [profile]);

  const updateProfileMutation = useMutation({
    mutationFn: async (data) => {
      const response = await api.put('/customer/profile', data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['customerProfile']);
      toast.success('Profile updated successfully');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    }
  });

  const handleUpdate = (e) => {
    e.preventDefault();
    updateProfileMutation.mutate(formData);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="animate-spin text-primary" size={48} />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20">
      <div>
        <h1 className="text-3xl font-bold text-secondary flex items-center gap-3">
          <UserCircle className="text-primary" size={32} /> My Profile
        </h1>
        <p className="text-textLight mt-1">Manage your account details and settings</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Profile Card */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-3xl p-6 border border-border shadow-sm flex flex-col items-center text-center">
            <div className="w-24 h-24 bg-gradient-to-br from-primary to-orange-400 text-white rounded-full flex items-center justify-center font-black text-4xl shadow-lg mb-4">
              {profile?.user?.name?.charAt(0).toUpperCase()}
            </div>
            <h2 className="text-xl font-bold text-secondary">{profile?.user?.name}</h2>
            <p className="text-primary font-bold mt-1 text-sm bg-orange-50 px-3 py-1 rounded-full border border-orange-100">
              {profile?.loyaltyPoints || 0} Points
            </p>
            
            <div className="w-full mt-6 space-y-3 text-left">
              <div className="flex items-center gap-3 text-sm">
                <div className="w-8 h-8 bg-surface rounded-lg flex items-center justify-center text-secondary shrink-0">
                  <Phone size={16} />
                </div>
                <span className="font-medium text-textLight">{profile?.phone}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <div className="w-8 h-8 bg-surface rounded-lg flex items-center justify-center text-secondary shrink-0">
                  <Mail size={16} />
                </div>
                <span className="font-medium text-textLight truncate">{profile?.user?.email}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Edit Form */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-border shadow-sm">
            <h3 className="text-xl font-bold text-secondary mb-6">Edit Details</h3>
            
            <form onSubmit={handleUpdate} className="space-y-5">
              <div>
                <label className="block text-sm font-bold text-secondary mb-1">Full Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 text-secondary font-medium"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-secondary mb-1">Delivery Address (Optional)</label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-3.5 text-textLight" size={20} />
                  <textarea
                    rows="3"
                    value={formData.address}
                    onChange={e => setFormData({ ...formData, address: e.target.value })}
                    className="w-full pl-11 pr-4 py-3 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 text-secondary font-medium"
                    placeholder="Enter your default delivery location..."
                  ></textarea>
                </div>
              </div>

              <div className="pt-4 border-t border-border flex justify-end">
                <button
                  type="submit"
                  disabled={updateProfileMutation.isPending}
                  className="bg-primary hover:bg-orange-600 text-white font-bold py-3 px-8 rounded-xl shadow-md transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  {updateProfileMutation.isPending ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>

      </div>
    </div>
  );
};

export default CustomerProfile;
