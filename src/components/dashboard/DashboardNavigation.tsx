import { Button } from "@/components/ui/button";
import { Link, useLocation } from "react-router-dom";
import { Camera, BookOpen, Trophy, FileText, LayoutDashboard } from "lucide-react";

const DashboardNavigation = () => {
  const location = useLocation();

  const navItems = [
    { path: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
    { path: "/camera", icon: Camera, label: "AI Camera" },
    { path: "/quizzes", icon: BookOpen, label: "Quizzes" },
    { path: "/resources", icon: FileText, label: "Resources" },
    { path: "/leaderboard", icon: Trophy, label: "Leaderboard" },
  ];

  return (
    <nav className="flex flex-wrap gap-2 mb-6">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = location.pathname === item.path;
        
        return (
          <Link key={item.path} to={item.path}>
            <Button
              variant={isActive ? "default" : "outline"}
              className={`flex items-center gap-2 ${
                isActive 
                  ? "bg-gradient-to-r from-primary to-secondary text-white" 
                  : "hover:bg-primary/5"
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Button>
          </Link>
        );
      })}
    </nav>
  );
};

export default DashboardNavigation;