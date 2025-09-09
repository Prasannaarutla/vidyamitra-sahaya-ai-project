import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import heroImage from "@/assets/hero-image.jpg";
import { Mic, BookOpen, Globe, Brain } from "lucide-react";

const Hero = () => {
  return (
    <section className="relative min-h-screen flex items-center bg-gradient-subtle">
      <div className="container mx-auto px-4 py-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Column - Content */}
          <div className="space-y-8">
            <div className="space-y-4">
              <Badge className="bg-secondary/10 text-secondary border-secondary/20 hover:bg-secondary/20">
                Tech4Good • AI for Education
              </Badge>
              
              <h1 className="text-4xl md:text-6xl font-bold text-foreground leading-tight">
                Learn in Your{" "}
                <span className="bg-gradient-hero bg-clip-text text-transparent">
                  Mother Tongue
                </span>
              </h1>
              
              <p className="text-xl text-muted-foreground leading-relaxed max-w-2xl">
                VidyaMitra is an AI-powered tutor that provides personalized education 
                in regional languages, making quality learning accessible to every student 
                across India.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/auth">
                <Button variant="hero" size="lg" className="text-lg px-8 py-6">
                  Start Learning Free
                </Button>
              </Link>
              <Link to="/auth">
                <Button variant="outline" size="lg" className="text-lg px-8 py-6">
                  Try Camera Demo
                </Button>
              </Link>
            </div>

            {/* Quick Features */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-8">
              <Card className="p-4 text-center hover:shadow-medium transition-smooth">
                <Mic className="h-8 w-8 text-primary mx-auto mb-2" />
                <p className="text-sm font-medium">Voice Input</p>
              </Card>
              
              <Card className="p-4 text-center hover:shadow-medium transition-smooth">
                <Globe className="h-8 w-8 text-secondary mx-auto mb-2" />
                <p className="text-sm font-medium">12+ Languages</p>
              </Card>
              
              <Card className="p-4 text-center hover:shadow-medium transition-smooth">
                <BookOpen className="h-8 w-8 text-primary mx-auto mb-2" />
                <p className="text-sm font-medium">NCERT Aligned</p>
              </Card>
              
              <Card className="p-4 text-center hover:shadow-medium transition-smooth">
                <Brain className="h-8 w-8 text-secondary mx-auto mb-2" />
                <p className="text-sm font-medium">AI Powered</p>
              </Card>
            </div>
          </div>

          {/* Right Column - Hero Image */}
          <div className="relative">
            <div className="relative z-10">
              <img 
                src={heroImage} 
                alt="Students learning with VidyaMitra AI tutor"
                className="rounded-2xl shadow-strong w-full h-auto"
              />
            </div>
            
            {/* Floating Elements */}
            <div className="absolute -top-4 -right-4 z-20">
              <Card className="p-4 bg-gradient-primary text-white shadow-medium">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-sm font-medium">AI Active</span>
                </div>
              </Card>
            </div>
            
            <div className="absolute -bottom-4 -left-4 z-20">
              <Card className="p-4 bg-secondary text-white shadow-medium">
                <div className="text-center">
                  <div className="text-2xl font-bold">50K+</div>
                  <div className="text-sm">Students Helped</div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;