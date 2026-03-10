import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import {
  LayoutDashboard, Image, FileText, Users, MessageSquare,
  Star, Mail, Settings, Music, Briefcase, BookOpen,
  Menu, X, LogOut, Globe, Palette, Phone, HelpCircle,
  Video, UserCheck
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { getAdminToken, removeAdminToken } from "@/lib/trpc";

interface AdminLayoutProps {
  children: React.ReactNode;
  title?: string;
}

const navGroups = [
  {
    label: "Overview",
    items: [
      { name: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    label: "Content",
    items: [
      { name: "Portfolio", href: "/admin/portfolio", icon: Image },
      { name: "Blog", href: "/admin/blog", icon: FileText },
      { name: "Team", href: "/admin/team", icon: Users },
      { name: "Testimonials", href: "/admin/testimonials", icon: Star },
      { name: "FAQs & CMS", href: "/admin/cms", icon: HelpCircle },
      { name: "Models", href: "/admin/models", icon: UserCheck },
    ],
  },
  {
    label: "Production Hub",
    items: [
      { name: "Services & Pricing", href: "/admin/production-services", icon: Video },
      { name: "Audio Tracks", href: "/admin/audio", icon: Music },
      { name: "Bookings", href: "/admin/bookings", icon: BookOpen },
    ],
  },
  {
    label: "Business",
    items: [
      { name: "Creative Services", href: "/admin/services", icon: Briefcase },
      { name: "Contact Messages", href: "/admin/contacts", icon: MessageSquare },
      { name: "Newsletter", href: "/admin/newsletter", icon: Mail },
    ],
  },
  {
    label: "Settings",
    items: [
      { name: "Contact Info", href: "/admin/contact-info", icon: Phone },
      { name: "Site Settings", href: "/admin/settings", icon: Settings },
    ],
  },
];

export default function AdminLayout({ children, title }: AdminLayoutProps) {
  const [location, navigate] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const token = getAdminToken();
    if (!token) {
      navigate('/admin/login');
    }
  }, [navigate]);

  const handleLogout = () => {
    removeAdminToken();
    toast.success("Logged out");
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200 transform transition-transform duration-300 lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <Link href="/admin/dashboard" className="flex items-center gap-2">
            <img src="/images/PIXELBLOOMLOGO.png" alt="Pixel Bloom" className="h-8 w-auto" />
          </Link>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="p-3 overflow-y-auto max-h-[calc(100vh-140px)]">
          {navGroups.map((group) => (
            <div key={group.label} className="mb-4">
              <p className="px-3 mb-1 text-[10px] font-semibold uppercase tracking-wider text-gray-400">{group.label}</p>
              <div className="space-y-0.5">
                {group.items.map((item) => (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors ${
                      location === item.href || location.startsWith(item.href + '/')
                        ? 'bg-primary/10 text-primary font-medium'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                    onClick={() => setSidebarOpen(false)}
                  >
                    <item.icon className="w-4 h-4 shrink-0" />
                    {item.name}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200 bg-white">
          <div className="flex gap-2">
            <Link href="/">
              <Button variant="outline" size="sm" className="flex-1 text-xs">
                <Globe className="w-3 h-3 mr-1" /> View Site
              </Button>
            </Link>
            <Button variant="outline" size="sm" className="text-xs" onClick={handleLogout}>
              <LogOut className="w-3 h-3 mr-1" /> Logout
            </Button>
          </div>
        </div>
      </aside>

      {/* Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Main Content */}
      <div className="flex-1 lg:ml-64">
        <header className="bg-white border-b border-gray-200 px-4 md:px-6 py-4 flex items-center gap-4 sticky top-0 z-30">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 -ml-2">
            <Menu className="w-5 h-5" />
          </button>
          {title && <h1 className="text-xl font-bold">{title}</h1>}
        </header>
        <main className="p-4 md:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
