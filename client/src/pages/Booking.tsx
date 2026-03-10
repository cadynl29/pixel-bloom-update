import { useState } from "react";
import { useLocation } from "wouter";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import SEO, { createBreadcrumbSchema } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { motion } from "framer-motion";
import { Calendar as CalendarIcon, Clock, CreditCard, CheckCircle2, ArrowLeft } from "lucide-react";
import { format } from "date-fns";
import { trpc } from "@/lib/trpc";

const TIME_SLOTS = [
  "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", 
  "15:00", "16:00", "17:00", "18:00", "19:00", "20:00"
];

const SERVICE_DETAILS: Record<string, any> = {
  "photo-studio-rental": { name: "Photography Studio Rental", price: 300, unit: "per hour", requiresTime: true },
  "brand-personal-shoot": { name: "Brand / Personal Branding Shoot", price: 2000, unit: "", requiresTime: false },
  "product-photography": { name: "Product Photography", price: 2500, unit: "", requiresTime: false },
  "corporate-portraits": { name: "Corporate / Business Portraits", price: 1500, unit: "", requiresTime: false },
  "fashion-editorial": { name: "Fashion / Editorial Shoot", price: 3000, unit: "", requiresTime: false },
  "event-photography": { name: "Event Photography", price: 2500, unit: "", requiresTime: false },
  "video-studio-rental": { name: "Video Studio Rental", price: 500, unit: "per hour", requiresTime: true },
  "brand-story-video": { name: "Brand Story Video", price: 4500, unit: "", requiresTime: false },
  "social-media-reels": { name: "Social Media Reels Package", price: 2500, unit: "", requiresTime: false },
  "product-commercial": { name: "Product Commercial Video", price: 3500, unit: "", requiresTime: false },
  "music-video": { name: "Music Video Production", price: 6500, unit: "", requiresTime: false },
  "event-video": { name: "Event Video Coverage", price: 3500, unit: "", requiresTime: false },
  "music-studio-rental": { name: "Dolby Atmos Music Studio Rental", price: 1200, unit: "per hour", requiresTime: true },
  "recording-session": { name: "Recording Session (Engineer Included)", price: 1500, unit: "per hour", requiresTime: true },
  "mixing-mastering": { name: "Mixing & Mastering", price: 1800, unit: "per track", requiresTime: false },
  "jingles-brand-audio": { name: "Jingles & Brand Audio Production", price: 3500, unit: "", requiresTime: false },
  "voiceover": { name: "Voice-Over Recording", price: 800, unit: "per session", requiresTime: false },
};

export default function Booking() {
  const [, navigate] = useLocation();
  const params = new URLSearchParams(window.location.search);
  const serviceId = params.get("service") || "";
  const category = params.get("category") || "";
  const serviceDetails = SERVICE_DETAILS[serviceId];

  const [selectedDate, setSelectedDate] = useState<Date>();
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [hours, setHours] = useState<number>(1);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const createBooking = trpc.bookings.create.useMutation();

  const calculateTotal = () => {
    if (!serviceDetails) return 0;
    if (serviceDetails.requiresTime && serviceDetails.unit.includes("hour")) {
      return serviceDetails.price * hours;
    }
    return serviceDetails.price;
  };
  const totalPrice = calculateTotal();

  const handlePayment = async () => {
    if (!selectedDate) { alert("Please select a date for your booking."); return; }
    if (serviceDetails?.requiresTime && !selectedTime) { alert("Please select a time slot for your booking."); return; }
    if (!name || !email || !phone) { alert("Please fill in all contact fields."); return; }
    setIsProcessing(true);
    try {
      await createBooking.mutateAsync({
        packageId: serviceId,
        packageName: serviceDetails?.name || "",
        serviceType: category,
        appointmentDate: selectedDate?.toISOString() || "",
        appointmentTime: selectedTime || "N/A",
        duration: serviceDetails?.requiresTime ? `${hours} hour${hours > 1 ? 's' : ''}` : "N/A",
        priceGHS: totalPrice,
        priceUSD: 0,
        currency: "GHS",
        amountPaid: totalPrice,
        customerName: name,
        customerEmail: email,
        customerPhone: phone,
        notes: notes || undefined,
      });
      navigate("/thank-you");
    } catch (error) {
      console.error("Booking error:", error);
      alert("There was an error processing your booking. Please try again.");
      setIsProcessing(false);
    }
  };

  if (!serviceDetails) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navigation variant="dark" />
        <main className="flex-grow pt-32 container px-4 md:px-8">
          <div className="max-w-2xl mx-auto text-center">
            <h1 className="text-4xl font-bold mb-4">Service Not Found</h1>
            <p className="text-muted-foreground mb-8">The service you're trying to book doesn't exist.</p>
            <Button onClick={() => navigate("/production-hub")}>
              <ArrowLeft className="mr-2 w-4 h-4" /> Back to Production Hub
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SEO
        title={`Book ${serviceDetails.name} - Production Hub`}
        description={`Book ${serviceDetails.name} at Pixel Bloom's professional production studios in Accra, Ghana. Easy online booking with instant confirmation.`}
        keywords="book studio Ghana, production studio booking Accra, photography session booking, video production booking"
        canonical="/booking"
        jsonLd={[
          createBreadcrumbSchema([{ name: 'Home', url: '/' }, { name: 'Production Hub', url: '/production-hub' }, { name: 'Booking', url: '/booking' }]),
        ]}
      />
      <Navigation variant="dark" />
      <main className="flex-grow pt-32 pb-20">
        <div className="container px-4 md:px-8">
          <div className="max-w-5xl mx-auto">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-12">
              <Button variant="ghost" onClick={() => navigate("/production-hub")} className="mb-6">
                <ArrowLeft className="mr-2 w-4 h-4" /> Back to Production Hub
              </Button>
              <h1 className="font-display font-bold text-4xl md:text-5xl mb-4">
                Book Your <span className="text-primary">Session</span>
              </h1>
              <p className="text-xl text-muted-foreground">{serviceDetails.name}</p>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2"><CalendarIcon className="w-5 h-5 text-primary" /> Select Date</CardTitle>
                      <CardDescription>Choose your preferred date</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Calendar mode="single" selected={selectedDate} onSelect={setSelectedDate} disabled={(date) => date < new Date()} className="rounded-md border w-full" />
                    </CardContent>
                  </Card>
                </motion.div>

                {serviceDetails.requiresTime && (
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Clock className="w-5 h-5 text-primary" /> Select Time</CardTitle>
                        <CardDescription>Choose your preferred time slot</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                          {TIME_SLOTS.map((time) => (
                            <Button key={time} variant={selectedTime === time ? "default" : "outline"} onClick={() => setSelectedTime(time)} className="w-full">{time}</Button>
                          ))}
                        </div>
                        {serviceDetails.unit.includes("hour") && (
                          <div className="mt-6">
                            <Label htmlFor="hours">Number of Hours</Label>
                            <Input id="hours" type="number" min="1" max="12" value={hours} onChange={(e) => setHours(parseInt(e.target.value) || 1)} className="mt-2" />
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                )}

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                  <Card>
                    <CardHeader>
                      <CardTitle>Contact Information</CardTitle>
                      <CardDescription>We'll use this to confirm your booking</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div><Label htmlFor="name">Full Name *</Label><Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="John Doe" className="mt-2" /></div>
                      <div><Label htmlFor="email">Email *</Label><Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="john@example.com" className="mt-2" /></div>
                      <div><Label htmlFor="phone">Phone Number *</Label><Input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+233 XX XXX XXXX" className="mt-2" /></div>
                      <div><Label htmlFor="notes">Additional Notes (Optional)</Label><Textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Any special requirements or requests..." className="mt-2" rows={4} /></div>
                    </CardContent>
                  </Card>
                </motion.div>
              </div>

              <div className="lg:col-span-1">
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="sticky top-32">
                  <Card>
                    <CardHeader><CardTitle>Booking Summary</CardTitle></CardHeader>
                    <CardContent className="space-y-4">
                      <div><p className="text-sm text-muted-foreground mb-1">Service</p><p className="font-semibold">{serviceDetails.name}</p></div>
                      {selectedDate && (<div><p className="text-sm text-muted-foreground mb-1">Date</p><p className="font-semibold">{format(selectedDate, "PPP")}</p></div>)}
                      {selectedTime && (<div><p className="text-sm text-muted-foreground mb-1">Time</p><p className="font-semibold">{selectedTime}</p></div>)}
                      {serviceDetails.requiresTime && serviceDetails.unit.includes("hour") && (<div><p className="text-sm text-muted-foreground mb-1">Duration</p><p className="font-semibold">{hours} hour{hours > 1 ? 's' : ''}</p></div>)}
                      <div className="pt-4 border-t">
                        <div className="flex justify-between items-center mb-2"><p className="text-sm text-muted-foreground">Subtotal</p><p className="font-semibold">GHS {totalPrice.toLocaleString()}</p></div>
                        <div className="flex justify-between items-center text-lg font-bold"><p>Total</p><p className="text-primary">GHS {totalPrice.toLocaleString()}</p></div>
                      </div>
                      <Button onClick={handlePayment} disabled={isProcessing} className="w-full" size="lg">
                        {isProcessing ? "Processing..." : (<><CreditCard className="mr-2 w-4 h-4" /> Submit Booking</>)}
                      </Button>
                      <div className="flex items-start gap-2 text-xs text-muted-foreground">
                        <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5 text-primary" />
                        <p>Your booking will be confirmed via email. Payment details will be shared separately.</p>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
