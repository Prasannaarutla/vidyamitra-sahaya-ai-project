import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Camera, 
  Scan, 
  FileText, 
  Zap, 
  BookOpen,
  BrainCircuit,
  Sparkles
} from "lucide-react";

const ContentGeneration = () => {
  const features = [
    {
      icon: <Camera className="h-8 w-8" />,
      title: "Smart Camera Scanning",
      description: "Scan textbook pages with your phone camera using advanced OCR technology",
      color: "text-primary",
      bgColor: "bg-primary/10"
    },
    {
      icon: <BrainCircuit className="h-8 w-8" />,
      title: "AI Content Generation",
      description: "Automatically generate summaries, notes, and flashcards from scanned content",
      color: "text-secondary",
      bgColor: "bg-secondary/10"
    },
    {
      icon: <FileText className="h-8 w-8" />,
      title: "Chapter Summaries",
      description: "Get concise, well-structured summaries of complex chapters in your language",
      color: "text-primary",
      bgColor: "bg-primary/10"
    },
    {
      icon: <Sparkles className="h-8 w-8" />,
      title: "Smart Flashcards",
      description: "Auto-generated flashcards for key concepts, formulas, and definitions",
      color: "text-secondary",
      bgColor: "bg-secondary/10"
    },
    {
      icon: <Zap className="h-8 w-8" />,
      title: "Practice Questions",
      description: "AI creates relevant Q&A and quizzes with instant feedback",
      color: "text-primary",
      bgColor: "bg-primary/10"
    },
    {
      icon: <Scan className="h-8 w-8" />,
      title: "Bulk Processing",
      description: "Scan entire textbooks and convert them into interactive learning materials",
      color: "text-secondary",
      bgColor: "bg-secondary/10"
    }
  ];

  return (
    <section className="py-20 bg-gradient-subtle">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <Badge className="mb-4 bg-primary/10 text-primary border-primary/20">
            Smart Content Generation
          </Badge>
          <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-6">
            Turn Any Textbook into{" "}
            <span className="bg-gradient-hero bg-clip-text text-transparent">
              Interactive Learning
            </span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            VidyaMitra's AI-powered OCR technology transforms static textbooks into 
            dynamic, personalized learning experiences with just your smartphone camera.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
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

        {/* Process Flow */}
        <div className="bg-card rounded-2xl p-8 shadow-medium">
          <h3 className="text-2xl font-bold text-center mb-8">How Content Generation Works</h3>
          <div className="grid md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="bg-primary text-white w-12 h-12 rounded-full mx-auto mb-4 flex items-center justify-center font-bold text-lg">
                1
              </div>
              <h4 className="font-semibold mb-2">Scan Pages</h4>
              <p className="text-sm text-muted-foreground">Use camera to scan textbook pages or upload images</p>
            </div>
            <div className="text-center">
              <div className="bg-secondary text-white w-12 h-12 rounded-full mx-auto mb-4 flex items-center justify-center font-bold text-lg">
                2
              </div>
              <h4 className="font-semibold mb-2">Extract Text</h4>
              <p className="text-sm text-muted-foreground">Advanced OCR extracts and structures the content</p>
            </div>
            <div className="text-center">
              <div className="bg-primary text-white w-12 h-12 rounded-full mx-auto mb-4 flex items-center justify-center font-bold text-lg">
                3
              </div>
              <h4 className="font-semibold mb-2">AI Processing</h4>
              <p className="text-sm text-muted-foreground">AI generates summaries, notes, and questions</p>
            </div>
            <div className="text-center">
              <div className="bg-secondary text-white w-12 h-12 rounded-full mx-auto mb-4 flex items-center justify-center font-bold text-lg">
                4
              </div>
              <h4 className="font-semibold mb-2">Ready to Learn</h4>
              <p className="text-sm text-muted-foreground">Interactive content available in your language</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContentGeneration;