import { useState } from "react";
import { Link } from "wouter";
import { useListProviders, useListCategories } from "@workspace/api-client-react";
import { MapPin, Search, Star, Clock, Filter, Map as MapIcon, List, IndianRupee, Heart, CheckCircle2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";

export default function Providers() {
  const [view, setView] = useState<"list" | "map">("list");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>("");
  const [sort, setSort] = useState<any>("rating");
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  const { data: categories } = useListCategories();
  const { data: providers, isLoading } = useListProviders({
    search: search || undefined,
    category: category || undefined,
    sort: sort || undefined,
    favoritesOnly: favoritesOnly ? true : undefined
  });

  return (
    <div className="min-h-screen bg-muted/30 pb-20">
      <div className="bg-background border-b sticky top-16 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
            <h1 className="text-2xl font-bold font-serif">Browse Pros</h1>
            
            <div className="flex items-center gap-2 w-full md:w-auto">
              <div className="relative flex-1 md:w-64">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Search pros or shops..." 
                  className="pl-9"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div className="flex items-center bg-muted rounded-md p-1 border">
                <Button
                  variant={view === "list" ? "secondary" : "ghost"}
                  size="sm"
                  className="h-8 px-3"
                  onClick={() => setView("list")}
                >
                  <List className="h-4 w-4 mr-1" /> List
                </Button>
                <Button
                  variant={view === "map" ? "secondary" : "ghost"}
                  size="sm"
                  className="h-8 px-3"
                  onClick={() => setView("map")}
                >
                  <MapIcon className="h-4 w-4 mr-1" /> Map
                </Button>
              </div>
            </div>
          </div>
          
          <div className="flex flex-wrap items-center gap-3 mt-4 pt-4 border-t">
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="w-[160px] h-9">
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories?.map(c => (
                  <SelectItem key={c.slug} value={c.slug}>{c.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={sort} onValueChange={setSort}>
              <SelectTrigger className="w-[140px] h-9">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="rating">Highest Rated</SelectItem>
                <SelectItem value="distance">Closest</SelectItem>
                <SelectItem value="price">Lowest Price</SelectItem>
                <SelectItem value="eta">Fastest ETA</SelectItem>
              </SelectContent>
            </Select>

            <div className="flex items-center gap-2 px-3 py-1.5 bg-background border rounded-md h-9 text-sm">
              <Switch id="favorites" checked={favoritesOnly} onCheckedChange={setFavoritesOnly} />
              <label htmlFor="favorites" className="cursor-pointer flex items-center gap-1 font-medium">
                <Heart className={`h-4 w-4 ${favoritesOnly ? 'fill-primary text-primary' : ''}`} /> 
                Saved only
              </label>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {view === "list" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {isLoading ? (
              Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-64 rounded-xl" />)
            ) : providers?.length === 0 ? (
              <div className="col-span-full py-20 text-center">
                <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-muted mb-4">
                  <Search className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-semibold">No pros found</h3>
                <p className="text-muted-foreground">Try adjusting your filters or search term.</p>
                <Button variant="outline" className="mt-4" onClick={() => { setSearch(""); setCategory(""); setFavoritesOnly(false); }}>
                  Clear Filters
                </Button>
              </div>
            ) : (
              providers?.map((provider) => (
                <Link key={provider.id} href={`/providers/${provider.id}`}>
                  <Card className="hover-elevate cursor-pointer border-none shadow-sm transition-all overflow-hidden group">
                    <div className="relative h-32 bg-primary/10">
                      {provider.verified && (
                        <div className="absolute top-2 right-2 bg-background/90 backdrop-blur-sm text-primary text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1">
                          <CheckCircle2 className="h-3 w-3" /> Verified
                        </div>
                      )}
                      <div className="absolute -bottom-10 left-4">
                        <Avatar className="h-20 w-20 border-4 border-background shadow-sm">
                          <AvatarImage src={provider.profileImage} alt={provider.name} className="object-cover" />
                          <AvatarFallback>{provider.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                      </div>
                    </div>
                    <CardContent className="pt-12 pb-5 px-5">
                      <div className="flex justify-between items-start mb-1">
                        <div>
                          <h3 className="font-bold text-lg leading-tight group-hover:text-primary transition-colors">{provider.name}</h3>
                          <p className="text-sm text-muted-foreground font-medium">{provider.shopName}</p>
                        </div>
                        <Badge variant="secondary" className="flex items-center gap-1 bg-amber-100 text-amber-800 border-none">
                          <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                          {provider.rating}
                        </Badge>
                      </div>
                      
                      <div className="mt-3 mb-4 inline-block px-2 py-1 bg-muted rounded text-xs font-medium text-muted-foreground">
                        {provider.categoryLabel}
                      </div>

                      <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-sm text-muted-foreground border-t pt-4">
                        <div className="flex items-center gap-1.5">
                          <MapPin className="h-4 w-4 text-primary/70" />
                          <span>{provider.distanceKm} km</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Clock className="h-4 w-4 text-blue-500/70" />
                          <span>{provider.etaMinutes} min ETA</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <IndianRupee className="h-4 w-4 text-green-600/70" />
                          <span>₹{provider.hourlyRate}/hr</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <div className={`h-2 w-2 rounded-full ${provider.availability === 'available' ? 'bg-green-500' : 'bg-amber-500'}`} />
                          <span className="capitalize">{provider.availability}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))
            )}
          </div>
        ) : (
          <div className="bg-muted rounded-xl h-[600px] border flex items-center justify-center relative overflow-hidden">
            {/* Fake map background */}
            <div className="absolute inset-0 opacity-10" 
                 style={{ backgroundImage: 'radial-gradient(#156045 1px, transparent 1px)', backgroundSize: '24px 24px' }}>
            </div>
            
            {isLoading ? (
              <div className="flex flex-col items-center">
                <Search className="h-8 w-8 text-primary animate-pulse mb-4" />
                <p className="font-medium text-muted-foreground">Finding pros near you...</p>
              </div>
            ) : providers?.length === 0 ? (
               <div className="bg-background/80 backdrop-blur-sm p-6 rounded-lg shadow-sm border text-center z-10">
                 <p className="font-medium">No pros found in this area</p>
               </div>
            ) : (
              providers?.map((provider, i) => (
                <div 
                  key={provider.id}
                  className="absolute transform -translate-x-1/2 -translate-y-1/2 group cursor-pointer"
                  style={{ 
                    // Fake positions just for demo
                    left: `${15 + (i * 23) % 70}%`, 
                    top: `${20 + (i * 31) % 60}%` 
                  }}
                >
                  <div className="relative">
                    <div className="h-10 w-10 bg-primary text-primary-foreground rounded-full flex items-center justify-center shadow-md border-2 border-background z-10 relative">
                      <Avatar className="h-8 w-8 border border-transparent">
                         <AvatarImage src={provider.profileImage} />
                         <AvatarFallback>{provider.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                    </div>
                    <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-primary rotate-45 z-0"></div>
                    
                    {/* Hover card */}
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 w-48 bg-background rounded-lg shadow-lg border p-3 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none group-hover:pointer-events-auto z-50">
                      <h4 className="font-bold text-sm truncate">{provider.name}</h4>
                      <p className="text-xs text-muted-foreground truncate mb-1">{provider.shopName}</p>
                      <div className="flex items-center justify-between text-xs mt-2 font-medium">
                        <span className="flex items-center gap-0.5"><Star className="h-3 w-3 fill-amber-500 text-amber-500"/> {provider.rating}</span>
                        <span>{provider.distanceKm}km</span>
                      </div>
                      <Button size="sm" className="w-full mt-2 h-7 text-xs" asChild>
                        <Link href={`/providers/${provider.id}`}>View Profile</Link>
                      </Button>
                    </div>
                  </div>
                </div>
              ))
            )}
            
            {/* User Location Pin */}
            <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2">
               <div className="h-4 w-4 bg-blue-500 rounded-full border-2 border-background shadow-md animate-pulse"></div>
               <div className="absolute -inset-4 bg-blue-500/20 rounded-full animate-ping"></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}