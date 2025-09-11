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
    
    let extractedText = '';
    
    try {
      // Use Gemini Vision API for OCR
      const geminiApiKey = Deno.env.get('GEMINI_API_KEY');
      if (!geminiApiKey) {
        throw new Error('GEMINI_API_KEY not configured');
      }

      // Download the image from the URL
      const imageResponse = await fetch(fileUrl);
      if (!imageResponse.ok) {
        throw new Error(`Failed to download image: ${imageResponse.statusText}`);
      }
      
      const imageArrayBuffer = await imageResponse.arrayBuffer();
      const imageBase64 = btoa(String.fromCharCode(...new Uint8Array(imageArrayBuffer)));
      const mimeType = imageResponse.headers.get('content-type') || 'image/jpeg';

      // Call Gemini Vision API
      const geminiResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiApiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [
              {
                text: "Extract all text from this image. If it contains educational content like notes, textbooks, or study materials, provide a clear and accurate transcription. Focus on preserving the structure and formatting of the text."
              },
              {
                inline_data: {
                  mime_type: mimeType,
                  data: imageBase64
                }
              }
            ]
          }]
        })
      });

      if (!geminiResponse.ok) {
        const errorText = await geminiResponse.text();
        console.error('Gemini API error:', errorText);
        throw new Error(`Gemini API error: ${geminiResponse.status}`);
      }

      const geminiResult = await geminiResponse.json();
      extractedText = geminiResult.candidates?.[0]?.content?.parts?.[0]?.text || 'No text found in image';
      
      console.log('OCR extraction successful, text length:', extractedText.length);
      
    } catch (ocrError) {
      console.error('OCR processing failed:', ocrError);
      // Fallback to generic message if OCR fails
      extractedText = 'Failed to extract text from image. Please try with a clearer image or different format.';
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