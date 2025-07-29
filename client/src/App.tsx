import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/use-auth";
import { ThemeProvider } from "@/hooks/use-theme";
import Login from "@/pages/login";
import Dashboard from "@/pages/dashboard";
import Calendar from "@/pages/calendar";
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

function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="/" nest>
        <DashboardLayout>
          <Switch>
            <Route path="/" component={Dashboard} />
            <Route path="/calendar" component={Calendar} />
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
