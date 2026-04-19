import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import BusinessProfile from "@/pages/BusinessProfile";
import ForContractors from "@/pages/ForContractors";
import Home from "@/pages/Home";
import NotFound from "@/pages/NotFound";
import RequestListing from "@/pages/RequestListing";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/business/:slug" component={BusinessProfile} />
      <Route path="/request-listing" component={RequestListing} />
      <Route path="/for-contractors" component={ForContractors} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
