import React from "react";
import { BrowserRouter, Routes as RouterRoutes, Route } from "react-router-dom";
import ScrollToTop from "components/ScrollToTop";
import ErrorBoundary from "components/ErrorBoundary";
import NotFound from "pages/NotFound";
import LoginPage from './pages/login';
import SystemConfiguration from './pages/system-configuration';
import LiveCallMonitoring from './pages/live-call-monitoring';
import QualifiedLeadsManagement from './pages/qualified-leads-management';
import CallHistoryAnalytics from './pages/call-history-analytics';
import RealTimeDashboard from './pages/real-time-dashboard';

const Routes = () => {
  return (
    <BrowserRouter>
      <ErrorBoundary>
      <ScrollToTop />
      <RouterRoutes>
        {/* Define your route here */}
        <Route path="/" element={<CallHistoryAnalytics />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/system-configuration" element={<SystemConfiguration />} />
        <Route path="/live-call-monitoring" element={<LiveCallMonitoring />} />
        <Route path="/qualified-leads-management" element={<QualifiedLeadsManagement />} />
        <Route path="/call-history-analytics" element={<CallHistoryAnalytics />} />
        <Route path="/real-time-dashboard" element={<RealTimeDashboard />} />
        <Route path="*" element={<NotFound />} />
      </RouterRoutes>
      </ErrorBoundary>
    </BrowserRouter>
  );
};

export default Routes;
