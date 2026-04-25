# DocMind Environment Variable Checklist

## Backend Configuration

### Local Development (.env)
- `PORT`: 5000 (default)
- `FRONTEND_URL`: http://localhost:3000
- `SUPABASE_URL`: Your Supabase project URL
- `SUPABASE_SERVICE_KEY`: Your Supabase service role key (for admin access)
- `JWT_SECRET`: A long random string for signing JWTs
- `GROQ_API_KEY`: Your Groq API key (llama3-70b-8192)
- `HUGGINGFACE_API_KEY`: Your HuggingFace API key (sentence-transformers/all-MiniLM-L6-v2)

### Railway Production (Dashboard)
- `PORT`: (Auto-set by Railway)
- `NODE_ENV`: production
- `FRONTEND_URLS`: https://your-app.vercel.app, https://custom-domain.com
- `SUPABASE_URL`: (Same as dev or prod instance)
- `SUPABASE_SERVICE_KEY`: (Same as dev or prod instance)
- `JWT_SECRET`: (Same as dev or prod instance)
- `GROQ_API_KEY`: (Same as dev or prod instance)
- `HUGGINGFACE_API_KEY`: (Same as dev or prod instance)

---

## Frontend Configuration

### Local Development (.env)
- `API_BASE`: http://localhost:5000/api
- `SUPABASE_URL`: Your Supabase project URL
- `SUPABASE_ANON_KEY`: Your Supabase anonymous key

### Vercel Production (Dashboard)
- `API_BASE`: /api (proxied via vercel.json)
- `BACKEND_URL`: https://your-backend.up.railway.app
- `SUPABASE_URL`: (Same as dev or prod instance)
- `SUPABASE_ANON_KEY`: (Same as dev or prod instance)

---

## Supabase Requirements
1. **Storage Bucket**: Create a bucket named `pdfs` and set its privacy to `authenticated`.
2. **Database Schema**: Run the `database/schema.sql` in the SQL Editor.
3. **Vector Extension**: Ensure `pgvector` is enabled (handled by schema.sql).
