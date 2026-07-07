import React, { createContext, useContext, useState } from 'react';

const AnalyticsContext = createContext();

export const AnalyticsProvider = ({ children }) => {
  const [dateRange, setDateRange] = useState('last30Days');

  return (
    <AnalyticsContext.Provider value={{ dateRange, setDateRange }}>
      {children}
    </AnalyticsContext.Provider>
  );
};

export const useAnalytics = () => {
  return useContext(AnalyticsContext);
};
