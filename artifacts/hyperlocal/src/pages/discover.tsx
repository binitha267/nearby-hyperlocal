import { useGetDashboardSummary, useGetRecommendations, useGetTopProviders, useListCategories, useGetRecentActivity } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Activity, ArrowRight, CheckCircle2, ChevronRight, Clock, IndianRupee, MapPin, Sparkles, Star, TrendingUp, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";

export default function Discover() {
  const { data: summary, isLoading: isLoadingSummary } = useGetDashboardSummary();
  const { data: recommendations, isLoading: isLoadingRecs } = useGetRecommendations();
  const { data: topProviders, isLoading: isLoadingTopProviders } = useGetTopProviders({ limit: 4 });
  const { data: categories, isLoading: isLoadingCategories } = useListCategories();
  const { data: activity, isLoading: isLoadingActivity } = useGetRecentActivity();

  return (
    <div className="min-h-screen bg-muted/30 pb-20">
      {/* Hero Section */}
      <section className="bg-primary/5 border-b border-primary/10 pt-12 pb-16 px-4">
        <div className="container mx-auto max-w-5xl">
          <div className="flex flex-col md:flex-row justify-between gap-6 items-start md:items-end">
            <div>
              <h1 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-2">
                {summary?.greeting || "Hello, Aanya"}
              </h1>
              <p className="text-muted-foreground text-lg flex items-center gap-2">
                <MapPin className="h-5 w-5 text-primary" />
                Finding trusted pros near Indira Nagar
              </p>
            </div>
            <Button size="lg" className="rounded-full gap-2 shadow-sm font-semibold" asChild>
              <Link href="/request/new">
                <Zap className="h-5 w-5" />
                Post a Job
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <div className="container mx-auto max-w-5xl px-4 -mt-8 space-y-12">
        {/* Dashboard Summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {isLoadingSummary ? (
            Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)
          ) : (
            <>
              <Card className="shadow-sm border-none ring-1 ring-border/50">
                <CardContent className="p-6">
                  <div className="flex flex-col gap-2">
                    <Clock className="h-6 w-6 text-blue-500" />
                    <div className="text-2xl font-bold">{summary?.openRequests || 0}</div>
                    <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Open Requests</p>
                  </div>
                </CardContent>
              </Card>
              <Card className="shadow-sm border-none ring-1 ring-border/50">
                <CardContent className="p-6">
                  <div className="flex flex-col gap-2">
                    <CalendarCheckIcon className="h-6 w-6 text-orange-500" />
                    <div className="text-2xl font-bold">{summary?.activeBookings || 0}</div>
                    <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Active Bookings</p>
                  </div>
                </CardContent>
              </Card>
              <Card className="shadow-sm border-none ring-1 ring-border/50">
                <CardContent className="p-6">
                  <div className="flex flex-col gap-2">
                    <CheckCircle2 className="h-6 w-6 text-green-500" />
                    <div className="text-2xl font-bold">{summary?.completedThisMonth || 0}</div>
                    <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Done This Month</p>
                  </div>
                </CardContent>
              </Card>
              <Card className="shadow-sm border-none ring-1 ring-border/50">
                <CardContent className="p-6">
                  <div className="flex flex-col gap-2">
                    <IndianRupee className="h-6 w-6 text-primary" />
                    <div className="text-2xl font-bold">₹{summary?.lifetimeSavings || 0}</div>
                    <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Lifetime Savings</p>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </div>

        {/* Smart Recommendations */}
        {!isLoadingRecs && recommendations && recommendations.length > 0 && (
          <section>
            <div className="flex items-center gap-2 mb-6">
              <Sparkles className="h-5 w-5 text-amber-500" />
              <h2 className="text-xl font-bold tracking-tight">For Your Home</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {recommendations.map(rec => (
                <Card key={rec.id} className="overflow-hidden border-none shadow-sm group hover:shadow-md transition-shadow">
                  <div className="h-2 w-full" style={{ backgroundColor: rec.accentColor || "var(--primary)" }} />
                  <CardContent className="p-5">
                    <Badge variant="secondary" className="mb-3">{rec.categoryLabel}</Badge>
                    <h3 className="font-semibold text-lg mb-1 group-hover:text-primary transition-colors">{rec.title}</h3>
                    <p className="text-sm text-muted-foreground mb-4">{rec.reason}</p>
                    <div className="flex items-center justify-between mt-auto">
                      <span className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                        <Clock className="h-3 w-3" /> Due {rec.dueIn}
                      </span>
                      <Button variant="ghost" size="sm" className="h-8 px-2 text-primary" asChild>
                        <Link href={`/request/new?category=${rec.category}`}>
                          Book <ArrowRight className="h-4 w-4 ml-1" />
                        </Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        )}

        {/* Category Grid */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold tracking-tight">Services</h2>
            <Button variant="link" className="text-primary" asChild>
              <Link href="/prices">View Price Guide <ChevronRight className="h-4 w-4 ml-1" /></Link>
            </Button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {isLoadingCategories ? (
              Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)
            ) : (
              categories?.map(category => (
                <Link key={category.slug} href={`/providers?category=${category.slug}`}>
                  <Card className="hover-elevate cursor-pointer border-none shadow-sm transition-all h-full group">
                    <CardContent className="p-6 flex flex-col items-center text-center justify-center h-full gap-3">
                      <div className="h-12 w-12 rounded-full flex items-center justify-center bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                        <span className="text-2xl" dangerouslySetInnerHTML={{ __html: category.icon }} />
                      </div>
                      <div>
                        <h3 className="font-medium text-sm md:text-base">{category.label}</h3>
                        <p className="text-xs text-muted-foreground mt-1">avg. ₹{category.averagePrice}</p>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))
            )}
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Top Providers */}
          <section className="lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                <h2 className="text-xl font-bold tracking-tight">Top Rated Nearby</h2>
              </div>
              <Button variant="link" className="text-primary" asChild>
                <Link href="/providers">View All <ChevronRight className="h-4 w-4 ml-1" /></Link>
              </Button>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {isLoadingTopProviders ? (
                Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-40 rounded-xl" />)
              ) : (
                topProviders?.map(provider => (
                  <Card key={provider.id} className="border-none shadow-sm hover:shadow-md transition-shadow">
                    <CardContent className="p-4 flex gap-4">
                      <Avatar className="h-16 w-16 border ring-2 ring-background">
                        <AvatarImage src={provider.profileImage} alt={provider.name} />
                        <AvatarFallback>{provider.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="truncate">
                            <h3 className="font-semibold truncate">
                              <Link href={`/providers/${provider.id}`} className="hover:underline hover:text-primary">
                                {provider.name}
                              </Link>
                            </h3>
                            <p className="text-sm text-muted-foreground truncate">{provider.shopName}</p>
                          </div>
                          <Badge variant="secondary" className="shrink-0 flex items-center gap-1 bg-amber-100 text-amber-800 hover:bg-amber-100 border-none">
                            <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                            {provider.rating}
                          </Badge>
                        </div>
                        <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {provider.distanceKm}km</span>
                          <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {provider.etaMinutes}m ETA</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </section>

          {/* Activity Feed */}
          <section>
            <div className="flex items-center gap-2 mb-6">
              <Activity className="h-5 w-5 text-primary" />
              <h2 className="text-xl font-bold tracking-tight">Recent Activity</h2>
            </div>
            <Card className="border-none shadow-sm">
              <CardContent className="p-0">
                {isLoadingActivity ? (
                  <div className="p-6 space-y-4">
                    {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
                  </div>
                ) : (
                  <div className="divide-y divide-border/50">
                    {activity?.map((item) => (
                      <div key={item.id} className="p-4 flex gap-4 items-start hover:bg-muted/50 transition-colors">
                        <div className="mt-0.5 shrink-0 h-8 w-8 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                          <span dangerouslySetInnerHTML={{ __html: item.icon }} />
                        </div>
                        <div>
                          <p className="text-sm font-medium">{item.title}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{item.description}</p>
                          <p className="text-[10px] text-muted-foreground mt-1.5 uppercase tracking-wider">{item.at}</p>
                        </div>
                      </div>
                    ))}
                    {!activity?.length && (
                      <div className="p-8 text-center text-muted-foreground text-sm">
                        No recent activity.
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </section>
        </div>
      </div>
    </div>
  );
}

// Temporary icon stub
function CalendarCheckIcon(props: any) {
  return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line><path d="m9 16 2 2 4-4"></path></svg>;
}