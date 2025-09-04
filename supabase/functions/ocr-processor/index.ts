import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.57.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    
    const { uploadId, fileUrl, userId, contentType = 'notes' } = await req.json();
    
    console.log('Processing OCR for file:', fileUrl);
    
    // For now, simulate OCR processing
    // In production, integrate with Tesseract.js or Google Vision API
    let extractedText = '';
    
    if (fileUrl.includes('.pdf')) {
      extractedText = 'Sample extracted text from PDF: This is a lesson about mathematics and algebra concepts.';
    } else {
      extractedText = 'Sample extracted text from image: Scientific concepts and formulas have been detected.';
    }
    
    // Generate content based on extracted text
    let generatedContent = '';
    let title = '';
    
    switch (contentType) {
      case 'notes':
        title = 'Study Notes - ' + new Date().toLocaleDateString();
        generatedContent = `# Study Notes\n\n${extractedText}\n\n## Key Points:\n- Important concept 1\n- Important concept 2\n- Important concept 3`;
        break;
      case 'flashcards':
        title = 'Flashcards - ' + new Date().toLocaleDateString();
        generatedContent = JSON.stringify([
          { front: 'Question 1', back: 'Answer based on extracted content' },
          { front: 'Question 2', back: 'Another answer from the material' }
        ]);
        break;
      case 'quiz':
        title = 'Quiz - ' + new Date().toLocaleDateString();
        generatedContent = JSON.stringify([
          { question: 'What is the main concept discussed?', options: ['A', 'B', 'C', 'D'], correct: 0 },
          { question: 'Which formula was mentioned?', options: ['Formula A', 'Formula B', 'Formula C', 'Formula D'], correct: 1 }
        ]);
        break;
    }
    
    // Save to content table
    const { data: content, error: contentError } = await supabase
      .from('content')
      .insert({
        title,
        type: contentType,
        text_content: generatedContent,
        owner_id: userId
      })
      .select()
      .single();
    
    if (contentError) {
      console.error('Error saving content:', contentError);
      throw contentError;
    }
    
    console.log('OCR processing completed:', content.id);
    
    return new Response(JSON.stringify({ 
      success: true, 
      contentId: content.id,
      extractedText,
      generatedContent: title
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
    
  } catch (error) {
    console.error('Error in OCR processor:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});