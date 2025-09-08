import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// Initialize Supabase client
const supabaseUrl = Deno.env.get('SUPABASE_URL')!
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
const supabase = createClient(supabaseUrl, supabaseServiceKey)

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const { text, contentType, language = 'English', userId } = await req.json()

    if (!text) {
      throw new Error('Text content is required')
    }

    console.log('Generating content:', contentType, 'for text length:', text.length, 'in language:', language)

    let prompt = ''
    
    if (contentType === 'summary') {
      prompt = `Create a clear, concise summary of the following educational content in ${language}. Make it easy to understand for students:\n\n${text}`
    } else if (contentType === 'flashcards') {
      prompt = `Create 8-10 educational flashcards from the following content in ${language}. Format as JSON array with objects containing "front" (question/term) and "back" (answer/definition). Focus on key concepts and important facts:\n\n${text}`
    } else if (contentType === 'quiz') {
      prompt = `Create a 5-question multiple choice quiz from the following content in ${language}. Format as JSON with "title" and "questions" array. Each question should have "question", "options" (array of 4 choices), and "correctAnswer" (index 0-3):\n\n${text}`
    } else if (contentType === 'notes') {
      prompt = `Convert the following content into well-structured study notes in ${language}. Use clear headings, bullet points, and organize key concepts logically:\n\n${text}`
    } else {
      throw new Error('Invalid content type. Must be: summary, flashcards, quiz, or notes')
    }

    // Call OpenAI API
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${Deno.env.get('OPENAI_API_KEY')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { 
            role: 'system', 
            content: `You are an expert educational content creator. Generate high-quality ${contentType} that helps students learn effectively. Always respond in ${language}.` 
          },
          { role: 'user', content: prompt }
        ],
        max_tokens: 1500,
        temperature: 0.7,
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('OpenAI API error:', response.status, errorText)
      throw new Error(`OpenAI API error: ${response.status}`)
    }

    const data = await response.json()
    const generatedContent = data.choices[0].message.content

    console.log('Successfully generated content type:', contentType, 'length:', generatedContent.length)

    // Store in database if userId provided
    if (userId) {
      try {
        const { error: dbError } = await supabase
          .from('content')
          .insert({
            user_id: userId,
            content_type: contentType,
            original_text: text.substring(0, 1000), // Limit original text storage
            generated_content: generatedContent,
            language: language,
            created_at: new Date().toISOString()
          })

        if (dbError) {
          console.error('Database storage error:', dbError)
          // Don't fail the request, just log the error
        } else {
          console.log('Content stored in database for user:', userId)
        }
      } catch (dbError) {
        console.error('Database operation failed:', dbError)
        // Continue without failing
      }
    }

    return new Response(
      JSON.stringify({ 
        content: generatedContent,
        contentType,
        language 
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    )
  } catch (error) {
    console.error('Content generation error:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    )
  }
})