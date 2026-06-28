import { Link } from "wouter";
import { useListRequests } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { CalendarIcon, ChevronRight, Clock, FileText, MapPin, Zap } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export default function RequestsList() {
  const { data: requests, isLoading } = useListRequests();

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

  const getUrgencyIcon = (urgency: string) => {
    switch (urgency) {
      case "now":
        return <Zap className="h-4 w-4 text-red-500" />;
      case "today":
        return <Clock className="h-4 w-4 text-orange-500" />;
      case "this_week":
        return <CalendarIcon className="h-4 w-4 text-blue-500" />;
      case "flexible":
        return <CalendarIcon className="h-4 w-4 text-green-500" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold font-serif">My Requests</h1>
          <p className="text-muted-foreground">Manage your service requests and review quotes.</p>
        </div>
      </div>

      <div className="space-y-4">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-40 w-full rounded-xl" />)
        ) : requests?.length === 0 ? (
          <div className="text-center py-20 bg-muted/30 rounded-xl border border-dashed">
            <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold">No requests yet</h3>
            <p className="text-muted-foreground mb-6">You haven't posted any service requests.</p>
          </div>
        ) : (
          requests?.map((request) => (
            <Link key={request.id} href={`/requests/${request.id}`}>
              <Card className="hover-elevate cursor-pointer border-none shadow-sm ring-1 ring-border/50 group transition-all">
                <CardContent className="p-6">
                  <div className="flex flex-col sm:flex-row gap-4 justify-between sm:items-start mb-4">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        {getStatusBadge(request.status)}
                        {request.quoteCount > 0 && (
                          <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20">
                            {request.quoteCount} Quote{request.quoteCount > 1 ? 's' : ''}
                          </Badge>
                        )}
                      </div>
                      <h3 className="text-lg font-bold group-hover:text-primary transition-colors">{request.title}</h3>
                      <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{request.description}</p>
                    </div>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground shrink-0 whitespace-nowrap sm:flex-col sm:items-end sm:gap-2">
                      <span>{formatDistanceToNow(new Date(request.createdAt), { addSuffix: true })}</span>
                      <ChevronRight className="h-5 w-5 text-muted-foreground/50 hidden sm:block" />
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm pt-4 border-t border-border/50">
                    <div className="flex items-center gap-1.5 font-medium">
                      <span className="text-muted-foreground">Category:</span> {request.categoryLabel}
                    </div>
                    <div className="flex items-center gap-1.5 font-medium capitalize">
                      <span className="text-muted-foreground">Urgency:</span> 
                      <span className="flex items-center gap-1">
                        {getUrgencyIcon(request.urgency)}
                        {request.urgency.replace('_', ' ')}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 font-medium">
                      <MapPin className="h-4 w-4 text-muted-foreground" /> {request.address}
                    </div>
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