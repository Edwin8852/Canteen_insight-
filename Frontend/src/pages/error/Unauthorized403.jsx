import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ShieldAlert, ArrowLeft, LogOut } from 'lucide-react';

const Unauthorized403 = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleBackToDashboard = () => {
    if (user?.role?.toLowerCase() === 'admin') {
      navigate('/admin/dashboard', { replace: true });
    } else if (user?.role?.toLowerCase() === 'staff') {
      navigate('/staff/dashboard', { replace: true });
    } else {
      navigate('/login', { replace: true });
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center">
      <div className="bg-white p-10 md:p-14 rounded-3xl shadow-xl max-w-lg w-full border border-border">
        <div className="flex justify-center mb-6">
          <div className="bg-red-100 p-6 rounded-full inline-flex">
            <ShieldAlert size={64} className="text-primary" />
          </div>
        </div>
        
        <h1 className="text-4xl font-bold text-secondary mb-4">Access Denied</h1>
        <p className="text-lg text-textLight mb-8">
          You do not have permission to access this page. Please contact your system administrator if you believe this is an error.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={handleBackToDashboard}
            className="flex items-center justify-center gap-2 bg-primary hover:bg-orangeDark text-white font-bold py-3 px-6 rounded-xl transition-all shadow-md"
          >
            <ArrowLeft size={20} />
            Back to Dashboard
          </button>
          
          <button
            onClick={logout}
            className="flex items-center justify-center gap-2 bg-surface text-secondary hover:bg-border font-bold py-3 px-6 rounded-xl transition-all shadow-sm"
          >
            <LogOut size={20} />
            Logout
          </button>
        </div>
      </div>
    </div>
  );
};

export default Unauthorized403;
