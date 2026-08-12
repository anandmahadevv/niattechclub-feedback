-- 1. Create Events Table
CREATE TABLE public.events (
    id SERIAL PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    type TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Upcoming',
    date TEXT NOT NULL,
    location TEXT,
    description TEXT,
    image_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Enable Row Level Security (RLS)
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;

-- 3. Create Policies
CREATE POLICY "Public Read Events" ON public.events FOR SELECT USING (true);
CREATE POLICY "Public Insert Events" ON public.events FOR INSERT WITH CHECK (true);
CREATE POLICY "Public Update Events" ON public.events FOR UPDATE USING (true);
CREATE POLICY "Public Delete Events" ON public.events FOR DELETE USING (true);

-- 4. Seed Initial Events
INSERT INTO public.events (slug, title, type, status, date, location, description, image_url) VALUES 
('promptwars', 'PromptWars', 'Hackathon', 'Upcoming', 'August (TBD)', 'Main Auditorium', 'PromptWars is a generative AI hackathon by Google for Developers and Hack2skill. Participants use vibe coding—building apps entirely via prompts to AI agents instead of manual coding—leveraging Google Antigravity and AI Studio to rapidly build and deploy projects.', 'https://dqugcftwqgqwnjkdsxmk.supabase.co/storage/v1/object/public/project_images/promptwar.jpg'),
('ai-workshop', 'AI Tools & Innovation Workshop', 'Workshop', 'Completed', 'April 30, 2026', 'LH 18, C Block', 'A hands-on session introducing industry-leading AI tools (Google AI Studio, Claude Code, and Google Stitch). Students explored prompt engineering, workflow automation, and rapid prototyping, gaining immediate practical insights into modern development cycles.', '');
