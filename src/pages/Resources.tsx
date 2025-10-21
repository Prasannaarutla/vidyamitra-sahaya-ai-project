import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { BookOpen, FileText, Video, Download, Search, Filter, Globe, Mic, Volume2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';

interface Resource {
  id: string;
  title: string;
  type: 'notes' | 'video' | 'audio' | 'document';
  subject: string;
  grade: number;
  language: string;
  description: string;
  content?: string;
  downloadUrl?: string;
  isOffline?: boolean;
}

const SAMPLE_RESOURCES: Resource[] = [
  {
    id: '1',
    title: 'Basic Algebra Concepts',
    type: 'notes',
    subject: 'Mathematics',
    grade: 8,
    language: 'English',
    description: 'Fundamental algebraic concepts including variables, equations, and expressions',
    content: '# Basic Algebra\n\n## Variables\nA variable is a symbol that represents a number...',
    isOffline: true
  },
  {
    id: '2',
    title: 'प्रकाश संश्लेषण (Photosynthesis)',
    type: 'audio',
    subject: 'Science',
    grade: 7,
    language: 'Hindi',
    description: 'पौधों में प्रकाश संश्लेषण की प्रक्रिया की संपूर्ण जानकारी',
    downloadUrl: '/audio/photosynthesis-hindi.mp3',
    isOffline: true
  },
  {
    id: '3',
    title: 'Indian Freedom Movement',
    type: 'document',
    subject: 'History',
    grade: 10,
    language: 'English',
    description: 'Comprehensive notes on India\'s struggle for independence',
    downloadUrl: '/docs/freedom-movement.pdf',
    isOffline: false
  },
  {
    id: '4',
    title: 'তরঙ্গ এবং শব্দ (Waves and Sound)',
    type: 'video',
    subject: 'Physics',
    grade: 9,
    language: 'Bengali',
    description: 'তরঙ্গের ধর্ম এবং শব্দের বিস্তার সম্পর্কে বিস্তারিত আলোচনা',
    downloadUrl: '/videos/waves-sound-bengali.mp4',
    isOffline: true
  }
];

export default function ResourcesPage() {
  const { user } = useAuth();
  const [resources, setResources] = useState<Resource[]>(SAMPLE_RESOURCES);
  const [userContent, setUserContent] = useState<Resource[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('all');
  const [selectedGrade, setSelectedGrade] = useState('all');
  const [selectedLanguage, setSelectedLanguage] = useState('all');
  const [selectedType, setSelectedType] = useState('all');

  useEffect(() => {
    if (user) {
      fetchUserContent();
    }
    loadOfflineResources();
  }, [user]);

  const fetchUserContent = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('content')
        .select('*')
        .eq('owner_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const formattedContent: Resource[] = data?.map(item => ({
        id: item.id,
        title: item.title,
        type: item.type as any,
        subject: 'Generated Content',
        grade: 0,
        language: 'Multiple',
        description: `Auto-generated ${item.type} from your uploads`,
        content: item.text_content,
        isOffline: true
      })) || [];

      setUserContent(formattedContent);
    } catch (error) {
      console.error('Error fetching user content:', error);
    }
  };

  const loadOfflineResources = () => {
    // Load offline resources from localStorage
    const offlineContent = localStorage.getItem('vidyamitra-offline-resources');
    if (offlineContent) {
      const parsed = JSON.parse(offlineContent);
      setResources(prev => [...prev, ...parsed]);
    }
  };

  const downloadResource = async (resource: Resource) => {
    try {
      // Simulate download for demo
      console.log('Downloading:', resource.title);
      
      // In real implementation, this would download the actual file
      const offlineResources = JSON.parse(localStorage.getItem('vidyamitra-offline-resources') || '[]');
      const updatedResource = { ...resource, isOffline: true };
      
      const exists = offlineResources.find((r: Resource) => r.id === resource.id);
      if (!exists) {
        offlineResources.push(updatedResource);
        localStorage.setItem('vidyamitra-offline-resources', JSON.stringify(offlineResources));
      }

      setResources(prev => prev.map(r => r.id === resource.id ? updatedResource : r));
      
      // Show success message with download simulation
      const toast = await import('sonner');
      toast.toast.success(`Downloaded: ${resource.title}`);
    } catch (error) {
      console.error('Download error:', error);
    }
  };

  const playAudio = async (resource: Resource) => {
    try {
      const toast = await import('sonner');
      toast.toast.info(`Loading audio for: ${resource.title}`);

      // Determine language for text-to-speech
      const language = resource.language === 'Hindi' ? 'hi' : resource.language === 'Bengali' ? 'bn' : 'en';
      
      // Use resource content or title/description for TTS
      const textToSpeak = resource.content || `${resource.title}. ${resource.description}`;

      const { data, error } = await supabase.functions.invoke('text-to-speech', {
        body: {
          text: textToSpeak,
          language: language,
          voice: language === 'hi' ? 'Aria' : 'Aria' // ElevenLabs supports multilingual voices
        }
      });

      if (error) {
        console.error('TTS Error:', error);
        toast.toast.error('Failed to generate audio');
        return;
      }

      if (data?.audioContent) {
        // Convert base64 to audio and play
        const audioData = atob(data.audioContent);
        const arrayBuffer = new ArrayBuffer(audioData.length);
        const view = new Uint8Array(arrayBuffer);
        for (let i = 0; i < audioData.length; i++) {
          view[i] = audioData.charCodeAt(i);
        }

        const audioBlob = new Blob([arrayBuffer], { type: 'audio/mpeg' });
        const audioUrl = URL.createObjectURL(audioBlob);
        const audio = new Audio(audioUrl);
        
        audio.onended = () => {
          URL.revokeObjectURL(audioUrl);
          toast.toast.success('Audio playback completed');
        };
        
        audio.onerror = () => {
          toast.toast.error('Failed to play audio');
        };

        await audio.play();
        toast.toast.success(`Playing: ${resource.title}`);
      }
    } catch (error) {
      console.error('Audio playback error:', error);
      const toast = await import('sonner');
      toast.toast.error('Failed to play audio');
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'notes': return <FileText className="h-5 w-5" />;
      case 'video': return <Video className="h-5 w-5" />;
      case 'audio': return <Volume2 className="h-5 w-5" />;
      case 'document': return <BookOpen className="h-5 w-5" />;
      default: return <FileText className="h-5 w-5" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'notes': return 'bg-blue-500';
      case 'video': return 'bg-red-500';
      case 'audio': return 'bg-green-500';
      case 'document': return 'bg-purple-500';
      default: return 'bg-gray-500';
    }
  };

  const filteredResources = resources.filter(resource => {
    const matchesSearch = resource.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         resource.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSubject = selectedSubject === 'all' || resource.subject === selectedSubject;
    const matchesGrade = selectedGrade === 'all' || resource.grade.toString() === selectedGrade;
    const matchesLanguage = selectedLanguage === 'all' || resource.language === selectedLanguage;
    const matchesType = selectedType === 'all' || resource.type === selectedType;

    return matchesSearch && matchesSubject && matchesGrade && matchesLanguage && matchesType;
  });

  const subjects = [...new Set(resources.map(r => r.subject))];
  const grades = [...new Set(resources.map(r => r.grade))].sort();
  const languages = [...new Set(resources.map(r => r.language))];

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5 p-4">
      <div className="container mx-auto max-w-6xl">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent mb-4">
            📚 Learning Resources
          </h1>
          <p className="text-muted-foreground text-lg">
            Access curriculum-aligned content in multiple Indian languages, available offline
          </p>
        </div>

        <Tabs defaultValue="browse" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="browse">Browse Resources</TabsTrigger>
            <TabsTrigger value="my-content">My Generated Content</TabsTrigger>
            <TabsTrigger value="offline">Offline Downloads</TabsTrigger>
          </TabsList>

          <TabsContent value="browse" className="space-y-6">
            {/* Search and Filters */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Search className="h-5 w-5" />
                  <span>Search & Filter</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                  <div className="lg:col-span-2">
                    <Input
                      placeholder="Search resources..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full"
                    />
                  </div>
                  
                  <Select value={selectedSubject} onValueChange={setSelectedSubject}>
                    <SelectTrigger>
                      <SelectValue placeholder="Subject" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Subjects</SelectItem>
                      {subjects.map(subject => (
                        <SelectItem key={subject} value={subject}>{subject}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select value={selectedGrade} onValueChange={setSelectedGrade}>
                    <SelectTrigger>
                      <SelectValue placeholder="Grade" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Grades</SelectItem>
                      {grades.map(grade => (
                        <SelectItem key={grade} value={grade.toString()}>Grade {grade}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
                    <SelectTrigger>
                      <SelectValue placeholder="Language" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Languages</SelectItem>
                      {languages.map(language => (
                        <SelectItem key={language} value={language}>{language}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex space-x-2 mt-4">
                  {['all', 'notes', 'video', 'audio', 'document'].map(type => (
                    <Button
                      key={type}
                      variant={selectedType === type ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setSelectedType(type)}
                    >
                      {type === 'all' ? 'All Types' : type.charAt(0).toUpperCase() + type.slice(1)}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Resources Grid */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredResources.map(resource => (
                <Card key={resource.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between mb-2">
                      <div className={`p-2 rounded-lg ${getTypeColor(resource.type)} text-white`}>
                        {getTypeIcon(resource.type)}
                      </div>
                      <div className="flex space-x-1">
                        <Badge variant="outline" className="text-xs">
                          {resource.language}
                        </Badge>
                        {resource.isOffline && (
                          <Badge variant="secondary" className="text-xs">
                            Offline
                          </Badge>
                        )}
                      </div>
                    </div>
                    <CardTitle className="text-lg line-clamp-2">{resource.title}</CardTitle>
                    <CardDescription className="text-sm">
                      {resource.subject} • Grade {resource.grade}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <p className="text-sm text-muted-foreground mb-4 line-clamp-3">
                      {resource.description}
                    </p>
                    
                     <div className="flex space-x-2">
                       <Button 
                         size="sm" 
                         className="flex-1"
                         onClick={() => playAudio(resource)}
                       >
                         <Volume2 className="mr-2 h-4 w-4" />
                         Play
                       </Button>
                       
                       {resource.type !== 'audio' && (
                         <Button 
                           size="sm" 
                           variant="outline" 
                           className="flex-1"
                           onClick={() => {
                             if (resource.content) {
                               console.log('Opening content:', resource.content);
                             }
                           }}
                         >
                           <BookOpen className="mr-2 h-4 w-4" />
                           View
                         </Button>
                       )}
                      
                      {!resource.isOffline && (
                        <Button 
                          size="sm" 
                          variant="secondary"
                          onClick={() => downloadResource(resource)}
                        >
                          <Download className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {filteredResources.length === 0 && (
              <Card>
                <CardContent className="text-center py-12">
                  <BookOpen className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-muted-foreground">No resources found matching your criteria</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="my-content" className="space-y-6">
            {user ? (
              userContent.length > 0 ? (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {userContent.map(resource => (
                    <Card key={resource.id}>
                      <CardHeader>
                        <div className="flex items-center justify-between mb-2">
                          <div className={`p-2 rounded-lg ${getTypeColor(resource.type)} text-white`}>
                            {getTypeIcon(resource.type)}
                          </div>
                          <Badge variant="default">Generated</Badge>
                        </div>
                        <CardTitle className="text-lg">{resource.title}</CardTitle>
                        <CardDescription>{resource.description}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <Button className="w-full">
                          <BookOpen className="mr-2 h-4 w-4" />
                          View Content
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="text-center py-12">
                    <FileText className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-muted-foreground mb-4">No generated content yet</p>
                    <Button onClick={() => window.location.href = '/camera'}>
                      Take Photo to Generate Content
                    </Button>
                  </CardContent>
                </Card>
              )
            ) : (
              <Card>
                <CardContent className="text-center py-12">
                  <p className="text-muted-foreground">Please sign in to view your generated content</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="offline" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Download className="h-5 w-5" />
                  <span>Offline Resources</span>
                </CardTitle>
                <CardDescription>
                  Resources available without internet connection
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-primary">
                      {resources.filter(r => r.isOffline).length}
                    </div>
                    <div className="text-sm text-muted-foreground">Resources Offline</div>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-secondary">
                      {languages.length}
                    </div>
                    <div className="text-sm text-muted-foreground">Languages Supported</div>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-primary">
                      {Math.round(resources.filter(r => r.isOffline).length * 2.5)}MB
                    </div>
                    <div className="text-sm text-muted-foreground">Storage Used</div>
                  </div>
                </div>

                <div className="space-y-4">
                  {resources.filter(r => r.isOffline).map(resource => (
                    <div key={resource.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className={`p-2 rounded ${getTypeColor(resource.type)} text-white`}>
                          {getTypeIcon(resource.type)}
                        </div>
                        <div>
                          <h4 className="font-medium">{resource.title}</h4>
                          <p className="text-sm text-muted-foreground">
                            {resource.subject} • {resource.language}
                          </p>
                        </div>
                      </div>
                      <Badge variant="secondary">Available Offline</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}