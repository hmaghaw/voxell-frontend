import { useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  BarChart3,
  Phone,
  Heart,
  FileText,
  Users,
  Settings,
  Calendar,
  Radio,
  Languages,
  Briefcase,
  Clock,
  Database,
  PhoneCall
} from "lucide-react";

const navigation = [
  { name: "Dashboard", href: "/", icon: BarChart3 },
  { name: "Calendar", href: "/calendar", icon: Calendar },
  { name: "Call Conversations", href: "/call-conversations", icon: PhoneCall },
  { name: "Voice Analytics", href: "/voice-analytics", icon: Radio },
  { name: "Call Insights", href: "/call-insights", icon: Phone },
  { name: "Sentiment Analysis", href: "/sentiment-analysis", icon: Heart },
  { name: "Reports", href: "/reports", icon: FileText },
  { name: "Team Management", href: "/team-management", icon: Users },
  { name: "Translations", href: "/translations", icon: Languages },
  { name: "Services", href: "/services", icon: Briefcase },
  { name: "Business Hours", href: "/business-hours", icon: Clock },
  { name: "Phone Numbers", href: "/business-phones", icon: Phone },
  { name: "Customers", href: "/customers", icon: Users },
  { name: "Database", href: "/database", icon: Database },
  { name: "Settings", href: "/settings", icon: Settings },
];

export default function Sidebar() {
  const [location, setLocation] = useLocation();

  return (
    <div className="w-64 bg-white dark:bg-gray-800 shadow-lg border-r border-gray-200 dark:border-gray-700 sidebar-transition">
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center space-x-3">
          <div className="gradient-primary w-10 h-10 rounded-lg flex items-center justify-center">
            <Calendar className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">Elite Wellness</h1>
            <p className="text-xs text-gray-500 dark:text-gray-400">Spa Management</p>
          </div>
        </div>
      </div>

      <ScrollArea className="flex-1 px-4 py-6">
        <nav className="space-y-2">
          {navigation.map((item) => {
            const isActive = location === item.href;
            return (
              <Button
                key={item.name}
                variant={isActive ? "default" : "ghost"}
                className={cn(
                  "w-full justify-start text-sm font-medium transition-all",
                  isActive
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                )}
                onClick={() => setLocation(item.href || "/")}
              >
                <item.icon className="mr-3 h-4 w-4" />
                {item.name}
              </Button>
            );
          })}
        </nav>
      </ScrollArea>
    </div>
  );
}
