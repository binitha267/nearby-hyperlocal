import { useParams, Link } from "wouter";
import { useGetBooking, useCompleteBooking, useReviewBooking, getGetBookingQueryKey } from "@workspace/api-client-react";
import { ArrowLeft, CalendarIcon, CheckCircle2, IndianRupee, MapPin, Receipt, ShieldCheck, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";

const reviewSchema = z.object({
  rating: z.number().min(1).max(5),
  comment: z.string().min(5, "Please provide more details")
});

export default function BookingDetail() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [reviewOpen, setReviewOpen] = useState(false);

  const { data: booking, isLoading } = useGetBooking(id!, {
    query: { enabled: !!id, queryKey: getGetBookingQueryKey(id!) }
  });

  const completeBooking = useCompleteBooking();
  const reviewBooking = useReviewBooking();

  const form = useForm<z.infer<typeof reviewSchema>>({
    resolver: zodResolver(reviewSchema),
    defaultValues: {
      rating: 5,
      comment: ""
    }
  });

  const handleComplete = async () => {
    try {
      await completeBooking.mutateAsync({ id: id! });
      queryClient.invalidateQueries({ queryKey: getGetBookingQueryKey(id!) });
      toast({ title: "Booking Marked Complete", description: "Thanks for confirming!" });
    } catch (e) {
      console.error(e);
      toast({ title: "Error", description: "Could not mark complete.", variant: "destructive" });
    }
  };

  const onSubmitReview = async (data: z.infer<typeof reviewSchema>) => {
    try {
      await reviewBooking.mutateAsync({
        id: id!,
        data: { rating: data.rating, comment: data.comment }
      });
      setReviewOpen(false);
      queryClient.invalidateQueries({ queryKey: getGetBookingQueryKey(id!) });
      toast({ title: "Review Submitted", description: "Thanks for your feedback!" });
    } catch (e) {
      console.error(e);
      toast({ title: "Error", description: "Could not submit review.", variant: "destructive" });
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-3xl space-y-6">
        <Skeleton className="h-10 w-32" />
        <Skeleton className="h-40 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  if (!booking) return <div className="p-8 text-center">Booking not found</div>;

  return (
    <div className="min-h-screen bg-muted/20 pb-20">
      <div className="bg-background border-b sticky top-16 z-40">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center">
            <Button variant="ghost" size="icon" asChild className="mr-2">
              <Link href="/bookings"><ArrowLeft className="h-5 w-5" /></Link>
            </Button>
            <h1 className="text-xl font-bold font-serif">Booking #{booking.id.slice(0, 6)}</h1>
          </div>
          <Badge variant="outline" className="capitalize">{booking.status.replace('_', ' ')}</Badge>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-3xl space-y-6">
        {/* Provider Card */}
        <Card className="border-none shadow-sm ring-1 ring-border/50">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <Avatar className="h-16 w-16 border shadow-sm">
                <AvatarImage src={booking.profileImage} />
                <AvatarFallback>{booking.providerName.charAt(0)}</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <h2 className="font-bold text-lg">{booking.providerName}</h2>
                <p className="text-sm text-muted-foreground">{booking.shopName}</p>
                <div className="flex items-center gap-4 mt-4">
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`/providers/${booking.providerId}`}>View Profile</Link>
                  </Button>
                  {booking.status === 'in_progress' && (
                    <Button size="sm" onClick={handleComplete} disabled={completeBooking.isPending}>
                      {completeBooking.isPending ? "Updating..." : "Mark Complete"}
                    </Button>
                  )}
                  {booking.status === 'completed' && !booking.hasReview && (
                    <Dialog open={reviewOpen} onOpenChange={setReviewOpen}>
                      <DialogTrigger asChild>
                        <Button size="sm">Leave a Review</Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Rate your experience</DialogTitle>
                          <DialogDescription>How did {booking.providerName} do?</DialogDescription>
                        </DialogHeader>
                        <Form {...form}>
                          <form onSubmit={form.handleSubmit(onSubmitReview)} className="space-y-4">
                            <FormField
                              control={form.control}
                              name="rating"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Rating</FormLabel>
                                  <FormControl>
                                    <div className="flex items-center gap-2">
                                      {[1, 2, 3, 4, 5].map((star) => (
                                        <Star
                                          key={star}
                                          className={`h-8 w-8 cursor-pointer ${star <= field.value ? 'fill-amber-500 text-amber-500' : 'text-muted-foreground'}`}
                                          onClick={() => field.onChange(star)}
                                        />
                                      ))}
                                    </div>
                                  </FormControl>
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name="comment"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Comment</FormLabel>
                                  <FormControl>
                                    <Textarea placeholder="Share details of your experience..." {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <DialogFooter>
                              <Button type="submit" disabled={reviewBooking.isPending}>Submit Review</Button>
                            </DialogFooter>
                          </form>
                        </Form>
                      </DialogContent>
                    </Dialog>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Details & Invoice */}
        <div className="grid md:grid-cols-2 gap-6">
          <Card className="border-none shadow-sm ring-1 ring-border/50">
            <CardHeader>
              <CardTitle className="text-lg">Service Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="flex gap-3">
                <CalendarIcon className="h-5 w-5 text-muted-foreground shrink-0" />
                <div>
                  <p className="font-medium">Scheduled For</p>
                  <p className="text-muted-foreground">{format(new Date(booking.scheduledAt), 'PPpp')}</p>
                </div>
              </div>
              <div className="flex gap-3">
                <MapPin className="h-5 w-5 text-muted-foreground shrink-0" />
                <div>
                  <p className="font-medium">Service Address</p>
                  <p className="text-muted-foreground">{booking.address}</p>
                </div>
              </div>
              <div className="flex gap-3">
                <CheckCircle2 className="h-5 w-5 text-muted-foreground shrink-0" />
                <div>
                  <p className="font-medium">Task</p>
                  <p className="text-muted-foreground">{booking.title}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm ring-1 ring-border/50">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Receipt className="h-5 w-5" /> Invoice
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm">
              <div className="space-y-2 mb-4">
                {booking.invoice.items.map((item, i) => (
                  <div key={i} className="flex justify-between">
                    <span className="text-muted-foreground">{item.label}</span>
                    <span>₹{item.amount}</span>
                  </div>
                ))}
              </div>
              <div className="border-t pt-2 space-y-2 mb-4">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span>₹{booking.invoice.subtotal}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Platform Fee</span>
                  <span>₹{booking.invoice.platformFee}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Tax</span>
                  <span>₹{booking.invoice.tax}</span>
                </div>
              </div>
              <div className="border-t pt-2 flex justify-between font-bold text-base">
                <span>Total</span>
                <span>₹{booking.invoice.total}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Timeline */}
        <Card className="border-none shadow-sm ring-1 ring-border/50">
          <CardHeader>
            <CardTitle className="text-lg">Timeline</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {booking.timeline.map((event, i) => (
                <div key={i} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className="h-3 w-3 rounded-full bg-primary mt-1" />
                    {i !== booking.timeline.length - 1 && <div className="w-0.5 h-full bg-border mt-1" />}
                  </div>
                  <div className="pb-4">
                    <p className="font-medium text-sm">{event.label}</p>
                    <p className="text-xs text-muted-foreground">{format(new Date(event.at), 'PPp')}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}