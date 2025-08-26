import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  WifiOff, 
  Download, 
  Smartphone, 
  RefreshCw,
  HardDrive,
  Shield
} from "lucide-react";

const OfflineFirst = () => {
  const capabilities = [
    {
      icon: <WifiOff className="h-8 w-8" />,
      title: "Works Without Internet",
      description: "Continue learning even in areas with poor or no internet connectivity",
      color: "text-primary",
      bgColor: "bg-primary/10"
    },
    {
      icon: <Download className="h-8 w-8" />,
      title: "Chapter Downloads",
      description: "Download specific chapters and modules for offline access",
      color: "text-secondary",
      bgColor: "bg-secondary/10"
    },
    {
      icon: <Smartphone className="h-8 w-8" />,
      title: "Low-End Device Optimized",
      description: "Runs smoothly on budget Android phones with limited storage",
      color: "text-primary",
      bgColor: "bg-primary/10"
    },
    {
      icon: <HardDrive className="h-8 w-8" />,
      title: "On-Device AI",
      description: "Local AI processing for Q&A, translation, and voice features",
      color: "text-secondary",
      bgColor: "bg-secondary/10"
    },
    {
      icon: <RefreshCw className="h-8 w-8" />,
      title: "Auto-Sync Progress",
      description: "Learning progress syncs automatically when connection is restored",
      color: "text-primary",
      bgColor: "bg-primary/10"
    },
    {
      icon: <Shield className="h-8 w-8" />,
      title: "Data Efficiency",
      description: "Minimal data usage with smart compression and caching",
      color: "text-secondary",
      bgColor: "bg-secondary/10"
    }
  ];

  return (
    <section className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <Badge className="mb-4 bg-secondary/10 text-secondary border-secondary/20">
            Offline-First Design
          </Badge>
          <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-6">
            Learning Never Stops,{" "}
            <span className="bg-gradient-hero bg-clip-text text-transparent">
              Even Offline
            </span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Designed specifically for rural India, VidyaMitra ensures uninterrupted 
            learning with powerful offline capabilities and efficient data usage.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {capabilities.map((capability, index) => (
            <Card 
              key={index} 
              className="hover:shadow-medium transition-smooth hover:scale-105 border-0 shadow-soft"
            >
              <CardHeader className="text-center pb-4">
                <div className={`${capability.bgColor} ${capability.color} w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center`}>
                  {capability.icon}
                </div>
                <CardTitle className="text-lg font-semibold">
                  {capability.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-center pt-0">
                <CardDescription className="text-muted-foreground">
                  {capability.description}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Statistics */}
        <div className="grid md:grid-cols-3 gap-6">
          <Card className="bg-gradient-primary text-white shadow-medium text-center p-6">
            <CardContent>
              <div className="text-3xl font-bold mb-2">70%</div>
              <div className="text-white/80">of Rural India has Poor Connectivity</div>
            </CardContent>
          </Card>
          
          <Card className="bg-gradient-secondary text-white shadow-medium text-center p-6">
            <CardContent>
              <div className="text-3xl font-bold mb-2">&lt;50MB</div>
              <div className="text-white/80">App Size for Core Features</div>
            </CardContent>
          </Card>
          
          <Card className="bg-gradient-primary text-white shadow-medium text-center p-6">
            <CardContent>
              <div className="text-3xl font-bold mb-2">100%</div>
              <div className="text-white/80">Functionality Available Offline</div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default OfflineFirst;