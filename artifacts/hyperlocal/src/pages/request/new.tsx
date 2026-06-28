import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useCreateRequest, useListCategories } from "@workspace/api-client-react";
import { ArrowLeft, Camera, IndianRupee, MapPin, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Skeleton } from "@/components/ui/skeleton";
import { useQueryClient } from "@tanstack/react-query";
import { getListRequestsQueryKey } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

const requestSchema = z.object({
  category: z.string().min(1, "Please select a category"),
  title: z.string().min(5, "Title must be at least 5 characters"),
  description: z.string().min(10, "Please provide more details"),
  urgency: z.enum(["now", "today", "this_week", "flexible"]),
  address: z.string().min(5, "Please provide a complete address"),
  budgetHint: z.string().optional()
});

export default function RequestNew() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: categories, isLoading: isLoadingCategories } = useListCategories();
  const createRequest = useCreateRequest();

  // For simplicity, pre-selected generic issue images since we don't have real file upload in demo
  const [selectedPhotos, setSelectedPhotos] = useState<string[]>([]);
  const demoIssuePhotos = [
    "https://images.unsplash.com/photo-1585743171836-8bd47f08c340?w=300&q=80",
    "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=300&q=80",
    "https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=300&q=80",
  ];

  const form = useForm<z.infer<typeof requestSchema>>({
    resolver: zodResolver(requestSchema),
    defaultValues: {
      category: "",
      title: "",
      description: "",
      urgency: "today",
      address: "Indira Nagar, Bengaluru",
      budgetHint: ""
    }
  });

  const onSubmit = async (data: z.infer<typeof requestSchema>) => {
    try {
      const res = await createRequest.mutateAsync({
        data: {
          category: data.category,
          title: data.title,
          description: data.description,
          urgency: data.urgency,
          address: data.address,
          budgetHint: data.budgetHint,
          mediaUrls: selectedPhotos.length > 0 ? selectedPhotos : undefined
        }
      });
      
      queryClient.invalidateQueries({ queryKey: getListRequestsQueryKey() });
      toast({
        title: "Request posted successfully",
        description: "Pros in your area have been notified."
      });
      setLocation(`/requests/${res.id}`);
    } catch (e) {
      console.error(e);
      toast({
        title: "Failed to post request",
        description: "Something went wrong. Please try again.",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="min-h-screen bg-muted/20 pb-20">
      <div className="bg-background border-b sticky top-16 z-40">
        <div className="container mx-auto px-4 py-4 flex items-center">
          <Button variant="ghost" size="icon" asChild className="mr-2">
            <Link href="/"><ArrowLeft className="h-5 w-5" /></Link>
          </Button>
          <h1 className="text-xl font-bold font-serif">Post a Job</h1>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <Card className="border-none shadow-sm ring-1 ring-border/50 overflow-hidden">
          <div className="h-1.5 w-full bg-primary" />
          <CardContent className="p-6 md:p-8">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                
                {/* 1. Category */}
                <div className="space-y-4">
                  <h2 className="text-lg font-bold flex items-center gap-2">
                    <span className="flex items-center justify-center bg-primary/10 text-primary h-6 w-6 rounded-full text-xs">1</span> 
                    What service do you need?
                  </h2>
                  <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            {isLoadingCategories ? (
                              Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-lg" />)
                            ) : (
                              categories?.map(cat => (
                                <div 
                                  key={cat.slug}
                                  className={`border rounded-lg p-3 cursor-pointer text-center transition-all ${
                                    field.value === cat.slug 
                                    ? "bg-primary/5 border-primary text-primary ring-1 ring-primary/20" 
                                    : "hover:bg-muted"
                                  }`}
                                  onClick={() => field.onChange(cat.slug)}
                                >
                                  <div className="text-2xl mb-1" dangerouslySetInnerHTML={{ __html: cat.icon }} />
                                  <div className="text-sm font-medium">{cat.label}</div>
                                </div>
                              ))
                            )}
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="border-t border-border/50" />

                {/* 2. Details */}
                <div className="space-y-4">
                  <h2 className="text-lg font-bold flex items-center gap-2">
                    <span className="flex items-center justify-center bg-primary/10 text-primary h-6 w-6 rounded-full text-xs">2</span> 
                    Describe the issue
                  </h2>
                  
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Short Title</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. AC not cooling, making weird noise" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Detailed Description</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Please provide any relevant details that will help pros give an accurate quote..." 
                            className="min-h-[120px] resize-y" 
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div>
                    <Label className="mb-2 block">Photos (Optional)</Label>
                    <div className="flex gap-3 overflow-x-auto pb-2">
                      <div className="shrink-0 h-24 w-24 border-2 border-dashed rounded-lg flex flex-col items-center justify-center text-muted-foreground hover:bg-muted cursor-pointer transition-colors">
                        <Camera className="h-6 w-6 mb-1" />
                        <span className="text-xs font-medium">Add Photo</span>
                      </div>
                      {demoIssuePhotos.map((url, i) => (
                        <div 
                          key={i} 
                          className={`shrink-0 h-24 w-24 rounded-lg overflow-hidden border-2 cursor-pointer transition-all ${
                            selectedPhotos.includes(url) ? "border-primary ring-2 ring-primary/20" : "border-transparent"
                          }`}
                          onClick={() => {
                            if (selectedPhotos.includes(url)) {
                              setSelectedPhotos(selectedPhotos.filter(u => u !== url));
                            } else {
                              setSelectedPhotos([...selectedPhotos, url]);
                            }
                          }}
                        >
                          <img src={url} alt={`Demo photo ${i}`} className="h-full w-full object-cover" />
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">Select from demo photos to attach to your request.</p>
                  </div>
                </div>

                <div className="border-t border-border/50" />

                {/* 3. Logistics */}
                <div className="space-y-4">
                  <h2 className="text-lg font-bold flex items-center gap-2">
                    <span className="flex items-center justify-center bg-primary/10 text-primary h-6 w-6 rounded-full text-xs">3</span> 
                    Logistics
                  </h2>
                  
                  <FormField
                    control={form.control}
                    name="urgency"
                    render={({ field }) => (
                      <FormItem className="space-y-3">
                        <FormLabel>How soon do you need this done?</FormLabel>
                        <FormControl>
                          <RadioGroup
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                            className="grid grid-cols-2 md:grid-cols-4 gap-3"
                          >
                            <Label htmlFor="u-now" className={`border rounded-lg p-3 cursor-pointer text-center [&:has([data-state=checked])]:bg-primary/5 [&:has([data-state=checked])]:border-primary`}>
                              <RadioGroupItem value="now" id="u-now" className="sr-only" />
                              <div className="font-semibold text-red-600 mb-0.5">Asap (Now)</div>
                              <div className="text-xs text-muted-foreground">Within 2 hrs</div>
                            </Label>
                            <Label htmlFor="u-today" className={`border rounded-lg p-3 cursor-pointer text-center [&:has([data-state=checked])]:bg-primary/5 [&:has([data-state=checked])]:border-primary`}>
                              <RadioGroupItem value="today" id="u-today" className="sr-only" />
                              <div className="font-semibold text-orange-600 mb-0.5">Today</div>
                              <div className="text-xs text-muted-foreground">By end of day</div>
                            </Label>
                            <Label htmlFor="u-this_week" className={`border rounded-lg p-3 cursor-pointer text-center [&:has([data-state=checked])]:bg-primary/5 [&:has([data-state=checked])]:border-primary`}>
                              <RadioGroupItem value="this_week" id="u-this_week" className="sr-only" />
                              <div className="font-semibold text-blue-600 mb-0.5">This Week</div>
                              <div className="text-xs text-muted-foreground">Next few days</div>
                            </Label>
                            <Label htmlFor="u-flexible" className={`border rounded-lg p-3 cursor-pointer text-center [&:has([data-state=checked])]:bg-primary/5 [&:has([data-state=checked])]:border-primary`}>
                              <RadioGroupItem value="flexible" id="u-flexible" className="sr-only" />
                              <div className="font-semibold text-green-600 mb-0.5">Flexible</div>
                              <div className="text-xs text-muted-foreground">No rush</div>
                            </Label>
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="address"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Service Address</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                              <Input className="pl-9" {...field} />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="budgetHint"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Budget Hint (Optional)</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <IndianRupee className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                              <Input className="pl-9" placeholder="e.g. Under ₹1000" {...field} />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                <div className="pt-6">
                  <Button type="submit" size="lg" className="w-full text-lg h-14" disabled={createRequest.isPending}>
                    {createRequest.isPending ? "Posting..." : "Post Request & Get Quotes"}
                  </Button>
                  <p className="text-center text-sm text-muted-foreground mt-3">
                    Pros will review your request and send competitive quotes.
                  </p>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}