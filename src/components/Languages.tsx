import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle } from "lucide-react";

const Languages = () => {
  const languages = [
    { name: "Hindi", native: "हिन्दी", speakers: "600M+", status: "Available" },
    { name: "Telugu", native: "తెలుగు", speakers: "95M+", status: "Available" },
    { name: "Tamil", native: "தமிழ்", speakers: "78M+", status: "Available" },
    { name: "Kannada", native: "ಕನ್ನಡ", speakers: "44M+", status: "Available" },
    { name: "Bengali", native: "বাংলা", speakers: "100M+", status: "Available" },
    { name: "Marathi", native: "मराठी", speakers: "83M+", status: "Available" },
    { name: "Gujarati", native: "ગુજરાતી", speakers: "56M+", status: "Coming Soon" },
    { name: "Punjabi", native: "ਪੰਜਾਬੀ", speakers: "33M+", status: "Coming Soon" },
    { name: "Malayalam", native: "മലയാളം", speakers: "38M+", status: "Coming Soon" },
    { name: "Odia", native: "ଓଡ଼ିଆ", speakers: "38M+", status: "Coming Soon" },
    { name: "Assamese", native: "অসমীয়া", speakers: "15M+", status: "Coming Soon" },
    { name: "Urdu", native: "اردو", speakers: "70M+", status: "Coming Soon" }
  ];

  const availableLanguages = languages.filter(lang => lang.status === "Available");
  const comingSoonLanguages = languages.filter(lang => lang.status === "Coming Soon");

  return (
    <section id="languages" className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <Badge className="mb-4 bg-primary/10 text-primary border-primary/20">
            Supported Languages
          </Badge>
          <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-6">
            Learn in Your{" "}
            <span className="bg-gradient-hero bg-clip-text text-transparent">
              Native Language
            </span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            VidyaMitra supports major Indian regional languages, making quality education 
            accessible to millions of students across the country.
          </p>
        </div>

        {/* Available Languages */}
        <div className="mb-12">
          <h3 className="text-2xl font-bold text-foreground mb-6 flex items-center">
            <CheckCircle className="h-6 w-6 text-secondary mr-2" />
            Available Now
          </h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {availableLanguages.map((language, index) => (
              <Card key={index} className="hover:shadow-medium transition-smooth border-0 shadow-soft">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg font-semibold">
                      {language.name}
                    </CardTitle>
                    <Badge className="bg-secondary/10 text-secondary border-secondary/20">
                      {language.status}
                    </Badge>
                  </div>
                  <CardDescription className="text-2xl font-bold text-primary">
                    {language.native}
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-muted-foreground">
                    <span className="font-medium">{language.speakers}</span> speakers
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Coming Soon Languages */}
        <div>
          <h3 className="text-2xl font-bold text-foreground mb-6 flex items-center">
            <div className="h-6 w-6 rounded-full border-2 border-muted-foreground mr-2"></div>
            Coming Soon
          </h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {comingSoonLanguages.map((language, index) => (
              <Card key={index} className="hover:shadow-medium transition-smooth border-0 shadow-soft opacity-70">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg font-semibold">
                      {language.name}
                    </CardTitle>
                    <Badge variant="outline">
                      {language.status}
                    </Badge>
                  </div>
                  <CardDescription className="text-2xl font-bold text-muted-foreground">
                    {language.native}
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-muted-foreground">
                    <span className="font-medium">{language.speakers}</span> speakers
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Statistics */}
        <div className="mt-16 text-center">
          <Card className="bg-gradient-primary text-white shadow-strong max-w-4xl mx-auto">
            <CardContent className="p-8">
              <div className="grid md:grid-cols-3 gap-8">
                <div>
                  <div className="text-4xl font-bold mb-2">1B+</div>
                  <div className="text-white/80">Total Speakers Supported</div>
                </div>
                <div>
                  <div className="text-4xl font-bold mb-2">12+</div>
                  <div className="text-white/80">Languages (Current + Planned)</div>
                </div>
                <div>
                  <div className="text-4xl font-bold mb-2">28</div>
                  <div className="text-white/80">Indian States Covered</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default Languages;