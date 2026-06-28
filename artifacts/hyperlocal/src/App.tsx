import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/layout";
import NotFound from "@/pages/not-found";

// Pages
import Discover from "@/pages/discover";
import Providers from "@/pages/providers";
import ProviderDetail from "@/pages/providers/[id]";
import RequestNew from "@/pages/request/new";
import RequestsList from "@/pages/requests";
import RequestDetail from "@/pages/requests/[id]";
import BookingsList from "@/pages/bookings";
import BookingDetail from "@/pages/bookings/[id]";
import FavoritesList from "@/pages/favorites";
import PricesDashboard from "@/pages/prices";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000,
    },
  },
});

function AppRouter() {
  return (
    <Switch>
      <Route path="/" component={() => <Layout><Discover /></Layout>} />
      <Route path="/providers" component={() => <Layout><Providers /></Layout>} />
      <Route path="/providers/:id" component={() => <Layout><ProviderDetail /></Layout>} />
      <Route path="/request/new" component={() => <Layout><RequestNew /></Layout>} />
      <Route path="/requests" component={() => <Layout><RequestsList /></Layout>} />
      <Route path="/requests/:id" component={() => <Layout><RequestDetail /></Layout>} />
      <Route path="/bookings" component={() => <Layout><BookingsList /></Layout>} />
      <Route path="/bookings/:id" component={() => <Layout><BookingDetail /></Layout>} />
      <Route path="/favorites" component={() => <Layout><FavoritesList /></Layout>} />
      <Route path="/prices" component={() => <Layout><PricesDashboard /></Layout>} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AppRouter />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
