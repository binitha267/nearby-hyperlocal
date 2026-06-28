import { Link, useLocation } from "wouter";
import { useListFavorites, useRemoveFavorite, useCreateBooking, getListFavoritesQueryKey, getGetProviderQueryKey } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Heart, HeartOff, IndianRupee, MapPin, Star, Zap } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

const bookingSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  scheduledAt: z.string().min(1, "Please select a date and time"),
  address: z.string().min(5, "Please provide a complete address"),
  notes: z.string().optional()
});

export default function FavoritesList() {
  const { data: favorites, isLoading } = useListFavorites();
  const removeFavorite = useRemoveFavorite();
  const createBooking = useCreateBooking();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [bookingProviderId, setBookingProviderId] = useState<string | null>(null);

  const form = useForm<z.infer<typeof bookingSchema>>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      title: "",
      scheduledAt: "",
      address: "Indira Nagar, Bengaluru",
      notes: ""
    }
  });

  const handleRemoveFavorite = async (e: React.MouseEvent, providerId: string) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await removeFavorite.mutateAsync({ providerId });
      queryClient.invalidateQueries({ queryKey: getListFavoritesQueryKey() });
      queryClient.invalidateQueries({ queryKey: getGetProviderQueryKey(providerId) });
      toast({ title: "Removed from favorites" });
    } catch (err) {
      console.error(err);
      toast({ title: "Error removing favorite", variant: "destructive" });
    }
  };

  const onSubmit = async (data: z.infer<typeof bookingSchema>) => {
    if (!bookingProviderId) return;
    try {
      const res = await createBooking.mutateAsync({
        data: {
          providerId: bookingProviderId,
          title: data.title,
          scheduledAt: new Date(data.scheduledAt).toISOString(),
          address: data.address,
          notes: data.notes
        }
      });
      setBookingProviderId(null);
      form.reset();
      setLocation(`/bookings/${res.id}`);
    } catch (e) {
      console.error(e);
      toast({ title: "Error booking provider", variant: "destructive" });
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold font-serif flex items-center gap-2">
            <Heart className="h-6 w-6 text-primary fill-primary" /> My Favorites
          </h1>
          <p className="text-muted-foreground">Your trusted local professionals.</p>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-64 rounded-xl" />)}
        </div>
      ) : favorites?.length === 0 ? (
        <div className="text-center py-20 bg-muted/30 rounded-xl border border-dashed">
          <HeartOff className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold">No favorites yet</h3>
          <p className="text-muted-foreground mb-6">Save providers you like for quick booking later.</p>
          <Button asChild>
            <Link href="/providers">Browse Pros</Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {favorites?.map((provider) => (
            <Card key={provider.id} className="hover-elevate border-none shadow-sm transition-all overflow-hidden group flex flex-col">
              <div className="relative h-24 bg-primary/10">
                <Button 
                  variant="secondary" 
                  size="icon" 
                  className="absolute top-2 right-2 h-8 w-8 rounded-full bg-background/50 backdrop-blur hover:bg-background/80 text-red-500 z-10"
                  onClick={(e) => handleRemoveFavorite(e, provider.id)}
                >
                  <Heart className="h-4 w-4 fill-current" />
                </Button>
                {provider.verified && (
                  <div className="absolute top-2 left-2 bg-background/90 backdrop-blur-sm text-primary text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1">
                    <CheckCircle2 className="h-3 w-3" /> Verified
                  </div>
                )}
                <div className="absolute -bottom-8 left-4">
                  <Avatar className="h-16 w-16 border-4 border-background shadow-sm">
                    <AvatarImage src={provider.profileImage} alt={provider.name} className="object-cover" />
                    <AvatarFallback>{provider.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                </div>
              </div>
              <CardContent className="pt-10 pb-5 px-5 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-1">
                  <Link href={`/providers/${provider.id}`} className="hover:underline flex-1 min-w-0">
                    <h3 className="font-bold text-lg leading-tight truncate group-hover:text-primary transition-colors">{provider.name}</h3>
                    <p className="text-sm text-muted-foreground font-medium truncate">{provider.shopName}</p>
                  </Link>
                </div>
                
                <div className="flex items-center gap-2 mt-2 mb-4">
                  <Badge variant="secondary" className="flex items-center gap-1 bg-amber-100 text-amber-800 border-none px-1.5">
                    <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                    {provider.rating}
                  </Badge>
                  <span className="text-xs text-muted-foreground px-2 py-0.5 bg-muted rounded">{provider.categoryLabel}</span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground mt-auto">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5" />
                    <span>{provider.distanceKm} km</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <IndianRupee className="h-3.5 w-3.5" />
                    <span>₹{provider.hourlyRate}/hr</span>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t w-full flex gap-2">
                  <Button variant="outline" className="flex-1" asChild>
                    <Link href={`/providers/${provider.id}`}>Profile</Link>
                  </Button>
                  <Dialog open={bookingProviderId === provider.id} onOpenChange={(open) => !open && setBookingProviderId(null)}>
                    <DialogTrigger asChild>
                      <Button className="flex-1 gap-1" onClick={() => setBookingProviderId(provider.id)}>
                        <Zap className="h-3.5 w-3.5" /> Rebook
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[425px]">
                      <DialogHeader>
                        <DialogTitle>Rebook {provider.name}</DialogTitle>
                        <DialogDescription>
                          Fill out the details to schedule your service.
                        </DialogDescription>
                      </DialogHeader>
                      <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
                          <FormField control={form.control} name="title" render={({ field }) => (
                            <FormItem>
                              <FormLabel>What do you need help with?</FormLabel>
                              <FormControl><Input placeholder="e.g. Fix leaking kitchen sink" {...field} /></FormControl>
                              <FormMessage />
                            </FormItem>
                          )} />
                          <FormField control={form.control} name="scheduledAt" render={({ field }) => (
                            <FormItem>
                              <FormLabel>Date & Time</FormLabel>
                              <FormControl><Input type="datetime-local" {...field} /></FormControl>
                              <FormMessage />
                            </FormItem>
                          )} />
                          <FormField control={form.control} name="address" render={({ field }) => (
                            <FormItem>
                              <FormLabel>Address</FormLabel>
                              <FormControl><Input {...field} /></FormControl>
                              <FormMessage />
                            </FormItem>
                          )} />
                          <FormField control={form.control} name="notes" render={({ field }) => (
                            <FormItem>
                              <FormLabel>Additional Notes (Optional)</FormLabel>
                              <FormControl><Textarea placeholder="Any specific details..." className="resize-none" {...field} /></FormControl>
                              <FormMessage />
                            </FormItem>
                          )} />
                          <DialogFooter className="pt-4">
                            <Button type="button" variant="outline" onClick={() => setBookingProviderId(null)}>Cancel</Button>
                            <Button type="submit" disabled={createBooking.isPending}>
                              {createBooking.isPending ? "Booking..." : "Confirm Booking"}
                            </Button>
                          </DialogFooter>
                        </form>
                      </Form>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}