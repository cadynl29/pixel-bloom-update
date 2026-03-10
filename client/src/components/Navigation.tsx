import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Home, Users, Briefcase, Layers, Compass, BookOpen, Mail, MoreHorizontal, UserCheck, Headphones } from "lucide-react";
import { Button } from "@/components/ui/button";

interface NavigationProps {
  variant?: "default" | "dark";
}

export default function Navigation({ variant = "default" }: NavigationProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const [location] = useLocation();
  const moreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close More menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setIsMoreOpen(false);
      }
    };
    if (isMoreOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [isMoreOpen]);

  // Close More menu on route change
  useEffect(() => {
    setIsMoreOpen(false);
  }, [location]);

  // Desktop nav links order: About, Work, Services, Models, Blog, Contact
  const desktopNavLinks = [
    { name: "About", href: "/about" },
    { name: "Work", href: "/work" },
    { name: "Services", href: "/services" },
    { name: "Models", href: "/models" },
    { name: "Blog", href: "/blog" },
    { name: "Contact", href: "/contact" },
  ];

  // Mobile/Tablet primary bottom nav items: Home, About, Work, Services
  const primaryBottomNav = [
    { name: "Home", href: "/", icon: Home },
    { name: "About", href: "/about", icon: Users },
    { name: "Work", href: "/work", icon: Briefcase },
    { name: "Services", href: "/services", icon: Layers },
  ];

  // Overflow items in the "More" drop-up: Models, Strategy, Blog, Production Hub, Contact
  const moreNavItems = [
    { name: "Models", href: "/models", icon: UserCheck },
    { name: "Strategy", href: "/strategy", icon: Compass },
    { name: "Blog", href: "/blog", icon: BookOpen },
    { name: "Production Hub", href: "/production-hub", icon: Headphones },
    { name: "Contact", href: "/contact", icon: Mail },
  ];

  const isMoreActive = moreNavItems.some(
    (item) => location === item.href || (item.href !== "/" && location.startsWith(item.href))
  );

  const useDarkTheme = isScrolled || variant === "dark";

  return (
    <>
      {/* Desktop Top Navigation - HIDDEN on mobile and tablet, only visible on lg+ */}
      <nav
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-300 border-b border-transparent hidden lg:block",
          isScrolled
            ? "bg-background/80 backdrop-blur-md border-border py-4"
            : "bg-transparent py-6"
        )}
      >
        <div className="container flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="relative w-48 h-16 overflow-hidden">
              <img
                src="/logo.png"
                alt="Pixel Bloom Logo"
                className={cn(
                  "object-contain w-full h-full transition-all duration-500 group-hover:scale-105 origin-left",
                  !useDarkTheme && "brightness-0 invert"
                )}
              />
            </div>
          </Link>

          <div className="flex items-center gap-8">
            {desktopNavLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className={cn(
                  "text-sm font-medium tracking-wide transition-colors hover:text-primary relative after:content-[''] after:absolute after:left-0 after:bottom-[-4px] after:w-0 after:h-[2px] after:bg-primary after:transition-all after:duration-300 hover:after:w-full",
                  location === link.href
                    ? "text-primary after:w-full"
                    : useDarkTheme
                    ? "text-foreground/80"
                    : "text-white/90"
                )}
              >
                {link.name}
              </Link>
            ))}
            <Link href="/production-hub">
              <Button
                variant={useDarkTheme ? "default" : "secondary"}
                className="rounded-none font-display font-semibold tracking-wide"
              >
                Production Hub
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Mobile & Tablet Top Header Bar - white background with original-color logo (visible below lg) */}
      <div className="fixed top-0 left-0 right-0 z-50 lg:hidden bg-white border-b border-gray-100 shadow-sm">
        <div className="container py-3">
          <Link href="/" className="inline-block">
            <div className="relative w-36 h-12 overflow-hidden">
              <img
                src="/logo.png"
                alt="Pixel Bloom Logo"
                className="object-contain w-full h-full"
              />
            </div>
          </Link>
        </div>
      </div>

      {/* Mobile & Tablet Bottom Navigation Bar (app-style) - visible below lg */}
      <div className="fixed bottom-0 left-0 right-0 z-50 lg:hidden bg-background/95 backdrop-blur-lg border-t border-border">
        <div className="flex items-center justify-around px-1 py-1 pb-[env(safe-area-inset-bottom,0px)]">
          {primaryBottomNav.map((link) => {
            const Icon = link.icon;
            const isActive = location === link.href || (link.href !== "/" && location.startsWith(link.href));
            return (
              <Link
                key={link.name}
                href={link.href}
                className={cn(
                  "flex flex-col items-center justify-center py-2 px-3 min-w-[56px] rounded-lg transition-all duration-200",
                  isActive
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className={cn("w-5 h-5 mb-0.5", isActive && "stroke-[2.5px]")} />
                <span className={cn("text-[10px] font-medium leading-tight", isActive && "font-bold")}>
                  {link.name}
                </span>
              </Link>
            );
          })}

          {/* More Button with Drop-up */}
          <div ref={moreRef} className="relative">
            <button
              onClick={() => setIsMoreOpen(!isMoreOpen)}
              className={cn(
                "flex flex-col items-center justify-center py-2 px-3 min-w-[56px] rounded-lg transition-all duration-200",
                isMoreActive || isMoreOpen
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <MoreHorizontal className={cn("w-5 h-5 mb-0.5", (isMoreActive || isMoreOpen) && "stroke-[2.5px]")} />
              <span className={cn("text-[10px] font-medium leading-tight", isMoreActive && "font-bold")}>
                More
              </span>
            </button>

            {/* Drop-up Menu */}
            {isMoreOpen && (
              <div className="absolute bottom-full right-0 mb-2 w-56 bg-white rounded-xl shadow-2xl border border-gray-100 overflow-hidden animate-in slide-in-from-bottom-4 duration-200">
                {moreNavItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      className={cn(
                        "flex items-center gap-3 px-4 py-3 text-sm transition-colors border-b border-gray-50 last:border-b-0",
                        isActive
                          ? "bg-primary/5 text-primary font-medium"
                          : "text-neutral-700 hover:bg-gray-50"
                      )}
                      onClick={() => setIsMoreOpen(false)}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      {item.name}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
