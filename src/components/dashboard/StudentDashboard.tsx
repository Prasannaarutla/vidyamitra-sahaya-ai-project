import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { BookOpen, Trophy, Zap, MessageCircle, Upload, Brain } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface StudentProgress {
  chapter: string;
  score: number;
  streak: number;
  badges: string[] | any;
}

interface LeaderboardEntry {
  points: number;
  rank: number;
}

export default function StudentDashboard() {
  const { profile } = useAuth();
  const [progress, setProgress] = useState<StudentProgress[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry | null>(null);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (profile) {
      fetchProgress();
      fetchLeaderboard();
    }
  }, [profile]);

  const fetchProgress = async () => {
    const { data, error } = await supabase
      .from('progress')
      .select('*')
      .eq('student_id', profile?.id);
    
    if (error) {
      console.error('Error fetching progress:', error);
    } else {
      setProgress(data || []);
    }
  };

  const fetchLeaderboard = async () => {
    const { data, error } = await supabase
      .from('leaderboard')
      .select('points, rank')
      .eq('student_id', profile?.id)
      .single();
    
    if (error) {
      console.error('Error fetching leaderboard:', error);
    } else {
      setLeaderboard(data);
    }
  };

  const askQuestion = async () => {
    if (!question.trim()) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('ai-tutor', {
        body: {
          question,
          language: profile?.preferred_language || 'English',
          userId: profile?.id
        }
      });
      
      if (error) throw error;
      
      setAnswer(data.answer);
      toast.success('Question answered successfully!');
    } catch (error) {
      console.error('Error asking question:', error);
      toast.error('Failed to get answer. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const totalBadges = progress.reduce((acc, p) => acc + p.badges.length, 0);
  const averageScore = progress.length > 0 ? Math.round(progress.reduce((acc, p) => acc + p.score, 0) / progress.length) : 0;
  const maxStreak = progress.length > 0 ? Math.max(...progress.map(p => p.streak)) : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Welcome back, {profile?.name}!</h1>
          <p className="text-muted-foreground">Continue your learning journey</p>
        </div>
        <div className="flex items-center space-x-2">
          <Trophy className="h-5 w-5 text-yellow-500" />
          <span className="font-semibold">{leaderboard?.points || 0} XP</span>
          {leaderboard?.rank && (
            <Badge variant="secondary">Rank #{leaderboard.rank}</Badge>
          )}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Score</CardTitle>
            <Brain className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{averageScore}%</div>
            <Progress value={averageScore} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Study Streak</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{maxStreak} days</div>
            <p className="text-xs text-muted-foreground">Keep it up!</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Badges Earned</CardTitle>
            <Trophy className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalBadges}</div>
            <p className="text-xs text-muted-foreground">Achievements unlocked</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total XP</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{leaderboard?.points || 0}</div>
            <p className="text-xs text-muted-foreground">Experience points</p>
          </CardContent>
        </Card>
      </div>

      {/* AI Tutor Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <MessageCircle className="h-5 w-5" />
            <span>AI Tutor</span>
          </CardTitle>
          <CardDescription>
            Ask any question and get personalized help in your preferred language
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex space-x-2">
            <input
              type="text"
              placeholder="Ask a question about your studies..."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              className="flex-1 px-3 py-2 border rounded-md"
              onKeyPress={(e) => e.key === 'Enter' && askQuestion()}
            />
            <Button onClick={askQuestion} disabled={loading}>
              {loading ? 'Thinking...' : 'Ask'}
            </Button>
          </div>
          {answer && (
            <div className="p-4 bg-muted rounded-lg">
              <p className="text-sm">{answer}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Progress Section */}
      <Card>
        <CardHeader>
          <CardTitle>Your Progress</CardTitle>
          <CardDescription>Track your learning across different subjects</CardDescription>
        </CardHeader>
        <CardContent>
          {progress.length > 0 ? (
            <div className="space-y-4">
              {progress.map((item, index) => (
                <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h3 className="font-medium">{item.chapter}</h3>
                    <p className="text-sm text-muted-foreground">Score: {item.score}% • Streak: {item.streak} days</p>
                  </div>
                  <div className="flex space-x-2">
                    {item.badges.map((badge, badgeIndex) => (
                      <Badge key={badgeIndex} variant="secondary">
                        {badge.replace('_', ' ')}
                      </Badge>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No progress yet. Start learning to see your stats!</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Upload className="h-5 w-5" />
              <span>Upload Study Material</span>
            </CardTitle>
            <CardDescription>
              Upload textbooks or notes for AI-powered content generation
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full">Upload Files</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Trophy className="h-5 w-5" />
              <span>Leaderboard</span>
            </CardTitle>
            <CardDescription>
              See how you rank against other students
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" className="w-full">View Leaderboard</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}