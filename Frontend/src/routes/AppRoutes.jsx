import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import RoleProtectedRoute from './RoleProtectedRoute';
import { useAuth } from '../context/AuthContext';
import AdminLayout from '../layouts/AdminLayout';
import Dashboard from '../pages/dashboard/Dashboard';
import StaffLayout from '../layouts/StaffLayout';
import StaffDashboard from '../pages/dashboard/StaffDashboard';
import CategoryList from '../pages/category/CategoryList';
import ProductList from '../pages/product/ProductList';
import InventoryList from '../pages/inventory/InventoryList';
import ProductionList from '../pages/production/ProductionList';
import ComboList from '../pages/combo/ComboList';
import TokenQueue from '../pages/token/TokenQueue';
import OrderList from '../pages/order/OrderList';
import SalesView from '../pages/sales/SalesView';
import ReportsView from '../pages/reports/ReportsView';
import NotificationView from '../pages/notification/NotificationView';
import AnalyticsView from '../pages/analytics/AnalyticsView';
import Login from '../pages/auth/Login';
import POS from '../pages/pos/POS';
import Unauthorized403 from '../pages/error/Unauthorized403';

// Placeholder Pages for demonstration
const ComingSoon = ({ title }) => <div className="p-6 bg-white rounded-xl shadow-sm"><h1 className="text-2xl font-bold text-secondary">{title}</h1><p className="mt-4 text-textLight">Module under construction.</p></div>;

const RootRedirect = () => {
  const { user } = useAuth();
  if (user?.role?.toLowerCase() === 'admin') {
    return <Navigate to="/admin/dashboard" replace />;
  }
  return <Navigate to="/staff/dashboard" replace />;
};

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/unauthorized" element={<Unauthorized403 />} />
      
      {/* Protected Routes */}
      <Route element={<ProtectedRoute />}>
      
        <Route path="/" element={<RootRedirect />} />

        {/* Admin specific routes */}
        <Route element={<RoleProtectedRoute allowedRoles={['Admin']} />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="categories" element={<CategoryList />} />
            <Route path="products" element={<ProductList />} />
            <Route path="inventory" element={<InventoryList />} />
            <Route path="production" element={<ProductionList />} />
            <Route path="combos" element={<ComboList />} />
            <Route path="tokens" element={<TokenQueue />} />
            <Route path="orders" element={<OrderList />} />
            <Route path="payments" element={<ComingSoon title="Payment Tracking" />} />
            <Route path="sales" element={<SalesView />} />
            <Route path="reports" element={<ReportsView />} />
            <Route path="notifications" element={<NotificationView />} />
            <Route path="analytics" element={<AnalyticsView />} />
            <Route path="users" element={<ComingSoon title="User Management" />} />
            <Route path="settings" element={<ComingSoon title="System Settings" />} />
          </Route>
        </Route>

        {/* Staff specific routes */}
        <Route element={<RoleProtectedRoute allowedRoles={['Staff']} />}>
          <Route path="/staff" element={<StaffLayout />}>
            <Route path="dashboard" element={<StaffDashboard />} />
            <Route path="pos" element={<POS />} />
            <Route path="tokens" element={<TokenQueue />} />
            <Route path="profile" element={<ComingSoon title="Staff Profile" />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
};

export default AppRoutes;
