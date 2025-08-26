import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight, Mic, Languages, Search, Volume2 } from "lucide-react";

const HowItWorks = () => {
  const steps = [
    {
      step: "1",
      icon: <Mic className="h-8 w-8" />,
      title: "Speak or Type",
      description: "Ask your question in Hindi, Telugu, Tamil, or any supported regional language",
      color: "text-primary",
      bgColor: "bg-primary"
    },
    {
      step: "2", 
      icon: <Languages className="h-8 w-8" />,
      title: "AI Translation",
      description: "Our AI instantly translates and understands your question using advanced NLP",
      color: "text-secondary",
      bgColor: "bg-secondary"
    },
    {
      step: "3",
      icon: <Search className="h-8 w-8" />,
      title: "Smart Search",
      description: "AI searches through NCERT and state syllabus content for accurate answers",
      color: "text-primary", 
      bgColor: "bg-primary"
    },
    {
      step: "4",
      icon: <Volume2 className="h-8 w-8" />,
      title: "Learn & Listen",
      description: "Get bilingual explanations you can read and hear in your preferred language",
      color: "text-secondary",
      bgColor: "bg-secondary"
    }
  ];

  return (
    <section id="how-it-works" className="py-20 bg-gradient-subtle">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <Badge className="mb-4 bg-secondary/10 text-secondary border-secondary/20">
            How It Works
          </Badge>
          <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-6">
            Learning Made{" "}
            <span className="bg-gradient-hero bg-clip-text text-transparent">
              Effortless
            </span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            VidyaMitra's AI workflow makes it simple to get help with your studies in just four easy steps.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => (
            <div key={index} className="relative">
              <Card className="hover:shadow-medium transition-smooth border-0 shadow-soft h-full">
                <CardHeader className="text-center pb-4">
                  <div className={`${step.bgColor} text-white w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center shadow-medium`}>
                    {step.icon}
                  </div>
                  <Badge className="mb-2" variant="outline">
                    Step {step.step}
                  </Badge>
                  <CardTitle className="text-xl font-semibold">
                    {step.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-center pt-0">
                  <CardDescription className="text-muted-foreground text-base">
                    {step.description}
                  </CardDescription>
                </CardContent>
              </Card>
              
              {/* Arrow between cards */}
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-1/2 -right-4 transform -translate-y-1/2 text-muted-foreground">
                  <ArrowRight className="h-6 w-6" />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Call to Action */}
        <div className="text-center mt-16">
          <Button variant="hero" size="lg" className="text-lg px-8 py-6">
            Try VidyaMitra Now
            <ArrowRight className="h-5 w-5 ml-2" />
          </Button>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;