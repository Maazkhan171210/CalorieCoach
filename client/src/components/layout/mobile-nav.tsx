import { useLocation } from "wouter";
import { Link } from "wouter";
import { Home, Camera, Book, User } from "lucide-react";

export function MobileNav() {
  const [location] = useLocation();

  const navItems = [
    { href: "/", icon: Home, label: "Home", active: location === "/" },
    { href: "/scanner", icon: Camera, label: "Scan", active: location === "/scanner" },
    { href: "/diary", icon: Book, label: "Diary", active: location === "/diary" },
    { href: "/profile", icon: User, label: "Profile", active: location === "/profile" }
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border" data-testid="nav-mobile">
      <div className="grid grid-cols-4 h-16">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center space-y-1 transition-colors ${
                item.active 
                  ? "text-primary" 
                  : "text-muted-foreground hover:text-foreground"
              }`}
              data-testid={`nav-mobile-${item.label.toLowerCase()}`}
            >
              <Icon className="h-5 w-5" />
              <span className="text-xs">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
