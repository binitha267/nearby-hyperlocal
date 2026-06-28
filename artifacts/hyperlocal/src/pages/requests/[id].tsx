import { useParams, Link, useLocation } from "wouter";
import { useGetRequest, useAcceptQuote, getGetRequestQueryKey } from "@workspace/api-client-react";
import { ArrowLeft, Clock, MapPin, Zap, CalendarIcon, FileText, IndianRupee, Star, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatDistanceToNow, format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

export default function RequestDetail() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: request, isLoading } = useGetRequest(id!, {
    query: { enabled: !!id, queryKey: getGetRequestQueryKey(id!) }
  });

  const acceptQuote = useAcceptQuote();

  const handleAcceptQuote = async (quoteId: string) => {
    try {
      const res = await acceptQuote.mutateAsync({
        id: id!,
        data: { quoteId }
      });
      toast({
        title: "Quote Accepted",
        description: "Your booking is confirmed!"
      });
      setLocation(`/bookings/${res.id}`);
    } catch (e) {
      console.error(e);
      toast({
        title: "Error",
        description: "Failed to accept quote. Please try again.",
        variant: "destructive"
      });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "open":
        return <Badge variant="secondary" className="bg-blue-100 text-blue-700 hover:bg-blue-100 border-none">Open for Quotes</Badge>;
      case "quoted":
        return <Badge variant="secondary" className="bg-amber-100 text-amber-700 hover:bg-amber-100 border-none">Quotes Received</Badge>;
      case "booked":
        return <Badge variant="secondary" className="bg-green-100 text-green-700 hover:bg-green-100 border-none">Booked</Badge>;
      case "cancelled":
        return <Badge variant="secondary" className="bg-red-100 text-red-700 hover:bg-red-100 border-none">Cancelled</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <Skeleton className="h-10 w-32 mb-6" />
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 space-y-6">
            <Skeleton className="h-64 w-full rounded-xl" />
          </div>
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="h-40 w-full rounded-xl" />
            <Skeleton className="h-40 w-full rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!request) return <div className="p-8 text-center">Request not found</div>;

  return (
    <div className="min-h-screen bg-muted/20 pb-20">
      <div className="bg-background border-b sticky top-16 z-40">
        <div className="container mx-auto px-4 py-4 flex items-center">
          <Button variant="ghost" size="icon" asChild className="mr-2">
            <Link href="/requests"><ArrowLeft className="h-5 w-5" /></Link>
          </Button>
          <h1 className="text-xl font-bold font-serif">Request Details</h1>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Request Details Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            <Card className="border-none shadow-sm ring-1 ring-border/50 sticky top-36">
              <CardContent className="p-6">
                <div className="mb-4">
                  {getStatusBadge(request.status)}
                </div>
                <h2 className="text-xl font-bold mb-2">{request.title}</h2>
                <p className="text-sm text-muted-foreground mb-6 whitespace-pre-wrap">{request.description}</p>

                <div className="space-y-4 text-sm border-t pt-4">
                  <div className="flex items-start gap-3">
                    <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center shrink-0">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="font-medium">Category</p>
                      <p className="text-muted-foreground">{request.categoryLabel}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center shrink-0">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="font-medium">Urgency</p>
                      <p className="text-muted-foreground capitalize">{request.urgency.replace('_', ' ')}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center shrink-0">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="font-medium">Address</p>
                      <p className="text-muted-foreground">{request.address}</p>
                    </div>
                  </div>
                  {request.budgetHint && (
                    <div className="flex items-start gap-3">
                      <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center shrink-0">
                        <IndianRupee className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="font-medium">Budget Hint</p>
                        <p className="text-muted-foreground">{request.budgetHint}</p>
                      </div>
                    </div>
                  )}
                  <div className="flex items-start gap-3">
                    <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center shrink-0">
                      <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="font-medium">Posted</p>
                      <p className="text-muted-foreground">{formatDistanceToNow(new Date(request.createdAt), { addSuffix: true })}</p>
                    </div>
                  </div>
                </div>

                {request.mediaUrls && request.mediaUrls.length > 0 && (
                  <div className="mt-6 pt-4 border-t">
                    <p className="font-medium text-sm mb-3">Photos</p>
                    <div className="flex flex-wrap gap-2">
                      {request.mediaUrls.map((url, i) => (
                        <a key={i} href={url} target="_blank" rel="noreferrer" className="block h-16 w-16 rounded-md overflow-hidden bg-muted border hover:opacity-80 transition-opacity">
                          <img src={url} alt={`Request photo ${i}`} className="h-full w-full object-cover" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Quotes Area */}
          <div className="lg:col-span-2">
            <h2 className="text-xl font-bold font-serif mb-6 flex items-center gap-2">
              Competitive Quotes 
              <Badge variant="secondary" className="rounded-full bg-primary/10 text-primary">{request.quotes?.length || 0}</Badge>
            </h2>

            {(!request.quotes || request.quotes.length === 0) ? (
              <Card className="border-none shadow-sm ring-1 ring-border/50 border-dashed bg-muted/30">
                <CardContent className="flex flex-col items-center justify-center p-12 text-center">
                  <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mb-4">
                    <Clock className="h-8 w-8 text-muted-foreground animate-pulse" />
                  </div>
                  <h3 className="text-lg font-bold mb-2">Waiting for quotes</h3>
                  <p className="text-muted-foreground max-w-sm">
                    Local pros are reviewing your request. You'll be notified as soon as quotes start arriving.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {request.quotes.map((quote) => (
                  <Card key={quote.id} className="border-none shadow-sm ring-1 ring-border/50 overflow-hidden hover:shadow-md transition-shadow group relative">
                    {/* Recommended ribbon if best price */}
                    {quote.price === Math.min(...request.quotes.map(q => q.price)) && (
                      <div className="absolute top-4 right-4 z-10">
                        <Badge variant="secondary" className="bg-green-100 text-green-800 border-none">Best Price</Badge>
                      </div>
                    )}
                    
                    <CardContent className="p-0">
                      <div className="flex flex-col sm:flex-row">
                        <div className="p-6 flex-1">
                          <div className="flex items-start gap-4">
                            <Avatar className="h-14 w-14 border shadow-sm">
                              <AvatarImage src={quote.profileImage} />
                              <AvatarFallback>{quote.providerName.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div>
                              <h3 className="font-bold text-lg leading-tight">
                                <Link href={`/providers/${quote.providerId}`} className="hover:underline hover:text-primary">
                                  {quote.providerName}
                                </Link>
                              </h3>
                              <p className="text-sm text-muted-foreground">{quote.shopName}</p>
                              
                              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-3 text-sm">
                                <div className="flex items-center gap-1 bg-amber-50 text-amber-900 px-2 py-0.5 rounded text-xs font-medium">
                                  <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                                  {quote.rating} ({quote.reviewCount})
                                </div>
                                <div className="flex items-center gap-1 text-muted-foreground">
                                  <MapPin className="h-3.5 w-3.5" /> {quote.distanceKm}km
                                </div>
                                <div className="flex items-center gap-1 text-blue-600 font-medium">
                                  <Clock className="h-3.5 w-3.5" /> {quote.etaMinutes}m ETA
                                </div>
                              </div>
                            </div>
                          </div>

                          {quote.message && (
                            <div className="mt-4 bg-muted/50 p-3 rounded-lg border text-sm flex items-start gap-2 relative">
                              <MessageSquare className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                              <p className="text-foreground/90 italic">"{quote.message}"</p>
                            </div>
                          )}
                          <p className="text-xs text-muted-foreground mt-3">
                            Received {formatDistanceToNow(new Date(quote.createdAt), { addSuffix: true })}
                          </p>
                        </div>

                        <div className="bg-muted/30 p-6 sm:w-48 sm:border-l flex flex-col justify-center border-t sm:border-t-0 shrink-0">
                          <div className="text-sm text-muted-foreground font-medium uppercase tracking-wider mb-1">Quote</div>
                          <div className="text-3xl font-bold text-primary mb-4">₹{quote.price}</div>
                          
                          <Button 
                            className="w-full shadow-sm"
                            disabled={request.status !== 'open' && request.status !== 'quoted' || acceptQuote.isPending}
                            onClick={() => handleAcceptQuote(quote.id)}
                          >
                            {acceptQuote.isPending ? "Accepting..." : "Accept"}
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}