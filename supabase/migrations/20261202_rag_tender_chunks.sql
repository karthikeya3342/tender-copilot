-- Enable pgvector extension
create extension if not exists vector;

-- Table to store chunked tender PDF text & Gemini text-embedding-004 (768-dim) embeddings
create table if not exists public.tender_chunks (
  id uuid primary key default gen_random_uuid(),
  tender_id text not null,
  chunk_index int not null,
  content text not null,
  embedding vector(3072) not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_tender_chunks_tender_id
  on public.tender_chunks (tender_id);

-- Cosine similarity search RPC
create or replace function public.match_tender_chunks(
  query_embedding vector(3072),
  match_tender_id text,
  match_count int default 5
)
returns table (
  id uuid,
  tender_id text,
  chunk_index int,
  content text,
  similarity float
)
language sql stable
as $$
  select
    tc.id,
    tc.tender_id,
    tc.chunk_index,
    tc.content,
    1 - (tc.embedding <=> query_embedding) as similarity
  from public.tender_chunks tc
  where tc.tender_id = match_tender_id
  order by tc.embedding <=> query_embedding
  limit match_count;
$$;
