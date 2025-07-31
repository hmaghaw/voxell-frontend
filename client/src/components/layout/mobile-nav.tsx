import { useState } from "react";
import { useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  BarChart3,
  Phone,
  Users,
  Settings,
  Calendar,
  Languages,
  Briefcase,
  Clock,
  PhoneCall,
  Menu,
  X
} from "lucide-react";

const navigation = [
  { name: "Dashboard", href: "/", icon: BarChart3 },
  { name: "Calendar", href: "/calendar", icon: Calendar },
  { name: "Customers", href: "/customers", icon: Users },
  { name: "Services", href: "/services", icon: Briefcase },
  { name: "Call Conversations", href: "/call-conversations", icon: PhoneCall },
  { name: "Business Hours", href: "/business-hours", icon: Clock },
  { name: "Phone Numbers", href: "/business-phones", icon: Phone },
  { name: "Translations", href: "/translations", icon: Languages },
  { name: "Settings", href: "/settings", icon: Settings },
];

export default function MobileNav() {
  const [location, setLocation] = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const handleNavigation = (href: string) => {
    setLocation(href);
    setIsOpen(false);
  };

  return (
    <div className="md:hidden">
      {/* Mobile Header */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center space-x-3">
            <div className="gradient-primary w-8 h-8 rounded-lg flex items-center justify-center">
              <Calendar className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900 dark:text-white">Elite Wellness</h1>
              <p className="text-xs text-gray-500 dark:text-gray-400">Spa Management</p>
            </div>
          </div>
          
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="sm" className="p-2">
                <Menu className="w-6 h-6" />
                <span className="sr-only">Open menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72 p-0">
              <div className="flex items-center justify-between p-4 border-b">
                <div className="flex items-center space-x-3">
                  <div className="gradient-primary w-8 h-8 rounded-lg flex items-center justify-center">
                    <Calendar className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h1 className="text-lg font-bold text-gray-900 dark:text-white">Elite Wellness</h1>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Spa Management</p>
                  </div>
                </div>
                <Button variant="ghost" size="sm" onClick={() => setIsOpen(false)}>
                  <X className="w-5 h-5" />
                </Button>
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
                        onClick={() => handleNavigation(item.href || "/")}
                      >
                        <item.icon className="mr-3 h-4 w-4" />
                        {item.name}
                      </Button>
                    );
                  })}
                </nav>
              </ScrollArea>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
        <div className="grid grid-cols-5 gap-1 p-2">
          {navigation.slice(0, 5).map((item) => {
            const isActive = location === item.href;
            return (
              <Button
                key={item.name}
                variant="ghost"
                size="sm"
                className={cn(
                  "flex flex-col items-center justify-center h-12 text-xs",
                  isActive
                    ? "text-primary bg-primary/10"
                    : "text-gray-600 dark:text-gray-400"
                )}
                onClick={() => setLocation(item.href || "/")}
              >
                <item.icon className="w-4 h-4 mb-1" />
                <span className="truncate">{item.name.split(' ')[0]}</span>
              </Button>
            );
          })}
        </div>
      </div>
    </div>
  );
}