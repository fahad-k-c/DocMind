# DocMind Backend

DocMind is a PDF chat assistant backend built with Express.js, Supabase, and AI integrations for PDF processing and conversational interactions.

## Features

- **Express.js Server**: Production-ready configuration with security headers (Helmet) and CORS.
- **Supabase Integration**: PostgreSQL with pgvector for embeddings, Storage for PDFs, and Auth.
- **AI-Powered**: Groq API for LLM (llama3) and HuggingFace for embeddings.
- **Authentication**: JWT-based authentication with protected routes.
- **File Uploads**: Multer for handling PDF uploads.
- **PDF Extraction**: PDF-parse for extracting text from uploaded files.
- **Security**: Rate limiting on all routes and specialized limits for authentication.
- **Error Handling**: Centralized global error handler for consistent API responses.

## Tech Stack

- **Node.js + Express**
- **Supabase** (Database, Auth, Storage, Vector Search)
- **Groq SDK** (Llama3-70b-8192)
- **HuggingFace Inference API** (Embeddings)
- **JWT & BcryptJS**
- **Multer**
- **PDF-parse**

## Project Structure

```text
├── src/
│   ├── config/          # Configuration files (Supabase, etc.)
│   ├── middleware/      # Custom middleware (Auth, Error handling)
│   ├── routes/          # API route definitions
│   ├── controllers/     # Route controllers (Logic)
│   └── index.js         # Entry point
├── .env.example         # Environment variables template
├── .gitignore           # Git ignore rules
├── package.json         # Project dependencies and scripts
└── README.md            # Documentation
```

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Supabase account
- Groq API key
- HuggingFace API key

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd DocMind
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   - Copy `.env.example` to `.env`
   - Fill in your API keys and configuration values.

4. Start the development server:
   ```bash
   npm run dev
   ```

5. The server will be running at `http://localhost:5000`.

## API Routes

- `GET /health`: Health check endpoint.
- `/api/auth`: Authentication routes (Register/Login).
- `/api/pdfs`: PDF management routes (Upload/List).
- `/api/chat`: Chat interaction routes.
- `/api/highlights`: PDF text highlight management.

## License

ISC
