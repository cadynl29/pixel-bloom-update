import { Link, useParams } from "wouter";
import { motion } from "framer-motion";
import { CheckCircle2, ArrowLeft, Calendar, Clock, User, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";

export default function BookingConfirm() {
  const params = useParams<{ reference: string }>();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navigation variant="dark" />

      <main className="flex-grow pt-32 pb-20">
        <div className="container px-4 md:px-8">
          <div className="max-w-2xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
            >
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="w-10 h-10 text-green-600" />
              </div>

              <h1 className="font-display font-bold text-3xl md:text-5xl mb-4">
                Booking <span className="text-primary">Confirmed!</span>
              </h1>

              <p className="text-lg text-muted-foreground mb-8">
                Thank you for your booking. We'll send you a confirmation email shortly with all the details.
              </p>

              {params.reference && (
                <Card className="mb-8">
                  <CardHeader>
                    <CardTitle className="text-sm text-muted-foreground">Reference Number</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-2xl font-mono font-bold">{params.reference}</p>
                  </CardContent>
                </Card>
              )}

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/">
                  <Button variant="outline" size="lg">
                    <ArrowLeft className="mr-2 w-4 h-4" />
                    Back to Home
                  </Button>
                </Link>
                <Link href="/production-hub">
                  <Button size="lg">
                    Browse More Services
                  </Button>
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
