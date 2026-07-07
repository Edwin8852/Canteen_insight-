import React from 'react'; // Force HMR reload 2
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import RoleProtectedRoute from './RoleProtectedRoute';
import { useAuth } from '../context/AuthContext';
import AdminLayout from '../layouts/AdminLayout';
import Dashboard from '../pages/dashboard/Dashboard';
import ApiDiagnostic from '../pages/admin/ApiDiagnostic';
import StaffLayout from '../layouts/StaffLayout';
import StaffDashboard from '../pages/dashboard/StaffDashboard';
import CategoryList from '../pages/category/CategoryList';
import ProductList from '../pages/product/ProductList';
import InventoryList from '../pages/inventory/InventoryList';
import ProductionList from '../pages/production/ProductionList';
import ComboList from '../pages/combo/ComboList';
import TokenQueue from '../pages/token/TokenQueue';
import OrderList from '../pages/order/OrderList';
import PaymentList from '../pages/payment/PaymentList';
import SalesView from '../pages/sales/SalesView';
import ReportsView from '../pages/reports/ReportsView';
import NotificationView from '../pages/notification/NotificationView';
import AnalyticsView from '../pages/analytics/AnalyticsView';
import SettingsView from '../pages/settings/SettingsView';
import Login from '../pages/auth/Login';
import POS from '../pages/pos/POS';
import Unauthorized403 from '../pages/error/Unauthorized403';
import ChangePassword from '../pages/auth/ChangePassword';
import StaffProfile from '../pages/profile/StaffProfile';
import ChefProfile from '../pages/profile/ChefProfile';
import ChefLayout from '../layouts/ChefLayout';
import ChefDashboard from '../pages/dashboard/ChefDashboard';
import AssignedOrders from '../pages/chef/AssignedOrders';
import PreparingOrders from '../pages/chef/PreparingOrders';
import CompletedOrders from '../pages/chef/CompletedOrders';
import CustomerLayout from '../layouts/CustomerLayout';
import CustomerDashboard from '../pages/customer/CustomerDashboard';
import UserList from '../pages/user/UserList';
import StaffCustomers from '../pages/staff/StaffCustomers';
import StaffOrders from '../pages/staff/StaffOrders';
import StaffPayments from '../pages/staff/StaffPayments';
import StaffKitchen from '../pages/staff/StaffKitchen';
import KitchenStock from '../pages/kitchen/KitchenStock';
import LowStockAlerts from '../pages/kitchen/LowStockAlerts';
import CustomerMenu from '../pages/customer/CustomerMenu';
import CustomerCombos from '../pages/customer/CustomerCombos';
import CustomerCart from '../pages/customer/CustomerCart';
import CustomerOrders from '../pages/customer/CustomerOrders';
import TrackToken from '../pages/customer/TrackToken';
import CustomerNotifications from '../pages/customer/CustomerNotifications';
import CustomerProfile from '../pages/customer/CustomerProfile';
import CustomerCheckout from '../pages/customer/CustomerCheckout';
import CustomerPayment from '../pages/customer/CustomerPayment';

// Placeholder Pages for demonstration
const ComingSoon = ({ title }) => <div className="p-6 bg-white rounded-xl shadow-sm"><h1 className="text-2xl font-bold text-secondary">{title}</h1><p className="mt-4 text-textLight">Module under construction.</p></div>;

const RootRedirect = () => {
  const { user } = useAuth();
  if (user?.role?.toLowerCase() === 'admin') {
    return <Navigate to="/admin/dashboard" replace />;
  }
  if (user?.role?.toLowerCase() === 'chef') {
    return <Navigate to="/chef/dashboard" replace />;
  }
  if (user?.role?.toLowerCase() === 'customer') {
    return <Navigate to="/customer/dashboard" replace />;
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
            <Route path="payments" element={<PaymentList />} />
            <Route path="sales" element={<SalesView />} />
            <Route path="reports" element={<ReportsView />} />
            <Route path="notifications" element={<NotificationView />} />
            <Route path="analytics" element={<AnalyticsView />} />
            <Route path="users" element={<UserList />} />
            <Route path="settings" element={<SettingsView />} />
            <Route path="diagnostic" element={<ApiDiagnostic />} />
          </Route>
        </Route>

        {/* Staff specific routes */}
        <Route element={<RoleProtectedRoute allowedRoles={['Staff']} />}>
          <Route path="/staff" element={<StaffLayout />}>
            <Route path="dashboard" element={<StaffDashboard />} />
            <Route path="pos" element={<POS />} />
            <Route path="customers" element={<StaffCustomers />} />
            <Route path="orders" element={<StaffOrders />} />
            <Route path="payments" element={<StaffPayments />} />
            <Route path="tokens" element={<TokenQueue />} />
            <Route path="kitchen" element={<StaffKitchen />} />
            <Route path="combos" element={<ComboList />} />
            <Route path="inventory" element={<InventoryList />} />
            <Route path="notifications" element={<NotificationView />} />
            <Route path="profile" element={<StaffProfile />} />
          </Route>
        </Route>

        {/* Chef specific routes */}
        <Route element={<RoleProtectedRoute allowedRoles={['Chef']} />}>
          <Route path="/chef" element={<ChefLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<ChefDashboard />} />
            <Route path="assigned" element={<AssignedOrders />} />
            <Route path="preparing" element={<PreparingOrders />} />
            <Route path="completed" element={<CompletedOrders />} />
            <Route path="stock" element={<KitchenStock />} />
            <Route path="alerts" element={<LowStockAlerts />} />
            <Route path="notifications" element={<NotificationView />} />
            <Route path="profile" element={<ChefProfile />} />
          </Route>
        </Route>

        {/* Customer specific routes */}
        <Route element={<RoleProtectedRoute allowedRoles={['Customer']} />}>
          <Route path="/customer">
            <Route path="change-password" element={<ChangePassword />} />
            <Route element={<CustomerLayout />}>
              <Route path="dashboard" element={<CustomerDashboard />} />
              <Route path="menu" element={<CustomerMenu />} />
              <Route path="combos" element={<CustomerCombos />} />
              <Route path="cart" element={<CustomerCart />} />
              <Route path="checkout" element={<CustomerCheckout />} />
              <Route path="payment" element={<CustomerPayment />} />
              <Route path="orders" element={<CustomerOrders />} />
              <Route path="track-token" element={<TrackToken />} />
              <Route path="notifications" element={<CustomerNotifications />} />
              <Route path="profile" element={<CustomerProfile />} />
            </Route>
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
};

export default AppRoutes;
