import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Trophy, 
  Star, 
  Target, 
  Award,
  BarChart3,
  Users
} from "lucide-react";

const Gamification = () => {
  const features = [
    {
      icon: <Trophy className="h-8 w-8" />,
      title: "Achievement Badges",
      description: "Earn badges for completing chapters, quizzes, and learning milestones",
      color: "text-primary",
      bgColor: "bg-primary/10"
    },
    {
      icon: <Star className="h-8 w-8" />,
      title: "Progress Tracking",
      description: "Visual progress dashboard showing chapters covered and quiz scores",
      color: "text-secondary",
      bgColor: "bg-secondary/10"
    },
    {
      icon: <Target className="h-8 w-8" />,
      title: "Daily Challenges",
      description: "Interactive daily challenges to keep students engaged and motivated",
      color: "text-primary",
      bgColor: "bg-primary/10"
    },
    {
      icon: <Award className="h-8 w-8" />,
      title: "Skill Levels",
      description: "Level up your knowledge in different subjects with skill trees",
      color: "text-secondary",
      bgColor: "bg-secondary/10"
    },
    {
      icon: <BarChart3 className="h-8 w-8" />,
      title: "Learning Analytics",
      description: "Detailed insights into learning patterns and improvement areas",
      color: "text-primary",
      bgColor: "bg-primary/10"
    },
    {
      icon: <Users className="h-8 w-8" />,
      title: "Class Leaderboards",
      description: "Friendly competition with classmates to encourage learning",
      color: "text-secondary",
      bgColor: "bg-secondary/10"
    }
  ];

  const sampleBadges = [
    { name: "First Quiz Master", description: "Complete your first quiz", color: "bg-yellow-400" },
    { name: "100 Flashcards", description: "Review 100 flashcards", color: "bg-blue-400" },
    { name: "Chapter Champion", description: "Complete 5 chapters", color: "bg-green-400" },
    { name: "Voice Explorer", description: "Ask 50 voice questions", color: "bg-purple-400" },
    { name: "Offline Warrior", description: "Study for 7 days offline", color: "bg-red-400" },
    { name: "Language Master", description: "Learn in 3+ languages", color: "bg-indigo-400" }
  ];

  return (
    <section className="py-20 bg-gradient-subtle">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <Badge className="mb-4 bg-primary/10 text-primary border-primary/20">
            Gamified Learning
          </Badge>
          <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-6">
            Make Learning{" "}
            <span className="bg-gradient-hero bg-clip-text text-transparent">
              Fun & Engaging
            </span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Transform education into an exciting journey with achievements, progress tracking, 
            and friendly competition that motivates students to excel.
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

        {/* Sample Badges */}
        <div className="bg-card rounded-2xl p-8 shadow-medium">
          <h3 className="text-2xl font-bold text-center mb-8">Sample Achievement Badges</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {sampleBadges.map((badge, index) => (
              <div key={index} className="text-center">
                <div className={`${badge.color} w-16 h-16 rounded-full mx-auto mb-3 flex items-center justify-center shadow-medium`}>
                  <Trophy className="h-8 w-8 text-white" />
                </div>
                <h4 className="font-semibold text-sm mb-1">{badge.name}</h4>
                <p className="text-xs text-muted-foreground">{badge.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Impact Stats */}
        <div className="grid md:grid-cols-3 gap-6 mt-16">
          <Card className="bg-gradient-primary text-white shadow-medium text-center p-6">
            <CardContent>
              <div className="text-3xl font-bold mb-2">85%</div>
              <div className="text-white/80">Increased Engagement with Gamification</div>
            </CardContent>
          </Card>
          
          <Card className="bg-gradient-secondary text-white shadow-medium text-center p-6">
            <CardContent>
              <div className="text-3xl font-bold mb-2">40%</div>
              <div className="text-white/80">Better Knowledge Retention</div>
            </CardContent>
          </Card>
          
          <Card className="bg-gradient-primary text-white shadow-medium text-center p-6">
            <CardContent>
              <div className="text-3xl font-bold mb-2">90%</div>
              <div className="text-white/80">Students Complete More Lessons</div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default Gamification;