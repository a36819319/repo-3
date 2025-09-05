import { useState } from "react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Home, Calendar, BookOpen, BarChart3, Settings, GraduationCap } from "lucide-react";
import SettingsDialog from "@/components/settings/settings-dialog";

const navigationItems = [
  { name: "Dashboard", path: "/", icon: Home },
  { name: "Courses", path: "/courses", icon: GraduationCap },
  { name: "Assignments", path: "/assignments", icon: BookOpen },
  { name: "Grades", path: "/grades", icon: BarChart3 },
  { name: "Calendar", path: "/calendar", icon: Calendar },
];

export default function Sidebar() {
  const [location] = useLocation();
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <nav className="hidden lg:flex w-64 bg-card border-r border-border flex-col">
      <div className="p-6 border-b border-border">
        <h1 className="text-2xl font-bold text-primary">AcademicTracker</h1>
        <p className="text-sm text-muted-foreground mt-1">Stay organized, succeed academically</p>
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
                    data-testid={`nav-${item.name.toLowerCase()}`}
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
      
      <div className="p-4 border-t border-border">
        <button 
          data-testid="nav-settings"
          className="w-full flex items-center space-x-3 px-3 py-2 rounded-md text-left hover:bg-accent transition-colors"
          onClick={() => setSettingsOpen(true)}
        >
          <Settings className="w-5 h-5" />
          <span>Settings</span>
        </button>
      </div>

      <SettingsDialog 
        open={settingsOpen} 
        onOpenChange={setSettingsOpen} 
      />
    </nav>
  );
}
