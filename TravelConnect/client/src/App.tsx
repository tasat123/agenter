import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useTravelStore } from "./store/travel-store";
import { Header } from "./components/Header";
import { BottomNavigation } from "./components/BottomNavigation";

// Pages
import OnboardingPage from "./pages/onboarding";
import PlaceDetailPage from "./pages/place-detail";
import ChatPage from "./pages/chat";
import VoiceChatPage from "./pages/voice-chat";
import HomePage from "./pages/home";
import CalendarPage from "./pages/calendar";
import UserPage from "./pages/user";
import MapPage from "./pages/map.tsx";
import NotFound from "@/pages/not-found";

function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="max-w-md mx-auto bg-white dark:bg-gray-900 min-h-screen relative pb-24">
      {children}
      <BottomNavigation />
    </div>
  );
}

function Router() {
  const { hasCompletedOnboarding } = useTravelStore();

  return (
    <Switch>
      <Route path="/onboarding">
        <OnboardingPage />
      </Route>
      
      <Route path="/home">
        {hasCompletedOnboarding ? (
          <AppLayout><HomePage /></AppLayout>
        ) : (
          <Redirect to="/onboarding" />
        )}
      </Route>
      
      <Route path="/chat">
        {hasCompletedOnboarding ? (
          <AppLayout><ChatPage /></AppLayout>
        ) : (
          <Redirect to="/onboarding" />
        )}
      </Route>
      
      <Route path="/voice">
        {hasCompletedOnboarding ? (
          <AppLayout><VoiceChatPage /></AppLayout>
        ) : (
          <Redirect to="/onboarding" />
        )}
      </Route>
      
      <Route path="/map">
        {hasCompletedOnboarding ? (
          <AppLayout><MapPage /></AppLayout>
        ) : (
          <Redirect to="/onboarding" />
        )}
      </Route>
      
      <Route path="/calendar">
        {hasCompletedOnboarding ? (
          <AppLayout><CalendarPage /></AppLayout>
        ) : (
          <Redirect to="/onboarding" />
        )}
      </Route>
      
      <Route path="/user">
        {hasCompletedOnboarding ? (
          <AppLayout><UserPage /></AppLayout>
        ) : (
          <Redirect to="/onboarding" />
        )}
      </Route>

      <Route path="/place/:id">
        {hasCompletedOnboarding ? (
          <AppLayout><PlaceDetailPage /></AppLayout>
        ) : (
          <Redirect to="/onboarding" />
        )}
      </Route>

      <Route path="/voice-chat">
        {hasCompletedOnboarding ? (
          <AppLayout><VoiceChatPage /></AppLayout>
        ) : (
          <Redirect to="/onboarding" />
        )}
      </Route>
      
      <Route path="/">
        {hasCompletedOnboarding ? (
          <Redirect to="/chat" />
        ) : (
          <Redirect to="/onboarding" />
        )}
      </Route>
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
