import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Brain, Play, CheckCircle, XCircle, Trophy, Clock, Target } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import BackButton from '@/components/BackButton';

interface Quiz {
  id: string;
  title: string;
  questions: QuizQuestion[];
  subject: string;
  difficulty: 'easy' | 'medium' | 'hard';
  timeLimit?: number;
}

interface QuizQuestion {
  question: string;
  options: string[];
  correct: number;
}

interface QuizResult {
  score: number;
  total: number;
  percentage: number;
  answers: number[];
}

const SAMPLE_QUIZZES: Quiz[] = [
  {
    id: '1',
    title: 'Mathematics - Basic Algebra',
    subject: 'Mathematics',
    difficulty: 'medium',
    timeLimit: 300,
    questions: [
      {
        question: 'What is the value of x in the equation 2x + 5 = 15?',
        options: ['3', '5', '7', '10'],
        correct: 1
      },
      {
        question: 'Simplify: 3(x + 2) - 2x',
        options: ['x + 6', '5x + 6', 'x + 2', '3x + 4'],
        correct: 0
      },
      {
        question: 'If y = 2x + 3, what is y when x = 4?',
        options: ['9', '11', '13', '15'],
        correct: 1
      }
    ]
  },
  {
    id: '2',
    title: 'Science - Photosynthesis',
    subject: 'Science',
    difficulty: 'easy',
    timeLimit: 240,
    questions: [
      {
        question: 'What gas do plants absorb during photosynthesis?',
        options: ['Oxygen', 'Carbon Dioxide', 'Nitrogen', 'Hydrogen'],
        correct: 1
      },
      {
        question: 'Where does photosynthesis mainly occur in plants?',
        options: ['Roots', 'Stem', 'Leaves', 'Flowers'],
        correct: 2
      }
    ]
  },
  {
    id: '3',
    title: 'English - Grammar Basics',
    subject: 'English',
    difficulty: 'easy',
    timeLimit: 180,
    questions: [
      {
        question: 'Which of the following is a noun?',
        options: ['Run', 'Beautiful', 'Book', 'Quickly'],
        correct: 2
      },
      {
        question: 'Identify the verb in: "The cat sleeps peacefully"',
        options: ['cat', 'sleeps', 'peacefully', 'the'],
        correct: 1
      }
    ]
  }
];

export default function QuizzesPage() {
  const { user } = useAuth();
  const [quizzes] = useState<Quiz[]>(SAMPLE_QUIZZES);
  const [currentQuiz, setCurrentQuiz] = useState<Quiz | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<number[]>([]);
  const [selectedAnswer, setSelectedAnswer] = useState<string>('');
  const [quizResult, setQuizResult] = useState<QuizResult | null>(null);
  const [timeRemaining, setTimeRemaining] = useState<number>(0);
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (isActive && timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining(time => {
          if (time <= 1) {
            finishQuiz();
            return 0;
          }
          return time - 1;
        });
      }, 1000);
    } else if (timeRemaining === 0) {
      setIsActive(false);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, timeRemaining]);

  const startQuiz = (quiz: Quiz) => {
    setCurrentQuiz(quiz);
    setCurrentQuestionIndex(0);
    setSelectedAnswers([]);
    setSelectedAnswer('');
    setQuizResult(null);
    setTimeRemaining(quiz.timeLimit || 0);
    setIsActive(true);
  };

  const nextQuestion = () => {
    if (!currentQuiz) return;

    // Save current answer
    const answers = [...selectedAnswers];
    answers[currentQuestionIndex] = parseInt(selectedAnswer);
    setSelectedAnswers(answers);

    if (currentQuestionIndex < currentQuiz.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedAnswer('');
    } else {
      finishQuiz(answers);
    }
  };

  const finishQuiz = (finalAnswers?: number[]) => {
    if (!currentQuiz) return;

    setIsActive(false);
    const answers = finalAnswers || selectedAnswers;
    
    // Calculate score
    let correctCount = 0;
    currentQuiz.questions.forEach((question, index) => {
      if (answers[index] === question.correct) {
        correctCount++;
      }
    });

    const result: QuizResult = {
      score: correctCount,
      total: currentQuiz.questions.length,
      percentage: Math.round((correctCount / currentQuiz.questions.length) * 100),
      answers
    };

    setQuizResult(result);

    // Save result to backend if user is authenticated
    if (user) {
      saveQuizResult(currentQuiz, result);
    }

    // Save to localStorage for offline access
    const quizHistory = JSON.parse(localStorage.getItem('vidyamitra-quiz-history') || '[]');
    quizHistory.unshift({
      quiz: currentQuiz.title,
      subject: currentQuiz.subject,
      score: result.score,
      total: result.total,
      percentage: result.percentage,
      timestamp: new Date().toISOString()
    });
    localStorage.setItem('vidyamitra-quiz-history', JSON.stringify(quizHistory.slice(0, 50)));
  };

  const saveQuizResult = async (quiz: Quiz, result: QuizResult) => {
    if (!user) return;

    try {
      // Update gamification system
      await supabase.functions.invoke('gamification', {
        body: {
          userId: user.id,
          action: 'quiz_completed',
          data: {
            score: result.percentage,
            chapter: quiz.subject
          }
        }
      });

      toast.success(`Quiz completed! You scored ${result.percentage}%`);
    } catch (error) {
      console.error('Error saving quiz result:', error);
    }
  };

  const resetQuiz = () => {
    setCurrentQuiz(null);
    setCurrentQuestionIndex(0);
    setSelectedAnswers([]);
    setSelectedAnswer('');
    setQuizResult(null);
    setTimeRemaining(0);
    setIsActive(false);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-500';
      case 'medium': return 'bg-yellow-500';
      case 'hard': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  if (currentQuiz && !quizResult) {
    const currentQuestion = currentQuiz.questions[currentQuestionIndex];
    const progress = ((currentQuestionIndex + 1) / currentQuiz.questions.length) * 100;

    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5 p-4">
        <div className="container mx-auto max-w-2xl">
          {/* Quiz Header */}
          <Card className="mb-6">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg">{currentQuiz.title}</CardTitle>
                  <CardDescription>
                    Question {currentQuestionIndex + 1} of {currentQuiz.questions.length}
                  </CardDescription>
                </div>
                {timeRemaining > 0 && (
                  <div className="flex items-center space-x-2 text-sm">
                    <Clock className="h-4 w-4" />
                    <span className={timeRemaining < 60 ? 'text-red-500' : ''}>
                      {formatTime(timeRemaining)}
                    </span>
                  </div>
                )}
              </div>
              <Progress value={progress} className="w-full" />
            </CardHeader>
          </Card>

          {/* Question */}
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">{currentQuestion.question}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <RadioGroup value={selectedAnswer} onValueChange={setSelectedAnswer}>
                {currentQuestion.options.map((option, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <RadioGroupItem value={index.toString()} id={`option-${index}`} />
                    <Label htmlFor={`option-${index}`} className="cursor-pointer flex-1 p-3 rounded-lg border hover:bg-muted/50">
                      {option}
                    </Label>
                  </div>
                ))}
              </RadioGroup>

              <div className="flex space-x-4 pt-4">
                <Button 
                  onClick={nextQuestion}
                  disabled={!selectedAnswer}
                  className="flex-1"
                >
                  {currentQuestionIndex < currentQuiz.questions.length - 1 ? 'Next Question' : 'Finish Quiz'}
                </Button>
                <Button variant="outline" onClick={resetQuiz}>
                  Exit Quiz
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (quizResult && currentQuiz) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5 p-4">
        <div className="container mx-auto max-w-2xl">
          <Card>
            <CardHeader className="text-center">
              <div className="mb-4">
                {quizResult.percentage >= 80 ? (
                  <Trophy className="h-16 w-16 mx-auto text-yellow-500" />
                ) : quizResult.percentage >= 60 ? (
                  <Target className="h-16 w-16 mx-auto text-blue-500" />
                ) : (
                  <Brain className="h-16 w-16 mx-auto text-gray-500" />
                )}
              </div>
              <CardTitle className="text-2xl">Quiz Complete!</CardTitle>
              <CardDescription>
                You scored {quizResult.score} out of {quizResult.total} questions correctly
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Score Display */}
              <div className="text-center">
                <div className="text-4xl font-bold text-primary mb-2">
                  {quizResult.percentage}%
                </div>
                <Badge 
                  variant={quizResult.percentage >= 80 ? 'default' : 'secondary'}
                  className="text-sm"
                >
                  {quizResult.percentage >= 80 ? 'Excellent!' : 
                   quizResult.percentage >= 60 ? 'Good Job!' : 'Keep Practicing!'}
                </Badge>
              </div>

              {/* Question Review */}
              <div className="space-y-4">
                <h3 className="font-semibold">Review Answers:</h3>
                {currentQuiz.questions.map((question, index) => {
                  const userAnswer = quizResult.answers[index];
                  const isCorrect = userAnswer === question.correct;
                  
                  return (
                    <div key={index} className="border rounded-lg p-4">
                      <div className="flex items-start space-x-2 mb-2">
                        {isCorrect ? (
                          <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                        ) : (
                          <XCircle className="h-5 w-5 text-red-500 mt-0.5" />
                        )}
                        <div className="flex-1">
                          <p className="font-medium">{question.question}</p>
                          <div className="mt-2 space-y-1 text-sm">
                            <p className={`${isCorrect ? 'text-green-600' : 'text-red-600'}`}>
                              Your answer: {question.options[userAnswer] || 'Not answered'}
                            </p>
                            {!isCorrect && (
                              <p className="text-green-600">
                                Correct answer: {question.options[question.correct]}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex space-x-4">
                <Button onClick={resetQuiz} className="flex-1">
                  Take Another Quiz
                </Button>
                <Button variant="outline" onClick={() => window.location.href = '/dashboard'}>
                  Back to Dashboard
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5 p-4">
      <div className="container mx-auto max-w-4xl">
        <BackButton />
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent mb-4">
            🧠 Interactive Quizzes
          </h1>
          <p className="text-muted-foreground text-lg">
            Test your knowledge with curriculum-aligned quizzes and track your progress
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {quizzes.map((quiz) => (
            <Card key={quiz.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center justify-between mb-2">
                  <Badge variant="outline">{quiz.subject}</Badge>
                  <div className={`px-2 py-1 rounded-full text-xs text-white ${getDifficultyColor(quiz.difficulty)}`}>
                    {quiz.difficulty}
                  </div>
                </div>
                <CardTitle className="text-lg">{quiz.title}</CardTitle>
                <CardDescription>
                  {quiz.questions.length} questions • {quiz.timeLimit ? `${Math.floor(quiz.timeLimit / 60)} min` : 'Untimed'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button 
                  onClick={() => startQuiz(quiz)}
                  className="w-full"
                  disabled={!user}
                >
                  <Play className="mr-2 h-4 w-4" />
                  Start Quiz
                </Button>
                {!user && (
                  <p className="text-xs text-muted-foreground mt-2 text-center">
                    Sign in to take quizzes and track progress
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Coming Soon Section */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>More Quizzes Coming Soon!</CardTitle>
            <CardDescription>
              We're continuously adding new quizzes across all subjects and grade levels
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div className="p-4 border rounded-lg bg-muted/20">
                <div className="text-2xl mb-2">📊</div>
                <div className="text-sm font-medium">Statistics</div>
              </div>
              <div className="p-4 border rounded-lg bg-muted/20">
                <div className="text-2xl mb-2">🌍</div>
                <div className="text-sm font-medium">Geography</div>
              </div>
              <div className="p-4 border rounded-lg bg-muted/20">
                <div className="text-2xl mb-2">📚</div>
                <div className="text-sm font-medium">Literature</div>
              </div>
              <div className="p-4 border rounded-lg bg-muted/20">
                <div className="text-2xl mb-2">🧪</div>
                <div className="text-sm font-medium">Chemistry</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}