import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Camera, Upload, FileText, Zap, History, Trash2, Brain } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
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
  const { user } = useAuth();
  const [captures, setCaptures] = useState<CameraCapture[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedContentType, setSelectedContentType] = useState<'notes' | 'flashcards' | 'quiz'>('notes');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);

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

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('uploads')
        .getPublicUrl(fileName);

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

      setCaptures(prev => [newCapture, ...prev]);
      
      // Store in localStorage for offline access
      const storedCaptures = JSON.parse(localStorage.getItem('vidyamitra-captures') || '[]');
      localStorage.setItem('vidyamitra-captures', JSON.stringify([newCapture, ...storedCaptures]));

      toast.success('Image processed successfully! Check your dashboard for generated content.');
      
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

          <TabsContent value="history" className="space-y-4">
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