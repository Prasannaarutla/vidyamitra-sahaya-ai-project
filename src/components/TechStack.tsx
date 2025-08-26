import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const TechStack = () => {
  const categories = [
    {
      title: "AI & Machine Learning",
      color: "bg-primary",
      technologies: [
        { name: "OpenAI GPT-4", description: "Advanced language understanding" },
        { name: "Whisper STT", description: "Speech-to-text with Indian accents" },
        { name: "IndicTrans2", description: "Regional language translation" },
        { name: "IndicTTS", description: "Natural voice synthesis" },
        { name: "FAISS", description: "Vector database for Q&A" },
        { name: "LangChain", description: "AI application framework" }
      ]
    },
    {
      title: "Mobile & Frontend",
      color: "bg-secondary",
      technologies: [
        { name: "Flutter", description: "Cross-platform mobile development" },
        { name: "Offline-First", description: "Works without internet" },
        { name: "Responsive UI", description: "Optimized for all devices" },
        { name: "Voice Interface", description: "Natural speech interaction" }
      ]
    },
    {
      title: "Backend & Infrastructure",
      color: "bg-primary",
      technologies: [
        { name: "FastAPI", description: "High-performance Python APIs" },
        { name: "PostgreSQL", description: "Robust data storage" },
        { name: "Nanonets OCR", description: "Accurate text extraction" },
        { name: "Cloud CDN", description: "Fast content delivery" }
      ]
    },
    {
      title: "Security & Privacy",
      color: "bg-secondary",
      technologies: [
        { name: "End-to-End Encryption", description: "Data protection in transit & rest" },
        { name: "GDPR Compliant", description: "Privacy by design" },
        { name: "Parental Consent", description: "Child safety protocols" },
        { name: "Ad-Free", description: "Distraction-free learning" }
      ]
    }
  ];

  return (
    <section className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <Badge className="mb-4 bg-primary/10 text-primary border-primary/20">
            Technology Stack
          </Badge>
          <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-6">
            Built with{" "}
            <span className="bg-gradient-hero bg-clip-text text-transparent">
              Cutting-Edge AI
            </span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            VidyaMitra leverages the latest in AI technology to provide a robust, 
            scalable, and secure educational platform designed for India's unique needs.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {categories.map((category, index) => (
            <Card key={index} className="hover:shadow-medium transition-smooth border-0 shadow-soft">
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <div className={`${category.color} w-4 h-4 rounded-full`}></div>
                  <CardTitle className="text-xl">{category.title}</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {category.technologies.map((tech, techIndex) => (
                    <div key={techIndex} className="border-l-2 border-muted pl-4">
                      <h4 className="font-semibold text-foreground">{tech.name}</h4>
                      <p className="text-sm text-muted-foreground">{tech.description}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Architecture Highlights */}
        <div className="mt-16 grid md:grid-cols-3 gap-6">
          <Card className="bg-gradient-primary text-white shadow-medium text-center p-6">
            <CardContent>
              <div className="text-3xl font-bold mb-2">99.9%</div>
              <div className="text-white/80">Uptime with Cloud Infrastructure</div>
            </CardContent>
          </Card>
          
          <Card className="bg-gradient-secondary text-white shadow-medium text-center p-6">
            <CardContent>
              <div className="text-3xl font-bold mb-2">&lt;200ms</div>
              <div className="text-white/80">Average Response Time</div>
            </CardContent>
          </Card>
          
          <Card className="bg-gradient-primary text-white shadow-medium text-center p-6">
            <CardContent>
              <div className="text-3xl font-bold mb-2">100K+</div>
              <div className="text-white/80">Concurrent Users Supported</div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default TechStack;