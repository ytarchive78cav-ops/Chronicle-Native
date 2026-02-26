import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "./pages/Home";
import EditEntry from "./pages/EditEntry";
import ViewEntry from "./pages/ViewEntry";
import YearlyReview from "./pages/YearlyReview";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/entry/:year/:month/edit" component={EditEntry} />
      <Route path="/entry/:year/:month" component={ViewEntry} />
      <Route path="/year/:year" component={YearlyReview} />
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
