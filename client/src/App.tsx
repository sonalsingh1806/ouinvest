import { Switch, Route, Redirect, useLocation, useSearch } from "wouter";
import { Loader2 } from "lucide-react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import { AppLayout } from "@/components/layout/AppLayout";
import { Learning } from "@/pages/Learning";
import { Chapter } from "@/pages/Chapter";
import { Quiz } from "@/pages/Quiz";
import { Simulation } from "@/pages/Simulation";
import { WelcomeLesson } from "@/pages/WelcomeLesson";
import { ChapterComplete } from "@/pages/ChapterComplete";
import { Login, Signup } from "@/pages/Auth";
import { AuthProvider, useAuth } from "@/lib/auth";

function FullPageSpinner() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-[#f6f7fa]" aria-busy="true">
      <Loader2 className="h-6 w-6 animate-spin text-[#4164ae]" aria-label="Loading" />
    </div>
  );
}

// After logging in or signing up, continue to the page the learner originally asked for.
function AfterAuthRedirect() {
  const next = new URLSearchParams(useSearch()).get("next");
  const target = next && next.startsWith("/") && !next.startsWith("//") ? next : "/learn";
  return <Redirect to={target} replace />;
}

function Router() {
  const { user, isLoading } = useAuth();
  const [location] = useLocation();

  if (isLoading) return <FullPageSpinner />;

  if (!user) {
    return (
      <Switch>
        <Route path="/login" component={Login} />
        <Route path="/signup" component={Signup} />
        <Route>
          <Redirect
            to={location === "/" ? "/login" : `/login?next=${encodeURIComponent(location)}`}
            replace
          />
        </Route>
      </Switch>
    );
  }

  return (
    <AppLayout>
      <Switch>
        <Route path="/">
          <Redirect to="/learn" replace />
        </Route>
        <Route path="/login" component={AfterAuthRedirect} />
        <Route path="/signup" component={AfterAuthRedirect} />
        <Route path="/simulation" component={Simulation} />
        <Route path="/learn" component={Learning} />
        <Route path="/learn/financial-literacy/quiz">
          <Redirect to="/learn/financial-literacy/lesson/11" replace />
        </Route>
        <Route path="/learn/financial-literacy/complete" component={ChapterComplete} />
        <Route path="/learn/:lessonId/quiz" component={Quiz} />
        <Route path="/learn/:lessonId/lesson/:lessonNumber" component={WelcomeLesson} />
        <Route path="/learn/:lessonId" component={Chapter} />
        <Route component={NotFound} />
      </Switch>
    </AppLayout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
