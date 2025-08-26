import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Mic, 
  Globe, 
  BookOpen, 
  Wifi, 
  WifiOff, 
  MessageSquare, 
  Brain,
  Target,
  Volume2
} from "lucide-react";

const Features = () => {
  const features = [
    {
      icon: <Mic className="h-8 w-8" />,
      title: "Voice & Text Input",
      description: "Ask questions naturally using voice or text in your preferred language",
      color: "text-primary",
      bgColor: "bg-primary/10"
    },
    {
      icon: <Globe className="h-8 w-8" />,
      title: "Regional Language Support",
      description: "Learn in Hindi, Telugu, Tamil, Kannada, Bengali, and 8+ more languages",
      color: "text-secondary",
      bgColor: "bg-secondary/10"
    },
    {
      icon: <BookOpen className="h-8 w-8" />,
      title: "Curriculum-Aware",
      description: "Aligned with NCERT and state syllabi for accurate, relevant answers",
      color: "text-primary",
      bgColor: "bg-primary/10"
    },
    {
      icon: <MessageSquare className="h-8 w-8" />,
      title: "Bilingual Explanations",
      description: "Get answers in your regional language plus English to build bilingual skills",
      color: "text-secondary",
      bgColor: "bg-secondary/10"
    },
    {
      icon: <WifiOff className="h-8 w-8" />,
      title: "Offline Mode",
      description: "Continue learning even without internet using local AI models",
      color: "text-primary",
      bgColor: "bg-primary/10"
    },
    {
      icon: <Target className="h-8 w-8" />,
      title: "Personalized Learning",
      description: "AI adapts to your learning pace and provides customized explanations",
      color: "text-secondary",
      bgColor: "bg-secondary/10"
    },
    {
      icon: <Volume2 className="h-8 w-8" />,
      title: "Text-to-Speech",
      description: "Listen to explanations with natural-sounding regional language voices",
      color: "text-primary",
      bgColor: "bg-primary/10"
    },
    {
      icon: <Brain className="h-8 w-8" />,
      title: "Interactive Feedback",
      description: "Quizzes, tests, and gamified learning to reinforce understanding",
      color: "text-secondary",
      bgColor: "bg-secondary/10"
    }
  ];

  return (
    <section id="features" className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <Badge className="mb-4 bg-primary/10 text-primary border-primary/20">
            Key Features
          </Badge>
          <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-6">
            Powerful AI Learning{" "}
            <span className="bg-gradient-hero bg-clip-text text-transparent">
              Made Simple
            </span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            VidyaMitra combines cutting-edge AI technology with deep understanding 
            of Indian education to create an inclusive learning experience.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <Card 
              key={index} 
              className="hover:shadow-medium transition-smooth hover:scale-105 border-0 shadow-soft"
            >
              <CardHeader className="text-center pb-4">
                <div className={`${feature.bgColor} ${feature.color} w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center`}>
                  {feature.icon}
                </div>
                <CardTitle className="text-lg font-semibold">
                  {feature.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-center pt-0">
                <CardDescription className="text-muted-foreground">
                  {feature.description}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Technology Stack Preview */}
        <div className="mt-20 text-center">
          <h3 className="text-2xl font-bold text-foreground mb-8">
            Powered by Advanced AI Technology
          </h3>
          <div className="flex flex-wrap justify-center gap-4">
            {["OpenAI GPT-4", "Whisper STT", "MarianMT Translation", "Coqui TTS", "FAISS Vector DB", "LangChain"].map((tech) => (
              <Badge key={tech} variant="outline" className="px-4 py-2 text-sm">
                {tech}
              </Badge>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Features;