import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  GraduationCap, 
  Settings, 
  Users, 
  BarChart,
  BookOpen,
  Shield
} from "lucide-react";

const TeacherPortal = () => {
  const teacherFeatures = [
    {
      icon: <BookOpen className="h-8 w-8" />,
      title: "Content Management",
      description: "Upload materials, edit translations, and create custom glossaries",
      color: "text-primary",
      bgColor: "bg-primary/10"
    },
    {
      icon: <Users className="h-8 w-8" />,
      title: "Student Monitoring",
      description: "Track student progress, engagement, and learning outcomes",
      color: "text-secondary",
      bgColor: "bg-secondary/10"
    },
    {
      icon: <BarChart className="h-8 w-8" />,
      title: "Analytics Dashboard",
      description: "Detailed insights into class performance and learning patterns",
      color: "text-primary",
      bgColor: "bg-primary/10"
    }
  ];

  const adminFeatures = [
    {
      icon: <Settings className="h-8 w-8" />,
      title: "System Management",
      description: "Manage users, content quality, and platform configurations",
      color: "text-secondary",
      bgColor: "bg-secondary/10"
    },
    {
      icon: <Shield className="h-8 w-8" />,
      title: "Security & Privacy",
      description: "Ensure data protection and compliance with education standards",
      color: "text-primary",
      bgColor: "bg-primary/10"
    },
    {
      icon: <GraduationCap className="h-8 w-8" />,
      title: "Impact Measurement",
      description: "Track aggregated engagement and educational outcomes",
      color: "text-secondary",
      bgColor: "bg-secondary/10"
    }
  ];

  return (
    <section className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <Badge className="mb-4 bg-primary/10 text-primary border-primary/20">
            Educator Platform
          </Badge>
          <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-6">
            Empowering{" "}
            <span className="bg-gradient-hero bg-clip-text text-transparent">
              Teachers & Administrators
            </span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Comprehensive tools for educators to manage content, monitor progress, 
            and enhance the learning experience for their students.
          </p>
        </div>

        {/* Teacher Features */}
        <div className="mb-16">
          <h3 className="text-2xl font-bold text-center mb-8 flex items-center justify-center">
            <GraduationCap className="h-6 w-6 text-primary mr-2" />
            For Teachers
          </h3>
          <div className="grid md:grid-cols-3 gap-6">
            {teacherFeatures.map((feature, index) => (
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
        </div>

        {/* Admin Features */}
        <div className="mb-16">
          <h3 className="text-2xl font-bold text-center mb-8 flex items-center justify-center">
            <Settings className="h-6 w-6 text-secondary mr-2" />
            For Administrators & NGOs
          </h3>
          <div className="grid md:grid-cols-3 gap-6">
            {adminFeatures.map((feature, index) => (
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
        </div>

        {/* Benefits */}
        <div className="bg-gradient-primary text-white rounded-2xl p-8 shadow-strong">
          <h3 className="text-2xl font-bold text-center mb-8">Benefits for Educators</h3>
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h4 className="font-semibold mb-4">Reduced Workload</h4>
              <ul className="space-y-2 text-white/90">
                <li>• Automated content generation and translation</li>
                <li>• AI-powered quiz and note creation</li>
                <li>• Streamlined student progress tracking</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Enhanced Teaching</h4>
              <ul className="space-y-2 text-white/90">
                <li>• Focus on personalized guidance</li>
                <li>• Data-driven insights for better instruction</li>
                <li>• Multilingual content management</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TeacherPortal;