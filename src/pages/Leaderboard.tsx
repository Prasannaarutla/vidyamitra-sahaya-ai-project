import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Trophy, Medal, Award, TrendingUp, Users, Star } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import BackButton from '@/components/BackButton';

interface LeaderboardEntry {
  id: string;
  student_id: string;
  points: number;
  rank: number;
  profiles?: {
    name: string;
    email: string;
  };
}

interface UserProgress {
  chapter: string;
  score: number;
  streak: number;
  badges: string[];
}

export default function LeaderboardPage() {
  const { user, profile } = useAuth();
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [userProgress, setUserProgress] = useState<UserProgress[]>([]);
  const [userRank, setUserRank] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboardData();
    if (user) {
      fetchUserProgress();
    }
  }, [user]);

  const fetchLeaderboardData = async () => {
    try {
      const { data, error } = await supabase
        .from('leaderboard')
        .select(`
          *,
          profiles:student_id (
            name,
            email
          )
        `)
        .order('points', { ascending: false })
        .limit(50);

      if (error) throw error;

      // Calculate ranks
      const rankedData = data?.map((entry, index) => ({
        ...entry,
        rank: index + 1
      })) || [];

      setLeaderboard(rankedData);

      // Find current user's rank
      if (user) {
        const userEntry = rankedData.find(entry => entry.student_id === user.id);
        setUserRank(userEntry?.rank || null);
      }
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserProgress = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('progress')
        .select('*')
        .eq('student_id', user.id);

      if (error) throw error;
      
      const formattedProgress = data?.map(item => ({
        chapter: item.chapter,
        score: item.score,
        streak: item.streak,
        badges: Array.isArray(item.badges) ? item.badges as string[] : []
      })) || [];
      
      setUserProgress(formattedProgress);
    } catch (error) {
      console.error('Error fetching user progress:', error);
    }
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="h-6 w-6 text-yellow-500" />;
      case 2:
        return <Medal className="h-6 w-6 text-gray-400" />;
      case 3:
        return <Award className="h-6 w-6 text-amber-600" />;
      default:
        return <span className="text-lg font-bold text-muted-foreground">#{rank}</span>;
    }
  };

  const getBadgeColor = (badge: string) => {
    const colors: Record<string, string> = {
      'perfect_score': 'bg-yellow-500',
      'streak_master': 'bg-red-500',
      'learning_champion': 'bg-purple-500',
      'quiz_master': 'bg-blue-500',
      'consistent_learner': 'bg-green-500',
    };
    return colors[badge] || 'bg-gray-500';
  };

  const getBadgeLabel = (badge: string) => {
    const labels: Record<string, string> = {
      'perfect_score': 'Perfect Score',
      'streak_master': 'Streak Master',
      'learning_champion': 'Learning Champion',
      'quiz_master': 'Quiz Master',
      'consistent_learner': 'Consistent Learner',
    };
    return labels[badge] || badge;
  };

  const totalBadges = userProgress.reduce((acc, progress) => acc + (progress.badges?.length || 0), 0);
  const totalPoints = leaderboard.find(entry => entry.student_id === user?.id)?.points || 0;
  const averageScore = userProgress.length > 0 
    ? Math.round(userProgress.reduce((acc, p) => acc + p.score, 0) / userProgress.length)
    : 0;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading leaderboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5 p-4">
      <div className="container mx-auto max-w-6xl">
        <BackButton />
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent mb-4">
            🏆 Leaderboard
          </h1>
          <p className="text-muted-foreground text-lg">
            Compete with learners across India and showcase your achievements
          </p>
        </div>

        <Tabs defaultValue="leaderboard" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="leaderboard">Global Ranking</TabsTrigger>
            <TabsTrigger value="achievements">My Achievements</TabsTrigger>
            <TabsTrigger value="stats">Statistics</TabsTrigger>
          </TabsList>

          <TabsContent value="leaderboard" className="space-y-6">
            {/* User's Current Position */}
            {user && userRank && (
              <Card className="border-primary/20 bg-gradient-to-r from-primary/5 to-secondary/5">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Users className="h-5 w-5" />
                    <span>Your Position</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                      {getRankIcon(userRank)}
                      <span className="text-2xl font-bold">Rank #{userRank}</span>
                    </div>
                    <div className="text-lg">
                      <span className="font-semibold">{totalPoints}</span> points
                    </div>
                    <Badge variant="secondary">
                      {profile?.name || 'You'}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Top 10 Leaderboard */}
            <Card>
              <CardHeader>
                <CardTitle>Top Performers</CardTitle>
                <CardDescription>The most dedicated learners this month</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {leaderboard.slice(0, 10).map((entry) => (
                    <div
                      key={entry.id}
                      className={`flex items-center space-x-4 p-4 rounded-lg border ${
                        entry.student_id === user?.id 
                          ? 'border-primary bg-primary/5' 
                          : 'border-border'
                      }`}
                    >
                      <div className="flex items-center justify-center w-12">
                        {getRankIcon(entry.rank)}
                      </div>
                      
                      <Avatar>
                        <AvatarFallback>
                          {entry.profiles?.name?.charAt(0) || 'U'}
                        </AvatarFallback>
                      </Avatar>
                      
                      <div className="flex-1">
                        <h3 className="font-semibold">
                          {entry.profiles?.name || 'Anonymous User'}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {entry.points} points
                        </p>
                      </div>
                      
                      {entry.rank <= 3 && (
                        <Badge 
                          variant="outline" 
                          className={
                            entry.rank === 1 ? 'border-yellow-500 text-yellow-600' :
                            entry.rank === 2 ? 'border-gray-400 text-gray-600' :
                            'border-amber-600 text-amber-600'
                          }
                        >
                          {entry.rank === 1 ? 'Champion' : 
                           entry.rank === 2 ? 'Runner-up' : 
                           'Third Place'}
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="achievements" className="space-y-6">
            {user ? (
              <>
                {/* Badge Collection */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Star className="h-5 w-5" />
                      <span>Badge Collection</span>
                    </CardTitle>
                    <CardDescription>
                      Unlock badges by completing challenges and maintaining streaks
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {totalBadges > 0 ? (
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {userProgress.map((progress) =>
                          progress.badges?.map((badge, index) => (
                            <div
                              key={`${progress.chapter}-${badge}-${index}`}
                              className="text-center p-4 rounded-lg bg-gradient-to-br from-primary/10 to-secondary/10 border"
                            >
                              <div className={`w-12 h-12 rounded-full ${getBadgeColor(badge)} mx-auto mb-2 flex items-center justify-center`}>
                                <Award className="h-6 w-6 text-white" />
                              </div>
                              <h4 className="font-semibold text-sm">{getBadgeLabel(badge)}</h4>
                              <p className="text-xs text-muted-foreground">{progress.chapter}</p>
                            </div>
                          ))
                        )}
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <Award className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                        <p className="text-muted-foreground">Complete quizzes to earn your first badge!</p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Progress Overview */}
                <Card>
                  <CardHeader>
                    <CardTitle>Chapter Progress</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {userProgress.length > 0 ? (
                      <div className="space-y-4">
                        {userProgress.map((progress) => (
                          <div key={progress.chapter} className="border rounded-lg p-4">
                            <div className="flex items-center justify-between mb-2">
                              <h4 className="font-semibold">{progress.chapter}</h4>
                              <Badge variant="outline">{progress.score}% Score</Badge>
                            </div>
                            <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                              <span>Streak: {progress.streak} days</span>
                              <span>Badges: {progress.badges?.length || 0}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <TrendingUp className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                        <p className="text-muted-foreground">Start learning to see your progress!</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </>
            ) : (
              <Card>
                <CardContent className="text-center py-12">
                  <p className="text-muted-foreground">Please sign in to view your achievements</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="stats" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-2xl">{totalPoints}</CardTitle>
                  <CardDescription>Total Points</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center text-sm text-muted-foreground">
                    <TrendingUp className="h-4 w-4 mr-1" />
                    Rank #{userRank || 'Unranked'}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-2xl">{totalBadges}</CardTitle>
                  <CardDescription>Badges Earned</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center text-sm text-muted-foreground">
                    <Award className="h-4 w-4 mr-1" />
                    Keep learning!
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-2xl">{averageScore}%</CardTitle>
                  <CardDescription>Average Score</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center text-sm text-muted-foreground">
                    <Star className="h-4 w-4 mr-1" />
                    Across all chapters
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Community Stats */}
            <Card>
              <CardHeader>
                <CardTitle>Community Impact</CardTitle>
                <CardDescription>See how VidyaMitra is transforming education</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">2.5M+</div>
                    <div className="text-sm text-muted-foreground">Active Learners</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-secondary">15</div>
                    <div className="text-sm text-muted-foreground">Indian Languages</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">89%</div>
                    <div className="text-sm text-muted-foreground">Success Rate</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-secondary">1.2M+</div>
                    <div className="text-sm text-muted-foreground">Quizzes Completed</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}