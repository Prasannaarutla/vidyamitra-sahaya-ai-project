-- Check if app_role exists, if not create it
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'app_role') THEN
        CREATE TYPE public.app_role AS ENUM ('student', 'teacher', 'admin');
    END IF;
END $$;

-- Check if content_type exists, if not create it
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'content_type') THEN
        CREATE TYPE public.content_type AS ENUM ('notes', 'flashcards', 'quiz');
    END IF;
END $$;

-- Create profiles table if not exists
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    role app_role NOT NULL DEFAULT 'student',
    preferred_language TEXT NOT NULL DEFAULT 'English',
    grade_level INTEGER,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create content table
CREATE TABLE IF NOT EXISTS public.content (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    type content_type NOT NULL,
    text_content TEXT,
    owner_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create progress table
CREATE TABLE IF NOT EXISTS public.progress (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    chapter TEXT NOT NULL,
    score INTEGER NOT NULL DEFAULT 0,
    streak INTEGER NOT NULL DEFAULT 0,
    badges JSONB DEFAULT '[]'::jsonb,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE(student_id, chapter)
);

-- Create leaderboard table
CREATE TABLE IF NOT EXISTS public.leaderboard (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE UNIQUE,
    points INTEGER NOT NULL DEFAULT 0,
    rank INTEGER,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create uploads table
CREATE TABLE IF NOT EXISTS public.uploads (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    file_url TEXT NOT NULL,
    file_name TEXT NOT NULL,
    file_type TEXT,
    uploaded_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leaderboard ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.uploads ENABLE ROW LEVEL SECURITY;

-- Create security definer function
CREATE OR REPLACE FUNCTION public.get_user_role(user_id UUID)
RETURNS app_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT role FROM public.profiles WHERE id = user_id;
$$;

-- Drop existing policies to avoid conflicts
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Teachers can view student profiles" ON public.profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;

-- RLS Policies for profiles
CREATE POLICY "Users can view their own profile" ON public.profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON public.profiles
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Teachers can view student profiles" ON public.profiles
    FOR SELECT USING (
        public.get_user_role(auth.uid()) = 'teacher' AND role = 'student'
    );

CREATE POLICY "Admins can view all profiles" ON public.profiles
    FOR ALL USING (public.get_user_role(auth.uid()) = 'admin');

CREATE POLICY "Users can insert their own profile" ON public.profiles
    FOR INSERT WITH CHECK (auth.uid() = id);

-- RLS Policies for content table
CREATE POLICY "Users can view their own content" ON public.content
    FOR SELECT USING (auth.uid() = owner_id);

CREATE POLICY "Users can create their own content" ON public.content
    FOR INSERT WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Users can update their own content" ON public.content
    FOR UPDATE USING (auth.uid() = owner_id);

CREATE POLICY "Users can delete their own content" ON public.content
    FOR DELETE USING (auth.uid() = owner_id);

CREATE POLICY "Teachers and admins can view all content" ON public.content
    FOR SELECT USING (
        public.get_user_role(auth.uid()) IN ('teacher', 'admin')
    );

-- RLS Policies for progress table
CREATE POLICY "Students can view their own progress" ON public.progress
    FOR SELECT USING (auth.uid() = student_id);

CREATE POLICY "Students can update their own progress" ON public.progress
    FOR ALL USING (auth.uid() = student_id);

CREATE POLICY "Teachers can view student progress" ON public.progress
    FOR SELECT USING (public.get_user_role(auth.uid()) = 'teacher');

CREATE POLICY "Admins can manage all progress" ON public.progress
    FOR ALL USING (public.get_user_role(auth.uid()) = 'admin');

-- RLS Policies for leaderboard
CREATE POLICY "Anyone can view leaderboard" ON public.leaderboard
    FOR SELECT USING (true);

CREATE POLICY "Students can update their own leaderboard entry" ON public.leaderboard
    FOR ALL USING (auth.uid() = student_id);

CREATE POLICY "Teachers and admins can manage leaderboard" ON public.leaderboard
    FOR ALL USING (public.get_user_role(auth.uid()) IN ('teacher', 'admin'));

-- RLS Policies for uploads
CREATE POLICY "Users can view their own uploads" ON public.uploads
    FOR SELECT USING (auth.uid() = uploaded_by);

CREATE POLICY "Users can create their own uploads" ON public.uploads
    FOR INSERT WITH CHECK (auth.uid() = uploaded_by);

CREATE POLICY "Users can delete their own uploads" ON public.uploads
    FOR DELETE USING (auth.uid() = uploaded_by);

CREATE POLICY "Teachers and admins can view all uploads" ON public.uploads
    FOR SELECT USING (public.get_user_role(auth.uid()) IN ('teacher', 'admin'));

-- Create function to handle new user registration
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
    INSERT INTO public.profiles (id, name, email, role)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data ->> 'name', NEW.email),
        NEW.email,
        COALESCE((NEW.raw_user_meta_data ->> 'role')::app_role, 'student')
    );
    
    -- Create leaderboard entry for students
    IF COALESCE((NEW.raw_user_meta_data ->> 'role')::app_role, 'student') = 'student' THEN
        INSERT INTO public.leaderboard (student_id, points, rank)
        VALUES (NEW.id, 0, 0);
    END IF;
    
    RETURN NEW;
END;
$$;

-- Drop existing trigger if exists
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Create trigger for new user creation
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

-- Create storage bucket for uploads
INSERT INTO storage.buckets (id, name, public)
VALUES ('uploads', 'uploads', false)
ON CONFLICT (id) DO NOTHING;

-- Create storage policies
DROP POLICY IF EXISTS "Users can upload their own files" ON storage.objects;
DROP POLICY IF EXISTS "Users can view their own files" ON storage.objects;
DROP POLICY IF EXISTS "Teachers and admins can view all files" ON storage.objects;

CREATE POLICY "Users can upload their own files" ON storage.objects
    FOR INSERT WITH CHECK (
        bucket_id = 'uploads' AND 
        auth.uid()::text = (storage.foldername(name))[1]
    );

CREATE POLICY "Users can view their own files" ON storage.objects
    FOR SELECT USING (
        bucket_id = 'uploads' AND 
        auth.uid()::text = (storage.foldername(name))[1]
    );

CREATE POLICY "Teachers and admins can view all files" ON storage.objects
    FOR SELECT USING (
        bucket_id = 'uploads' AND 
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE id = auth.uid() AND role IN ('teacher', 'admin')
        )
    );