-- 1. Create admin_emails table
CREATE TABLE IF NOT EXISTS public.admin_emails (
    email TEXT PRIMARY KEY,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.admin_emails ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist to avoid errors
DROP POLICY IF EXISTS "Allow Public Select Admin Emails" ON public.admin_emails;
DROP POLICY IF EXISTS "Allow Public Insert Admin Emails" ON public.admin_emails;
DROP POLICY IF EXISTS "Allow Public Delete Admin Emails" ON public.admin_emails;

-- Create Policies for admin_emails
CREATE POLICY "Allow Public Select Admin Emails" ON public.admin_emails FOR SELECT USING (true);
CREATE POLICY "Allow Public Insert Admin Emails" ON public.admin_emails FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow Public Delete Admin Emails" ON public.admin_emails FOR DELETE USING (true);

-- Seed initial admin emails
INSERT INTO public.admin_emails (email) VALUES 
('anandgowda82961@gmail.com'),
('dineshyr2904@gmail.com'),
('dshenoyh@gmail.com')
ON CONFLICT (email) DO NOTHING;


-- 2. Create login_status table for tracking login activity
CREATE TABLE IF NOT EXISTS public.login_status (
    id SERIAL PRIMARY KEY,
    email TEXT NOT NULL,
    name TEXT,
    login_time TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    status TEXT DEFAULT 'logging_in', -- 'logging_in', 'success', 'failed'
    ip_address TEXT,
    user_agent TEXT
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.login_status ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist to avoid errors
DROP POLICY IF EXISTS "Allow Public Select Login Status" ON public.login_status;
DROP POLICY IF EXISTS "Allow Public Insert Login Status" ON public.login_status;
DROP POLICY IF EXISTS "Allow Public Update Login Status" ON public.login_status;

-- Create Policies for login_status
CREATE POLICY "Allow Public Select Login Status" ON public.login_status FOR SELECT USING (true);
CREATE POLICY "Allow Public Insert Login Status" ON public.login_status FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow Public Update Login Status" ON public.login_status FOR UPDATE USING (true) WITH CHECK (true);
