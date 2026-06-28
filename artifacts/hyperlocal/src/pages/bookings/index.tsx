import { Link } from "wouter";
import { useListBookings } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { CalendarIcon, ChevronRight, Clock, MapPin } from "lucide-react";
import { format } from "date-fns";

export default function BookingsList() {
  const { data: bookings, isLoading } = useListBookings();

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "scheduled":
        return <Badge variant="secondary" className="bg-blue-100 text-blue-700 hover:bg-blue-100 border-none">Scheduled</Badge>;
      case "in_progress":
        return <Badge variant="secondary" className="bg-amber-100 text-amber-700 hover:bg-amber-100 border-none">In Progress</Badge>;
      case "completed":
        return <Badge variant="secondary" className="bg-green-100 text-green-700 hover:bg-green-100 border-none">Completed</Badge>;
      case "cancelled":
        return <Badge variant="secondary" className="bg-red-100 text-red-700 hover:bg-red-100 border-none">Cancelled</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold font-serif">My Bookings</h1>
          <p className="text-muted-foreground">Manage your upcoming and past services.</p>
        </div>
      </div>

      <div className="space-y-4">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-40 w-full rounded-xl" />)
        ) : bookings?.length === 0 ? (
          <div className="text-center py-20 bg-muted/30 rounded-xl border border-dashed">
            <CalendarIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold">No bookings yet</h3>
            <p className="text-muted-foreground mb-6">When you accept a quote, your booking will appear here.</p>
          </div>
        ) : (
          bookings?.map((booking) => (
            <Link key={booking.id} href={`/bookings/${booking.id}`}>
              <Card className="hover-elevate cursor-pointer border-none shadow-sm ring-1 ring-border/50 group transition-all">
                <CardContent className="p-6">
                  <div className="flex flex-col sm:flex-row gap-4 justify-between sm:items-start mb-4">
                    <div className="flex items-start gap-4">
                      <Avatar className="h-14 w-14 border shadow-sm">
                        <AvatarImage src={booking.profileImage} />
                        <AvatarFallback>{booking.providerName.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          {getStatusBadge(booking.status)}
                          <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded">
                            {booking.categoryLabel}
                          </span>
                        </div>
                        <h3 className="text-lg font-bold group-hover:text-primary transition-colors">{booking.title}</h3>
                        <p className="text-sm text-muted-foreground font-medium">{booking.providerName} • {booking.shopName}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between sm:flex-col sm:items-end sm:justify-start gap-2 shrink-0 border-t sm:border-t-0 pt-4 sm:pt-0 mt-2 sm:mt-0">
                      <div className="text-lg font-bold text-primary">₹{booking.price}</div>
                      <ChevronRight className="h-5 w-5 text-muted-foreground/50 hidden sm:block" />
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm pt-4 border-t border-border/50">
                    <div className="flex items-center gap-1.5 font-medium">
                      <CalendarIcon className="h-4 w-4 text-muted-foreground" /> 
                      {format(new Date(booking.scheduledAt), 'MMM d, yyyy • h:mm a')}
                    </div>
                    <div className="flex items-center gap-1.5 font-medium">
                      <MapPin className="h-4 w-4 text-muted-foreground" /> {booking.address}
                    </div>
                    {booking.status === 'scheduled' && (
                      <div className="flex items-center gap-1.5 font-medium text-blue-600">
                        <Clock className="h-4 w-4" /> ETA: {booking.etaMinutes} mins
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}