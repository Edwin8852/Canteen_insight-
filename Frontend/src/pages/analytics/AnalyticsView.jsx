import React from 'react';
import { AnalyticsProvider } from '../../contexts/AnalyticsContext';
import AnalyticsHeader from '../../components/analytics/AnalyticsHeader';
import KPIGrid from '../../components/analytics/KPIGrid';
import AIInsightsSection from '../../components/analytics/AIInsightsSection';
import RevenueCharts from '../../components/analytics/RevenueCharts';
import SalesDistribution from '../../components/analytics/SalesDistribution';
import PaymentTokenAnalytics from '../../components/analytics/PaymentTokenAnalytics';

const AnalyticsView = () => {
  return (
    <AnalyticsProvider>
      <div className="max-w-7xl mx-auto pb-10">
        {/* Header with Date Filter */}
        <AnalyticsHeader />

        {/* Top Summary Cards */}
        <KPIGrid />

        {/* AI Business Insights Recommendations */}
        <AIInsightsSection />

        {/* Revenue Line Chart */}
        <RevenueCharts />

        {/* Sales Distribution & Top Products */}
        <SalesDistribution />

        {/* Inventory & Payments */}
        <PaymentTokenAnalytics />

      </div>
    </AnalyticsProvider>
  );
};

export default AnalyticsView;
