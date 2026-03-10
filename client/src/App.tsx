import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import About from "./pages/About";
import WorkPage from "./pages/Work";
import PortfolioDetail from "./pages/PortfolioDetail";
import Blog from "./pages/Blog";
import BlogPost from "./pages/BlogPost";
import Contact from "./pages/Contact";
import ServicesPage from "./pages/Services";
import Strategy from "./pages/Strategy";
import ProductionHub from "./pages/ProductionHub";
import Quiz from "./pages/Quiz";
import Booking from "./pages/Booking";
import AdminLogin from "./pages/admin/Login";
import AdminDashboard from "./pages/admin/Dashboard";
import AdminPortfolio from "./pages/admin/Portfolio";
import AdminBlog from "./pages/admin/Blog";
import AdminTeam from "./pages/admin/Team";
import AdminTestimonials from "./pages/admin/Testimonials";
import AdminServices from "./pages/admin/Services";
import AdminAudio from "./pages/admin/Audio";
import AdminBookings from "./pages/admin/Bookings";
import AdminContacts from "./pages/admin/Contacts";
import AdminNewsletter from "./pages/admin/Newsletter";
import AdminCMS from "./pages/admin/CMS";
import AdminSettings from "./pages/admin/Settings";
import AdminContactInfo from "./pages/admin/ContactInfo";
import AdminProductionServices from "./pages/admin/ProductionServices";
import AdminModels from "./pages/admin/Models";
import Blueprint from "./pages/Blueprint";
import Models from "./pages/Models";
import ModelDetail from "./pages/ModelDetail";
import ThankYou from "./pages/ThankYou";
import ServiceDetail from "./pages/ServiceDetail";
import BookingConfirm from "./pages/BookingConfirm";
import Placeholders from "./pages/Placeholders";
import CustomCursor from "./components/CustomCursor";
import AudioPlayer from "./components/AudioPlayer";
import { AudioProvider } from "./contexts/AudioContext";

function Router() {
  return (
    <Switch>
      {/* Public pages */}
      <Route path="/" component={Home} />
      <Route path="/about" component={About} />
      <Route path="/work" component={WorkPage} />
      <Route path="/work/:id" component={PortfolioDetail} />
      <Route path="/blog" component={Blog} />
      <Route path="/blog/:slug" component={BlogPost} />
      <Route path="/contact" component={Contact} />
      <Route path="/services" component={ServicesPage} />
      <Route path="/services/:slug" component={ServicesPage} />
      <Route path="/strategy" component={Strategy} />
      <Route path="/production-hub" component={ProductionHub} />
      <Route path="/quiz" component={Quiz} />
      <Route path="/booking" component={Booking} />
      <Route path="/booking/:packageId" component={Booking} />
      <Route path="/booking/confirm/:reference" component={BookingConfirm} />
      <Route path="/blueprint/:resultId" component={Blueprint} />
      <Route path="/thank-you" component={ThankYou} />
      <Route path="/service/:slug" component={ServiceDetail} />
      <Route path="/models" component={Models} />
      <Route path="/models/:id" component={ModelDetail} />
      <Route path="/coming-soon" component={Placeholders} />

      {/* Admin pages */}
      <Route path="/admin/login" component={AdminLogin} />
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/admin/dashboard" component={AdminDashboard} />
      <Route path="/admin/portfolio" component={AdminPortfolio} />
      <Route path="/admin/blog" component={AdminBlog} />
      <Route path="/admin/team" component={AdminTeam} />
      <Route path="/admin/testimonials" component={AdminTestimonials} />
      <Route path="/admin/services" component={AdminServices} />
      <Route path="/admin/audio" component={AdminAudio} />
      <Route path="/admin/bookings" component={AdminBookings} />
      <Route path="/admin/contacts" component={AdminContacts} />
      <Route path="/admin/newsletter" component={AdminNewsletter} />
      <Route path="/admin/cms" component={AdminCMS} />
      <Route path="/admin/settings" component={AdminSettings} />
      <Route path="/admin/contact-info" component={AdminContactInfo} />
      <Route path="/admin/production-services" component={AdminProductionServices} />
      <Route path="/admin/models" component={AdminModels} />

      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <AudioProvider>
            <Toaster />
            <CustomCursor />
            <Router />
            <AudioPlayer />
          </AudioProvider>
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
