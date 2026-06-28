import { useParams, Link, useLocation } from "wouter";
import { useGetProvider, useListProviderReviews, useCreateBooking, useAddFavorite, useRemoveFavorite, getGetProviderQueryKey, getListProviderReviewsQueryKey, getListFavoritesQueryKey } from "@workspace/api-client-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, CheckCircle2, Clock, Heart, IndianRupee, MapPin, MessageSquare, ShieldCheck, Star, ThumbsUp, Zap } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { format } from "date-fns";

const bookingSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  scheduledAt: z.string().min(1, "Please select a date and time"),
  address: z.string().min(5, "Please provide a complete address"),
  notes: z.string().optional()
});

export default function ProviderDetail() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const [bookingOpen, setBookingOpen] = useState(false);

  const { data: provider, isLoading } = useGetProvider(id!, {
    query: { enabled: !!id, queryKey: getGetProviderQueryKey(id!) }
  });

  const { data: reviews, isLoading: isLoadingReviews } = useListProviderReviews(id!, {
    query: { enabled: !!id, queryKey: getListProviderReviewsQueryKey(id!) }
  });

  const createBooking = useCreateBooking();
  const addFavorite = useAddFavorite();
  const removeFavorite = useRemoveFavorite();

  const form = useForm<z.infer<typeof bookingSchema>>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      title: "",
      scheduledAt: "",
      address: "Indira Nagar, Bengaluru",
      notes: ""
    }
  });

  const onSubmit = async (data: z.infer<typeof bookingSchema>) => {
    try {
      const res = await createBooking.mutateAsync({
        data: {
          providerId: id!,
          title: data.title,
          scheduledAt: new Date(data.scheduledAt).toISOString(),
          address: data.address,
          notes: data.notes
        }
      });
      setBookingOpen(false);
      setLocation(`/bookings/${res.id}`);
    } catch (e) {
      console.error(e);
    }
  };

  const toggleFavorite = async () => {
    if (!provider) return;
    try {
      if (provider.isFavorite) {
        await removeFavorite.mutateAsync({ providerId: id! });
      } else {
        await addFavorite.mutateAsync({ data: { providerId: id! } });
      }
      queryClient.invalidateQueries({ queryKey: getGetProviderQueryKey(id!) });
      queryClient.invalidateQueries({ queryKey: getListFavoritesQueryKey() });
    } catch (e) {
      console.error(e);
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="h-64 w-full rounded-xl mb-8" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-8">
            <Skeleton className="h-32 w-full rounded-xl" />
            <Skeleton className="h-64 w-full rounded-xl" />
          </div>
          <div className="space-y-6">
            <Skeleton className="h-48 w-full rounded-xl" />
            <Skeleton className="h-48 w-full rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!provider) return <div>Provider not found</div>;

  return (
    <div className="min-h-screen bg-muted/20 pb-24">
      {/* Hero Header */}
      <div className="bg-primary/5 pt-8 pb-16 relative border-b border-primary/10">
        <div className="container mx-auto px-4">
          <Button variant="ghost" size="sm" asChild className="mb-6 -ml-2 text-muted-foreground hover:text-foreground">
            <Link href="/providers"><ArrowLeft className="h-4 w-4 mr-2" /> Back to Search</Link>
          </Button>

          <div className="flex flex-col md:flex-row gap-6 items-start">
            <Avatar className="h-32 w-32 border-4 border-background shadow-md">
              <AvatarImage src={provider.profileImage} alt={provider.name} className="object-cover" />
              <AvatarFallback>{provider.name.charAt(0)}</AvatarFallback>
            </Avatar>
            
            <div className="flex-1 w-full">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h1 className="text-3xl font-bold font-serif">{provider.name}</h1>
                    {provider.verified && (
                      <Badge variant="secondary" className="bg-blue-100 text-blue-700 border-none px-1.5 py-0.5 flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3" /> Verified
                      </Badge>
                    )}
                  </div>
                  <h2 className="text-xl text-muted-foreground font-medium">{provider.shopName}</h2>
                  <p className="text-sm text-muted-foreground italic mt-1">{provider.tagline}</p>
                </div>
                
                <div className="flex items-center gap-2 self-start">
                  <Button variant="outline" size="icon" onClick={toggleFavorite} className={provider.isFavorite ? "text-red-500 bg-red-50 border-red-200" : ""}>
                    <Heart className={`h-5 w-5 ${provider.isFavorite ? "fill-current" : ""}`} />
                  </Button>
                  <Button onClick={() => setBookingOpen(true)} className="gap-2">
                    <Zap className="h-4 w-4" /> Book Now
                  </Button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-3 mt-6">
                <div className="flex items-center gap-2 bg-amber-50 text-amber-900 px-3 py-1.5 rounded-md border border-amber-200">
                  <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
                  <span className="font-bold">{provider.rating}</span>
                  <span className="text-amber-700/80 text-sm">({provider.reviewCount} reviews)</span>
                </div>
                <div className="flex items-center gap-2 text-sm font-medium">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span>{provider.distanceKm} km away</span>
                </div>
                <div className="flex items-center gap-2 text-sm font-medium">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span>{provider.etaMinutes} min ETA</span>
                </div>
                <div className="flex items-center gap-2 text-sm font-medium">
                  <ShieldCheck className="h-4 w-4 text-muted-foreground" />
                  <span>{provider.experienceYears} Years Exp.</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 -mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            <Card className="border-none shadow-sm ring-1 ring-border/50">
              <CardHeader>
                <CardTitle className="text-xl">About</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">{provider.bio}</p>
                
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-8 border-t">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">{provider.servicesCompleted}</div>
                    <div className="text-xs text-muted-foreground font-medium uppercase mt-1">Jobs Done</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">{Math.round(provider.completionRate * 100)}%</div>
                    <div className="text-xs text-muted-foreground font-medium uppercase mt-1">Completion</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">{Math.round(provider.onTimeRate * 100)}%</div>
                    <div className="text-xs text-muted-foreground font-medium uppercase mt-1">On Time</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">&lt;{provider.responseTimeMinutes}m</div>
                    <div className="text-xs text-muted-foreground font-medium uppercase mt-1">Response</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm ring-1 ring-border/50">
              <CardHeader>
                <CardTitle className="text-xl">Services & Prices</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="divide-y">
                  {provider.services?.map((svc, i) => (
                    <div key={i} className="py-3 flex justify-between items-center group">
                      <span className="font-medium group-hover:text-primary transition-colors">{svc.name}</span>
                      <div className="flex items-center gap-1 font-semibold">
                        <IndianRupee className="h-4 w-4 text-muted-foreground" />
                        {svc.price} <span className="text-muted-foreground font-normal text-sm">/ {svc.unit}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {provider.gallery && provider.gallery.length > 0 && (
              <Card className="border-none shadow-sm ring-1 ring-border/50">
                <CardHeader>
                  <CardTitle className="text-xl">Work Gallery</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {provider.gallery.map((img, i) => (
                      <div key={i} className="aspect-square rounded-lg overflow-hidden bg-muted">
                        <img src={img} alt={`Gallery ${i}`} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            <Card className="border-none shadow-sm ring-1 ring-border/50">
              <CardHeader>
                <CardTitle className="text-xl flex items-center gap-2">
                  <MessageSquare className="h-5 w-5" /> Reviews
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isLoadingReviews ? (
                  <div className="space-y-4">
                    <Skeleton className="h-24 w-full" />
                    <Skeleton className="h-24 w-full" />
                  </div>
                ) : reviews?.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">No reviews yet.</p>
                ) : (
                  <div className="divide-y">
                    {reviews?.map((review) => (
                      <div key={review.id} className="py-5 first:pt-0 last:pb-0">
                        <div className="flex justify-between items-start mb-2">
                          <div className="font-medium">{review.customerName}</div>
                          <div className="flex items-center gap-0.5">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star key={i} className={`h-3.5 w-3.5 ${i < review.rating ? 'fill-amber-500 text-amber-500' : 'fill-muted text-muted'}`} />
                            ))}
                          </div>
                        </div>
                        <div className="text-xs text-muted-foreground mb-3 flex items-center gap-2">
                          <span>{format(new Date(review.createdAt), 'MMM d, yyyy')}</span>
                          <span>•</span>
                          <span className="text-primary">{review.serviceLabel}</span>
                        </div>
                        <p className="text-sm text-foreground/90">{review.comment}</p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="sticky top-24">
              <Card className="border-none shadow-md ring-1 ring-primary/20 overflow-hidden">
                <div className="h-1.5 w-full bg-primary" />
                <CardContent className="p-6">
                  <h3 className="font-bold text-lg mb-2">Hire {provider.name}</h3>
                  <div className="flex items-center gap-2 text-2xl font-bold text-primary mb-6">
                    ₹{provider.hourlyRate} <span className="text-sm text-muted-foreground font-normal">/ hr base</span>
                  </div>
                  
                  <div className="space-y-4 mb-6 text-sm">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center text-green-600 shrink-0">
                        <CheckCircle2 className="h-4 w-4" />
                      </div>
                      <span>Background checked & verified</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 shrink-0">
                        <ShieldCheck className="h-4 w-4" />
                      </div>
                      <span>Service guarantee included</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 shrink-0">
                        <ThumbsUp className="h-4 w-4" />
                      </div>
                      <span>Highly recommended locally</span>
                    </div>
                  </div>

                  <Dialog open={bookingOpen} onOpenChange={setBookingOpen}>
                    <DialogTrigger asChild>
                      <Button size="lg" className="w-full gap-2 text-base h-12 shadow-sm">
                        <Zap className="h-5 w-5" /> Book Now
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[425px]">
                      <DialogHeader>
                        <DialogTitle>Book {provider.name}</DialogTitle>
                        <DialogDescription>
                          Fill out the details to schedule your service.
                        </DialogDescription>
                      </DialogHeader>
                      <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
                          <FormField
                            control={form.control}
                            name="title"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>What do you need help with?</FormLabel>
                                <FormControl>
                                  <Input placeholder="e.g. Fix leaking kitchen sink" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name="scheduledAt"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Date & Time</FormLabel>
                                <FormControl>
                                  <Input type="datetime-local" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name="address"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Address</FormLabel>
                                <FormControl>
                                  <Input {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name="notes"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Additional Notes (Optional)</FormLabel>
                                <FormControl>
                                  <Textarea placeholder="Any specific details..." className="resize-none" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <DialogFooter className="pt-4">
                            <Button type="button" variant="outline" onClick={() => setBookingOpen(false)}>Cancel</Button>
                            <Button type="submit" disabled={createBooking.isPending}>
                              {createBooking.isPending ? "Booking..." : "Confirm Booking"}
                            </Button>
                          </DialogFooter>
                        </form>
                      </Form>
                    </DialogContent>
                  </Dialog>
                  
                  <p className="text-xs text-center text-muted-foreground mt-4">
                    You won't be charged until the job is done.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}