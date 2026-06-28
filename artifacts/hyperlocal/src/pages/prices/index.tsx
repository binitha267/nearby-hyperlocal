import { useGetPriceStats } from "@workspace/api-client-react";
import { ArrowLeft, TrendingDown, TrendingUp, Minus, Info, Tags } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export default function PricesDashboard() {
  const { data: stats, isLoading } = useGetPriceStats();

  const getTrendIcon = (trend: number) => {
    if (trend > 0) return <TrendingUp className="h-4 w-4 text-red-500" />;
    if (trend < 0) return <TrendingDown className="h-4 w-4 text-green-500" />;
    return <Minus className="h-4 w-4 text-muted-foreground" />;
  };

  const getTrendColor = (trend: number) => {
    if (trend > 0) return "text-red-500";
    if (trend < 0) return "text-green-500";
    return "text-muted-foreground";
  };

  return (
    <div className="min-h-screen bg-muted/20 pb-20">
      <div className="bg-background border-b sticky top-16 z-40">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center">
            <Button variant="ghost" size="icon" asChild className="mr-2">
              <Link href="/"><ArrowLeft className="h-5 w-5" /></Link>
            </Button>
            <h1 className="text-xl font-bold font-serif flex items-center gap-2">
              <Tags className="h-5 w-5 text-primary" /> Price Guide
            </h1>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-2">Local Pricing Data</h2>
          <p className="text-muted-foreground max-w-2xl">
            We track thousands of real quotes and bookings in Indira Nagar to bring you transparent, up-to-date pricing. Never overpay for home services again.
          </p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-48 rounded-xl" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {stats?.map((stat) => (
              <Card key={stat.category} className="border-none shadow-sm ring-1 ring-border/50 hover:shadow-md transition-shadow group overflow-hidden">
                <div className="h-1.5 w-full bg-primary/20 group-hover:bg-primary transition-colors" />
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start mb-1">
                    <CardTitle className="text-lg">{stat.categoryLabel}</CardTitle>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div className={`flex items-center gap-1 text-sm font-medium ${getTrendColor(stat.trend)} bg-muted/50 px-2 py-0.5 rounded-full`}>
                          {getTrendIcon(stat.trend)} {Math.abs(stat.trend)}%
                        </div>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Price trend vs last month</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  <CardDescription className="flex items-center justify-between">
                    <span>per {stat.unit}</span>
                    <span className="text-xs bg-muted px-2 py-0.5 rounded-full">Based on {stat.samples} jobs</span>
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-end justify-between mt-4">
                    <div>
                      <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wider font-medium">Average</p>
                      <div className="text-3xl font-bold text-foreground">₹{stat.average}</div>
                    </div>
                    
                    <div className="text-right">
                      <div className="text-xs text-muted-foreground mb-1 flex justify-end gap-4">
                        <span>Low</span>
                        <span>High</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm font-medium">
                        <span className="text-green-600/80">₹{stat.lowest}</span>
                        <div className="h-1.5 w-16 bg-gradient-to-r from-green-500/50 via-primary/50 to-red-500/50 rounded-full" />
                        <span className="text-red-600/80">₹{stat.highest}</span>
                      </div>
                    </div>
                  </div>
                  
                  <Button variant="outline" className="w-full mt-6" asChild>
                    <Link href={`/providers?category=${stat.category}`}>Find Pros</Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
        
        <div className="mt-12 bg-primary/5 rounded-xl p-6 border border-primary/10 flex items-start gap-4">
          <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
            <Info className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h4 className="font-bold mb-1">How we calculate prices</h4>
            <p className="text-sm text-muted-foreground leading-relaxed">
              These figures are aggregated from actual accepted quotes and completed bookings on the Nearby platform within your neighborhood over the last 30 days. They exclude materials and focus purely on labor and service fees.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}