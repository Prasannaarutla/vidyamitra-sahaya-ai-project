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
    
    const { userId, action, data } = await req.json();
    
    console.log('Gamification event:', { userId, action, data });
    
    // Get current progress
    const { data: currentProgress, error: progressError } = await supabase
      .from('progress')
      .select('*')
      .eq('student_id', userId)
      .eq('chapter', data.chapter || 'general')
      .single();
    
    let updatedProgress;
    let newBadges = [];
    let pointsEarned = 0;
    
    switch (action) {
      case 'quiz_completed':
        const score = data.score || 0;
        const currentStreak = currentProgress?.streak || 0;
        const newStreak = score >= 70 ? currentStreak + 1 : 0; // Reset streak if score < 70%
        
        pointsEarned = score >= 90 ? 20 : score >= 70 ? 10 : 5;
        
        // Award badges
        const currentBadges = currentProgress?.badges || [];
        if (score === 100 && !currentBadges.includes('perfect_score')) {
          newBadges.push('perfect_score');
        }
        if (newStreak >= 5 && !currentBadges.includes('streak_master')) {
          newBadges.push('streak_master');
        }
        if (newStreak >= 10 && !currentBadges.includes('learning_champion')) {
          newBadges.push('learning_champion');
        }
        
        // Update progress
        const { data: progress, error: updateError } = await supabase
          .from('progress')
          .upsert({
            student_id: userId,
            chapter: data.chapter || 'general',
            score: Math.max(score, currentProgress?.score || 0),
            streak: newStreak,
            badges: [...(currentProgress?.badges || []), ...newBadges]
          })
          .select()
          .single();
        
        if (updateError) throw updateError;
        updatedProgress = progress;
        break;
        
      case 'content_created':
        pointsEarned = 5; // Points for creating content
        break;
        
      case 'daily_login':
        pointsEarned = 2; // Daily login bonus
        break;
    }
    
    // Update leaderboard
    if (pointsEarned > 0) {
      const { data: leaderboard, error: leaderboardError } = await supabase
        .from('leaderboard')
        .select('points')
        .eq('student_id', userId)
        .single();
      
      const currentPoints = leaderboard?.points || 0;
      
      await supabase
        .from('leaderboard')
        .upsert({
          student_id: userId,
          points: currentPoints + pointsEarned
        });
    }
    
    // Recalculate ranks
    await supabase.rpc('update_leaderboard_ranks');
    
    console.log('Gamification update completed:', { pointsEarned, newBadges });
    
    return new Response(JSON.stringify({ 
      success: true,
      pointsEarned,
      newBadges,
      updatedProgress,
      totalPoints: (currentProgress?.points || 0) + pointsEarned
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
    
  } catch (error) {
    console.error('Error in gamification:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});