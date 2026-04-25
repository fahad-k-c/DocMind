-- Enable the pgvector extension to work with embeddings
CREATE EXTENSION IF NOT EXISTS vector;

-- Create a function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 1. USERS TABLE (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.users (
    id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    full_name TEXT,
    avatar_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. PDFS TABLE
CREATE TABLE IF NOT EXISTS public.pdfs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    filename TEXT NOT NULL,
    storage_path TEXT NOT NULL,
    file_size INTEGER,
    page_count INTEGER,
    status TEXT DEFAULT 'processing' CHECK (status IN ('processing', 'ready', 'error')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. PDF_CHUNKS TABLE
CREATE TABLE IF NOT EXISTS public.pdf_chunks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pdf_id UUID REFERENCES public.pdfs(id) ON DELETE CASCADE NOT NULL,
    content TEXT NOT NULL,
    chunk_index INTEGER NOT NULL,
    page_number INTEGER,
    embedding vector(384), -- MiniLM produces 384-dim vectors
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. CHAT_SESSIONS TABLE
CREATE TABLE IF NOT EXISTS public.chat_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    pdf_id UUID REFERENCES public.pdfs(id) ON DELETE CASCADE NOT NULL,
    title TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. CHAT_MESSAGES TABLE
CREATE TABLE IF NOT EXISTS public.chat_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID REFERENCES public.chat_sessions(id) ON DELETE CASCADE NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
    content TEXT NOT NULL,
    citations JSONB, -- Array of {chunk_id, page_number, excerpt}
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. HIGHLIGHTS TABLE
CREATE TABLE IF NOT EXISTS public.highlights (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    pdf_id UUID REFERENCES public.pdfs(id) ON DELETE CASCADE NOT NULL,
    message_id UUID REFERENCES public.chat_messages(id) ON DELETE SET NULL,
    page_number INTEGER NOT NULL,
    position JSONB NOT NULL, -- {x, y, width, height} as percentages
    color TEXT DEFAULT '#F59E0B',
    note TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- TRIGGERS for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_pdfs_updated_at BEFORE UPDATE ON public.pdfs FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_chat_sessions_updated_at BEFORE UPDATE ON public.chat_sessions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- INDEXES
CREATE INDEX IF NOT EXISTS idx_pdfs_user_id ON public.pdfs(user_id);
CREATE INDEX IF NOT EXISTS idx_pdf_chunks_pdf_id ON public.pdf_chunks(pdf_id);
CREATE INDEX IF NOT EXISTS idx_chat_sessions_user_pdf ON public.chat_sessions(user_id, pdf_id);
CREATE INDEX IF NOT EXISTS idx_chat_messages_session_id ON public.chat_messages(session_id);
CREATE INDEX IF NOT EXISTS idx_highlights_pdf_user ON public.highlights(pdf_id, user_id);

-- IVFFlat index for vector similarity search (using cosine distance)
-- Note: lists=100 is a heuristic, adjust based on data size (sqrt(rows))
CREATE INDEX IF NOT EXISTS idx_pdf_chunks_embedding ON public.pdf_chunks USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);

-- MATCH_CHUNKS function for similarity search
CREATE OR REPLACE FUNCTION match_chunks(
  query_embedding vector(384),
  match_pdf_id UUID,
  match_count INT
)
RETURNS TABLE (
  id UUID,
  pdf_id UUID,
  content TEXT,
  chunk_index INTEGER,
  page_number INTEGER,
  similarity FLOAT
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    pc.id,
    pc.pdf_id,
    pc.content,
    pc.chunk_index,
    pc.page_number,
    1 - (pc.embedding <=> query_embedding) AS similarity
  FROM public.pdf_chunks pc
  WHERE pc.pdf_id = match_pdf_id
  ORDER BY pc.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;

-- ROW LEVEL SECURITY (RLS)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pdfs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pdf_chunks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.highlights ENABLE ROW LEVEL SECURITY;

-- POLICIES

-- Users can only read/update their own profile
CREATE POLICY "Users can view own profile" ON public.users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.users FOR UPDATE USING (auth.uid() = id);

-- PDFs policies
CREATE POLICY "Users can view own pdfs" ON public.pdfs FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own pdfs" ON public.pdfs FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own pdfs" ON public.pdfs FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own pdfs" ON public.pdfs FOR DELETE USING (auth.uid() = user_id);

-- PDF Chunks policies (inherited via pdfs table)
CREATE POLICY "Users can view chunks of own pdfs" ON public.pdf_chunks FOR SELECT 
USING (EXISTS (SELECT 1 FROM public.pdfs WHERE id = pdf_id AND user_id = auth.uid()));

-- Chat Sessions policies
CREATE POLICY "Users can view own chat sessions" ON public.chat_sessions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own chat sessions" ON public.chat_sessions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own chat sessions" ON public.chat_sessions FOR DELETE USING (auth.uid() = user_id);

-- Chat Messages policies (inherited via sessions)
CREATE POLICY "Users can view messages of own sessions" ON public.chat_messages FOR SELECT 
USING (EXISTS (SELECT 1 FROM public.chat_sessions WHERE id = session_id AND user_id = auth.uid()));
CREATE POLICY "Users can insert messages into own sessions" ON public.chat_messages FOR INSERT 
WITH CHECK (EXISTS (SELECT 1 FROM public.chat_sessions WHERE id = session_id AND user_id = auth.uid()));

-- Highlights policies
CREATE POLICY "Users can view own highlights" ON public.highlights FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own highlights" ON public.highlights FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own highlights" ON public.highlights FOR DELETE USING (auth.uid() = user_id);
CREATE POLICY "Users can update own highlights" ON public.highlights FOR UPDATE USING (auth.uid() = user_id);
