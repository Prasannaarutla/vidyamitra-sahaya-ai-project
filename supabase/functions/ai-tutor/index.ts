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
    
    const { question, language = 'English', userId, context = '' } = await req.json();
    
    console.log('AI Tutor query:', { question, language, userId });
    
    // For now, provide predefined responses
    // In production, integrate with Hugging Face or local LLM
    const responses = {
      'English': {
        'math': 'Mathematics is the study of numbers, shapes, and patterns. What specific topic would you like help with?',
        'science': 'Science helps us understand the world around us. Which branch of science interests you?',
        'default': `I understand you're asking: "${question}". This is a great question! Let me help you understand this concept step by step.`
      },
      'Hindi': {
        'math': 'गणित संख्याओं, आकारों और पैटर्न का अध्ययन है। आप किस विशिष्ट विषय में मदद चाहते हैं?',
        'science': 'विज्ञान हमारे आसपास की दुनिया को समझने में मदद करता है। विज्ञान की कौन सी शाखा आपको दिलचस्प लगती है?',
        'default': `मैं समझता हूं कि आप पूछ रहे हैं: "${question}"। यह एक बेहतरीन सवाल है! मैं आपको इस अवधारणा को चरणबद्ध तरीके से समझने में मदद करूंगा।`
      }
    };
    
    // Simple keyword detection
    const lowerQuestion = question.toLowerCase();
    let responseKey = 'default';
    if (lowerQuestion.includes('math') || lowerQuestion.includes('गणित')) {
      responseKey = 'math';
    } else if (lowerQuestion.includes('science') || lowerQuestion.includes('विज्ञान')) {
      responseKey = 'science';
    }
    
    const languageResponses = responses[language as keyof typeof responses] || responses['English'];
    const answer = languageResponses[responseKey as keyof typeof languageResponses];
    
    // Log the interaction for analytics
    console.log('AI Tutor response generated for user:', userId);
    
    return new Response(JSON.stringify({ 
      answer,
      language,
      confidence: 0.85,
      suggestions: [
        'Can you explain this in simpler terms?',
        'Do you have an example?',
        'What are the key concepts I should remember?'
      ]
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
    
  } catch (error) {
    console.error('Error in AI tutor:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});