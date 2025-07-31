import { Switch, Route, Redirect } from "wouter";
import { useState, useEffect } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/use-auth";
import { ThemeProvider } from "@/hooks/use-theme";
import Login from "@/pages/login";
import Dashboard from "@/pages/dashboard";
import Calendar from "@/pages/calendar";
import CallConversations from "@/pages/call-conversations";
import VoiceAnalytics from "@/pages/voice-analytics";
import CallInsights from "@/pages/call-insights";
import SentimentAnalysis from "@/pages/sentiment-analysis";
import Reports from "@/pages/reports";
import TeamManagement from "@/pages/team-management";
import Settings from "@/pages/settings";
import Translations from "@/pages/translations";
import Services from "@/pages/services";
import BusinessHours from "@/pages/business-hours";
import BusinessPhones from "@/pages/business-phones";
import Customers from "@/pages/customers";
import DatabaseBrowser from "@/pages/database-browser";
import DashboardLayout from "@/components/layout/dashboard-layout";
import NotFound from "@/pages/not-found";
import AuthCallback from "@/pages/auth-callback";

function Router() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check authentication status on app load
    const checkAuth = () => {
      const token = localStorage.getItem('authToken');
      const adminName = localStorage.getItem('adminName');
      const adminEmail = localStorage.getItem('adminEmail');
      
      // Check if user is authenticated via social login or regular login
      if (token && (adminName || adminEmail)) {
        setIsAuthenticated(true);
      } else {
        setIsAuthenticated(false);
      }
      setIsLoading(false);
    };

    checkAuth();

    // Listen for auth changes
    const handleStorageChange = () => {
      checkAuth();
    };

    window.addEventListener('storage', handleStorageChange);
    
    // Also listen for manual refresh after OAuth callback
    const handleFocus = () => {
      checkAuth();
    };
    
    window.addEventListener('focus', handleFocus);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('focus', handleFocus);
    };
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <Switch>
      <Route path="/login">
        {isAuthenticated ? (
          <Redirect to="/" />
        ) : (
          <Login onLoginSuccess={() => setIsAuthenticated(true)} />
        )}
      </Route>
      <Route path="/auth/:provider/callback" component={AuthCallback} />
      <Route path="/auth/callback/:provider" component={AuthCallback} />
      <Route path="/" nest>
        {!isAuthenticated ? (
          <Redirect to="/login" />
        ) : (
          <DashboardLayout>
            <Switch>
              <Route path="/" component={Dashboard} />
              <Route path="/calendar" component={Calendar} />
              <Route path="/call-conversations" component={CallConversations} />
              <Route path="/voice-analytics" component={VoiceAnalytics} />
              <Route path="/call-insights" component={CallInsights} />
              <Route path="/sentiment-analysis" component={SentimentAnalysis} />
              <Route path="/reports" component={Reports} />
              <Route path="/team-management" component={TeamManagement} />
              <Route path="/translations" component={Translations} />
              <Route path="/services" component={Services} />
              <Route path="/business-hours" component={BusinessHours} />
              <Route path="/business-phones" component={BusinessPhones} />
              <Route path="/customers" component={Customers} />
              <Route path="/database" component={DatabaseBrowser} />
              <Route path="/settings" component={Settings} />
              <Route component={NotFound} />
            </Switch>
          </DashboardLayout>
        )}
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light" storageKey="voxxell-theme">
        <AuthProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
