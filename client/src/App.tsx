import { Switch, Route, Redirect } from "wouter";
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

function Router() {
  return (
    <AppLayout>
      <Switch>
        <Route path="/">
          <Redirect to="/learn" replace />
        </Route>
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
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
