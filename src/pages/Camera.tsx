import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Camera, Upload, FileText, Zap, History, Trash2, Brain } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { translateText, summarizeHeuristic, generateFlashcards, generateQuiz, speakText } from '@/utils/learningPipeline';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

interface CameraCapture {
  id: string;
  imageUrl: string;
  extractedText: string;
  timestamp: Date;
  contentType: 'notes' | 'flashcards' | 'quiz';
}

export default function CameraPage() {
  const { user, profile } = useAuth();
  const [captures, setCaptures] = useState<CameraCapture[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedContentType, setSelectedContentType] = useState<'notes' | 'flashcards' | 'quiz'>('notes');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [explanation, setExplanation] = useState<string>('');
  const [quiz, setQuiz] = useState<ReturnType<typeof generateQuiz> | null>(null);
  const [flashcards, setFlashcards] = useState<ReturnType<typeof generateFlashcards> | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const speechController = useRef<{ stop: () => void } | null>(null);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsCameraActive(true);
      }
    } catch (error) {
      toast.error('Camera access denied. Please use file upload instead.');
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      setIsCameraActive(false);
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context.drawImage(videoRef.current, 0, 0);
        
        canvasRef.current.toBlob((blob) => {
          if (blob) {
            processImage(blob);
          }
        }, 'image/jpeg', 0.8);
      }
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      processImage(file);
    }
  };

  const processImage = async (imageFile: Blob) => {
    if (!user) {
      toast.error('Please sign in to use OCR features');
      return;
    }

    setIsProcessing(true);
    
    try {
      // Upload image to Supabase storage
      const fileName = `ocr-${Date.now()}.jpg`;
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('uploads')
        .upload(fileName, imageFile);

      if (uploadError) throw uploadError;

      // Create signed URL (bucket is private by default)
      const { data: signed, error: signErr } = await supabase.storage
        .from('uploads')
        .createSignedUrl(fileName, 3600);
      if (signErr || !signed?.signedUrl) throw signErr || new Error('Failed to create signed URL');
      const publicUrl = signed.signedUrl;

      // Save upload record
      const { data: uploadRecord, error: recordError } = await supabase
        .from('uploads')
        .insert({
          file_name: fileName,
          file_url: publicUrl,
          file_type: 'image/jpeg',
          uploaded_by: user.id
        })
        .select()
        .single();

      if (recordError) throw recordError;

      // Process with OCR edge function
      const { data: ocrResult, error: ocrError } = await supabase.functions.invoke('ocr-processor', {
        body: {
          uploadId: uploadRecord.id,
          fileUrl: publicUrl,
          userId: user.id,
          contentType: selectedContentType
        }
      });

      if (ocrError) throw ocrError;

      // Create local capture record
      const newCapture: CameraCapture = {
        id: uploadRecord.id,
        imageUrl: publicUrl,
        extractedText: ocrResult.extractedText,
        timestamp: new Date(),
        contentType: selectedContentType
      };

      // Generate AI-powered explanation and content
      const targetLang = profile?.preferred_language || 'English';
      
      // Generate AI summary
      const summaryResponse = await supabase.functions.invoke('ai-content-generator', {
        body: {
          text: ocrResult.extractedText,
          contentType: 'summary',
          language: targetLang,
          userId: user.id
        }
      });

      const translated = summaryResponse.error ? 
        await translateText(summarizeHeuristic(ocrResult.extractedText, 4), targetLang) : 
        summaryResponse.data.content;

      setExplanation(translated);

      // Generate AI flashcards
      const flashcardsResponse = await supabase.functions.invoke('ai-content-generator', {
        body: {
          text: ocrResult.extractedText,
          contentType: 'flashcards',
          language: targetLang,
          userId: user.id
        }
      });

      const genCards = flashcardsResponse.error ? 
        generateFlashcards(ocrResult.extractedText, 6) : 
        JSON.parse(flashcardsResponse.data.content);

      // Generate AI quiz
      const quizResponse = await supabase.functions.invoke('ai-content-generator', {
        body: {
          text: ocrResult.extractedText,
          contentType: 'quiz',
          language: targetLang,
          userId: user.id
        }
      });

      const genQuiz = quizResponse.error ? 
        generateQuiz(ocrResult.extractedText, 4) : 
        JSON.parse(quizResponse.data.content);

      setQuiz(genQuiz);
      setFlashcards(genCards);

      // Auto play AI-generated audio explanation
      try {
        const fullExplanation = `Here's what I found in the image: ${translated}`;
        
        // Try AI text-to-speech first
        const ttsResponse = await supabase.functions.invoke('text-to-speech', {
          body: {
            text: fullExplanation,
            voice: 'Aria',
            language: targetLang
          }
        });

        if (!ttsResponse.error && ttsResponse.data.audioContent) {
          const audio = new Audio(`data:audio/mpeg;base64,${ttsResponse.data.audioContent}`);
          audio.play().then(() => {
            setSpeaking(true);
            audio.onended = () => setSpeaking(false);
          }).catch(console.error);
          console.log('Playing AI-generated audio explanation');
        } else {
          // Fallback to browser TTS
          const langCodeMap: Record<string, string> = { en: 'en', hi: 'hi-IN', te: 'te-IN', ta: 'ta-IN', bn: 'bn-IN', mr: 'mr-IN', kn: 'kn-IN', gu: 'gu-IN', pa: 'pa-IN', ml: 'ml-IN', or: 'or-IN', ur: 'ur-IN' };
          const langCode = langCodeMap[(targetLang && (targetLang as any).toLowerCase ? (targetLang as any).toLowerCase() : 'en')] || 'en';
          speechController.current = speakText(fullExplanation, langCode);
          setSpeaking(true);
          setTimeout(() => { speechController.current?.stop(); setSpeaking(false); }, 60000);
        }
      } catch (error) {
        console.error('Audio generation error:', error);
      }

      setCaptures(prev => [newCapture, ...prev]);
      
      // Store in localStorage for offline access (with generated content)
      const storedCaptures = JSON.parse(localStorage.getItem('vidyamitra-captures') || '[]');
      localStorage.setItem('vidyamitra-captures', JSON.stringify([newCapture, ...storedCaptures]));

      const lessons = JSON.parse(localStorage.getItem('vidyamitra-lessons') || '{}');
      lessons[newCapture.id] = { explanation: translated, quiz: genQuiz, flashcards: genCards, lang: targetLang };
      localStorage.setItem('vidyamitra-lessons', JSON.stringify(lessons));

      toast.success('Image processed! Explanation generated and playing. Quiz ready.');

      
    } catch (error) {
      console.error('OCR processing error:', error);
      toast.error('Failed to process image. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const deleteCapture = (captureId: string) => {
    setCaptures(prev => prev.filter(c => c.id !== captureId));
    const storedCaptures = JSON.parse(localStorage.getItem('vidyamitra-captures') || '[]');
    const updated = storedCaptures.filter((c: CameraCapture) => c.id !== captureId);
    localStorage.setItem('vidyamitra-captures', JSON.stringify(updated));
    toast.success('Capture deleted');
  };

  // Load captures from localStorage on component mount
  useState(() => {
    const stored = localStorage.getItem('vidyamitra-captures');
    if (stored) {
      setCaptures(JSON.parse(stored));
    }
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5 p-4">
      <div className="container mx-auto max-w-4xl">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent mb-4">
            📷 Smart Camera OCR
          </h1>
          <p className="text-muted-foreground text-lg">
            Take photos of textbooks, notes, or worksheets to instantly generate study materials
          </p>
        </div>

        <Tabs defaultValue="capture" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="capture" className="flex items-center space-x-2">
              <Camera className="h-4 w-4" />
              <span>Capture</span>
            </TabsTrigger>
            <TabsTrigger value="history" className="flex items-center space-x-2">
              <History className="h-4 w-4" />
              <span>History ({captures.length})</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="capture" className="space-y-6">
            {/* Content Type Selection */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Zap className="h-5 w-5" />
                  <span>Choose Content Type</span>
                </CardTitle>
                <CardDescription>
                  Select what type of study material you want to generate from your image
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    { type: 'notes', label: 'Study Notes', icon: FileText, desc: 'Structured notes and summaries' },
                    { type: 'flashcards', label: 'Flashcards', icon: Zap, desc: 'Question-answer cards' },
                    { type: 'quiz', label: 'Quiz', icon: Brain, desc: 'Multiple choice questions' }
                  ].map(({ type, label, icon: Icon, desc }) => (
                    <button
                      key={type}
                      onClick={() => setSelectedContentType(type as any)}
                      className={`p-4 rounded-lg border-2 transition-all ${
                        selectedContentType === type
                          ? 'border-primary bg-primary/10 shadow-medium'
                          : 'border-border hover:border-primary/50'
                      }`}
                    >
                      <Icon className="h-6 w-6 mx-auto mb-2 text-primary" />
                      <h3 className="font-semibold mb-1">{label}</h3>
                      <p className="text-sm text-muted-foreground">{desc}</p>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Camera Section */}
            <Card>
              <CardHeader>
                <CardTitle>Camera Capture</CardTitle>
                <CardDescription>Use your device camera to capture images</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="aspect-video bg-muted rounded-lg overflow-hidden relative">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    className="w-full h-full object-cover"
                    style={{ display: isCameraActive ? 'block' : 'none' }}
                  />
                  <canvas ref={canvasRef} className="hidden" />
                  
                  {!isCameraActive && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-center">
                        <Camera className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                        <p className="text-muted-foreground">Camera preview will appear here</p>
                      </div>
                    </div>
                  )}
                </div>
                
                <div className="flex space-x-4">
                  {!isCameraActive ? (
                    <Button onClick={startCamera} className="flex-1">
                      <Camera className="mr-2 h-4 w-4" />
                      Start Camera
                    </Button>
                  ) : (
                    <>
                      <Button onClick={capturePhoto} disabled={isProcessing} className="flex-1">
                        {isProcessing ? 'Processing...' : 'Capture Photo'}
                      </Button>
                      <Button variant="outline" onClick={stopCamera}>
                        Stop Camera
                      </Button>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* File Upload Section */}
            <Card>
              <CardHeader>
                <CardTitle>File Upload</CardTitle>
                <CardDescription>Upload images from your device</CardDescription>
              </CardHeader>
              <CardContent>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <Button 
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isProcessing}
                  variant="outline"
                  className="w-full"
                >
                  <Upload className="mr-2 h-4 w-4" />
                  {isProcessing ? 'Processing...' : 'Upload Image'}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="history" className="space-y-6">
            {/* Latest Generated Content Preview */}
            <Card>
              <CardHeader>
                <CardTitle>Latest Explanation & Practice</CardTitle>
                <CardDescription>Auto-generated in your preferred language</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {explanation ? (
                  <>
                    <div className="flex items-start justify-between gap-4">
                      <p className="flex-1 text-sm leading-relaxed">{explanation}</p>
                      <div className="flex-shrink-0">
                        <Button size="sm" variant="secondary" onClick={() => {
                          if (speaking) { speechController.current?.stop(); setSpeaking(false); }
                          else {
                            const lessons = JSON.parse(localStorage.getItem('vidyamitra-lessons') || '{}');
                            const text = explanation || lessons[captures[0]?.id]?.explanation || '';
                            speechController.current = speakText(text);
                            setSpeaking(true);
                            setTimeout(() => { speechController.current?.stop(); setSpeaking(false); }, 60000);
                          }
                        }}>
                          {speaking ? 'Stop Audio' : 'Play Audio'}
                        </Button>
                      </div>
                    </div>

                    {/* Flashcards */}
                    {flashcards && flashcards.length > 0 && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {flashcards.map((c, i) => (
                          <div key={i} className="p-3 rounded-lg border bg-card">
                            <div className="text-sm font-semibold">{c.front}</div>
                            <div className="text-xs text-muted-foreground mt-1">{c.back}</div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Quiz */}
                    {quiz && quiz.questions.length > 0 && (
                      <div className="space-y-3">
                        <div className="text-sm font-semibold">Quick Quiz</div>
                        {quiz.questions.slice(0,3).map((q, idx) => (
                          <div key={idx} className="p-3 rounded-lg border">
                            <div className="text-sm mb-2">{idx+1}. {q.question}</div>
                            <div className="grid grid-cols-2 gap-2 text-xs">
                              {q.options.map((o, oi) => (
                                <div key={oi} className="px-2 py-1 rounded border text-muted-foreground">{o}</div>
                              ))}
                            </div>
                          </div>
                        ))}
                        <div className="pt-2">
                          <Button size="sm" onClick={() => window.location.href = '/quizzes'}>Practice More</Button>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-muted-foreground text-sm">Process an image to see your explanation, flashcards and quiz here.</div>
                )}
              </CardContent>
            </Card>

            {captures.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <History className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-muted-foreground">No captures yet. Start by taking a photo!</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4">
                {captures.map((capture) => (
                  <Card key={capture.id}>
                    <CardContent className="p-4">
                      <div className="flex items-start space-x-4">
                        <img 
                          src={capture.imageUrl} 
                          alt="Captured content"
                          className="w-24 h-24 object-cover rounded-lg"
                        />
                        <div className="flex-1 space-y-2">
                          <div className="flex items-center justify-between">
                            <Badge variant="secondary">
                              {capture.contentType}
                            </Badge>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => deleteCapture(capture.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {capture.timestamp.toLocaleString()}
                          </p>
                          <p className="text-sm line-clamp-3">
                            {capture.extractedText}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}