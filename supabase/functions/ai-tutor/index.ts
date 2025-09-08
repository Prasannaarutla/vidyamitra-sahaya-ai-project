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
    
    const { question, language = 'English', userId, context } = await req.json();

    if (!question) {
      throw new Error('Question is required')
    }

    console.log('AI Tutor question in', language, ':', question.substring(0, 100) + '...')

    // Build system prompt based on language and context
    let systemPrompt = `You are VidyaMitra, an expert AI tutor who helps students learn in ${language}. 
You are patient, encouraging, and always explain concepts clearly. 
Break down complex topics into simple steps.
Always respond in ${language}.
If you don't understand the language, respond in English and mention that you're learning that language.`

    if (context) {
      systemPrompt += `\n\nContext from student's recent study material: ${context.substring(0, 500)}`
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
          { role: 'system', content: systemPrompt },
          { role: 'user', content: question }
        ],
        max_tokens: 1000,
        temperature: 0.7,
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('OpenAI API error:', response.status, errorText)
      throw new Error(`OpenAI API error: ${response.status}`)
    }

    const data = await response.json()
    const answer = data.choices[0].message.content

    console.log('AI Tutor response generated, length:', answer.length)

    // Generate some helpful suggestions
    const suggestions = [
      `Can you explain this in simpler terms?`,
      `Can you give me an example?`,
      `What are the key points I should remember?`,
      `How can I practice this concept?`
    ]

    // Store interaction in database if userId provided
    if (userId) {
      try {
        const { error: dbError } = await supabase
          .from('ai_interactions')
          .insert({
            user_id: userId,
            question: question,
            answer: answer,
            language: language,
            context: context?.substring(0, 500),
            created_at: new Date().toISOString()
          })

        if (dbError) {
          console.error('Database storage error:', dbError)
          // Don't fail the request
        }
      } catch (dbError) {
        console.error('Database operation failed:', dbError)
      }
    }
    
    // Log the interaction for analytics
    console.log('AI Tutor response generated for user:', userId);
    
    return new Response(
      JSON.stringify({ 
        answer,
        language,
        confidence: 0.9,
        suggestions: suggestions.slice(0, 3)
      }),
      {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
    
  } catch (error) {
    console.error('AI tutor error:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});