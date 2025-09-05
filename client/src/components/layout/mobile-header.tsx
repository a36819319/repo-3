import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Menu, X, Home, Calendar, BookOpen, BarChart3, GraduationCap } from "lucide-react";
import { cn } from "@/lib/utils";

const navigationItems = [
  { name: "Dashboard", path: "/", icon: Home },
  { name: "Courses", path: "/courses", icon: GraduationCap },
  { name: "Assignments", path: "/assignments", icon: BookOpen },
  { name: "Grades", path: "/grades", icon: BarChart3 },
  { name: "Calendar", path: "/calendar", icon: Calendar },
];

export default function MobileHeader() {
  const [isOpen, setIsOpen] = useState(false);
  const [location] = useLocation();

  return (
    <>
      <div className="lg:hidden fixed top-0 left-0 right-0 z-40 bg-card border-b border-border px-4 py-3 flex items-center justify-between">
        <h1 className="text-xl font-semibold text-primary">AcademicTracker</h1>
        <button 
          data-testid="mobile-menu-toggle"
          onClick={() => setIsOpen(true)}
          className="p-2 hover:bg-accent rounded-md"
        >
          <Menu className="w-6 h-6" />
        </button>
      </div>

      {/* Mobile Sidebar Overlay */}
      {isOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div 
            className="fixed inset-0 bg-black bg-opacity-50" 
            onClick={() => setIsOpen(false)}
          />
          <nav className="fixed left-0 top-0 h-full w-64 bg-card border-r border-border flex flex-col">
            <div className="p-6 border-b border-border flex items-center justify-between">
              <h1 className="text-2xl font-bold text-primary">AcademicTracker</h1>
              <button 
                data-testid="mobile-menu-close"
                onClick={() => setIsOpen(false)}
                className="p-2 hover:bg-accent rounded-md"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="flex-1 p-4">
              <ul className="space-y-2">
                {navigationItems.map((item) => {
                  const isActive = location === item.path;
                  const Icon = item.icon;
                  
                  return (
                    <li key={item.path}>
                      <Link href={item.path}>
                        <button 
                          data-testid={`mobile-nav-${item.name.toLowerCase()}`}
                          onClick={() => setIsOpen(false)}
                          className={cn(
                            "w-full flex items-center space-x-3 px-3 py-2 rounded-md text-left transition-colors",
                            isActive ? "tab-active" : "tab-inactive"
                          )}
                        >
                          <Icon className="w-5 h-5" />
                          <span>{item.name}</span>
                        </button>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
