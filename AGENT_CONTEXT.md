# DocMind Agent Context

This document serves as the single source of truth for AI agents working on the DocMind project. It provides a comprehensive overview of the architecture, data flows, API reference, and development patterns used in the codebase.

## Section 1: PDF Upload & Processing Flow

**User Drops File** → **Frontend** (`UploadZone.vue`) → **API Client** (`useApi.js`) → **Backend** (`pdfController.js`) → **Supabase Storage** (PDF file) → **Text Extraction** (`pdf-parse`) → **Chunking** (Recursive Character Split) → **Embedding** (HuggingFace MiniLM) → **Database** (`pdf_chunks` table).

```ascii
[User] -> [Frontend: UploadZone] -> [API: POST /api/pdfs/upload]
                                            |
                                    [Backend: pdfController]
                                     /      |       \
                      [Supabase Storage] [PDF-Parse] [HuggingFace API]
                             |              |                |
                        (PDF File)     (Text Chunks)    (Embeddings)
                                            \       /
                                         [Supabase DB]
                                         (pdf_chunks)
```

## Section 2: Chat / RAG Flow

**User Types Question** → **Frontend** (`ChatInput.vue`) → **API Client** (`useSSE.js`) → **Backend** (`chatController.js`) → **Embedding Generation** (HuggingFace) → **Vector Similarity Search** (`match_chunks` RPC) → **Context Assembly** → **Groq LLM** (llama3) → **Streaming Tokens** (SSE) → **Frontend State** (Pinia) → **Saved to DB** (`chat_messages`).

```ascii
[User] -> [Frontend: ChatInput] -> [SSE: POST /api/chat/ask]
                                            |
                                    [Backend: chatController]
                                     /      |       \
                        [HuggingFace] [Supabase: match_chunks] [Groq LLM]
                             |              |                |
                        (Query Vector)  (Relevant Context)  (Streaming Response)
                                            |                |
                                     [Frontend Store] <---- (Tokens)
                                            |
                                     [Supabase DB]
                                    (chat_messages)
```

## Section 3: Authentication Flow

**Signup/Login** → **Supabase Auth** → **JWT Issued** → **Frontend Store** (`auth.js`) → **LocalStorage** → **Attached to Requests** (`useApi.js` interceptor) → **401 Unauthorized** → **Refresh Token** (`/api/auth/refresh`) → **Retry Request**.

```ascii
[User] -> [Frontend: Login/Signup] -> [API: POST /api/auth/login]
                                            |
                                     [Supabase Auth]
                                            |
                                     (JWT + Refresh Token)
                                            |
                                     [Frontend: Store + LocalStorage]
                                            |
                                     [Subsequent API Calls]
                                     (Authorization: Bearer <JWT>)
```

## Section 4: Highlight Flow

**Citation Returned** (in Chat) → **Highlight Created** (Manual or Auto) → **Frontend Store** (`highlights.js`) → **Backend** (`highlightController.js`) → **Supabase DB** (`highlights`) → **Rendered on PDF** (`HighlightLayer.vue` on Canvas).

```ascii
[Assistant Response] -> [Citation] -> [User Clicks Citation]
                                            |
                                    [Frontend: setActiveHighlight]
                                            |
                                    [PdfViewer: Scroll to Page]
                                            |
                                    [HighlightLayer: Render Overlay]
```

## Section 5: Database Schema

### Table: `users`
- **Purpose**: Stores extended user profile information.
- **Columns**:
  - `id`: UUID (Primary Key, FK to `auth.users`)
  - `email`: TEXT (Unique)
  - `full_name`: TEXT
  - `avatar_url`: TEXT
  - `created_at`: TIMESTAMPTZ
  - `updated_at`: TIMESTAMPTZ
- **RLS**: Users can only read/update their own profile.

### Table: `pdfs`
- **Purpose**: Metadata for uploaded documents.
- **Columns**:
  - `id`: UUID (Primary Key)
  - `user_id`: UUID (FK to `users.id`)
  - `filename`: TEXT
  - `storage_path`: TEXT
  - `file_size`: INTEGER
  - `page_count`: INTEGER
  - `status`: TEXT ('processing', 'ready', 'error')
- **RLS**: Users can only access their own PDFs.

### Table: `pdf_chunks`
- **Purpose**: Stores text fragments and their vector embeddings.
- **Columns**:
  - `id`: UUID (Primary Key)
  - `pdf_id`: UUID (FK to `pdfs.id`)
  - `content`: TEXT
  - `chunk_index`: INTEGER
  - `page_number`: INTEGER
  - `embedding`: vector(384)
- **RLS**: Inherited via `pdfs` table.

### Table: `chat_sessions`
- **Purpose**: Groups messages into conversations.
- **Columns**:
  - `id`: UUID (Primary Key)
  - `user_id`: UUID (FK to `users.id`)
  - `pdf_id`: UUID (FK to `pdfs.id`)
  - `title`: TEXT
- **RLS**: Users can only access their own sessions.

### Table: `chat_messages`
- **Purpose**: Individual chat entries.
- **Columns**:
  - `id`: UUID (Primary Key)
  - `session_id`: UUID (FK to `chat_sessions.id`)
  - `role`: TEXT ('user', 'assistant')
  - `content`: TEXT
  - `citations`: JSONB (Array of source fragments)
- **RLS**: Inherited via `chat_sessions`.

### Table: `highlights`
- **Purpose**: User-created annotations on PDF pages.
- **Columns**:
  - `id`: UUID (Primary Key)
  - `user_id`: UUID (FK to `users.id`)
  - `pdf_id`: UUID (FK to `pdfs.id`)
  - `message_id`: UUID (FK to `chat_messages.id`, optional)
  - `page_number`: INTEGER
  - `position`: JSONB ({x, y, width, height})
  - `color`: TEXT
  - `note`: TEXT
- **RLS**: Users can only access their own highlights.

### RPC: `match_chunks`
- **Signature**: `match_chunks(query_embedding vector(384), match_pdf_id UUID, match_count INT)`
- **Description**: Performs cosine similarity search against `pdf_chunks` for a specific PDF.

### Entity Relationship Diagram
```ascii
[Users] 1 --- n [PDFs]
[PDFs] 1 --- n [PDF Chunks]
[PDFs] 1 --- n [Chat Sessions]
[Chat Sessions] 1 --- n [Chat Messages]
[PDFs] 1 --- n [Highlights]
[Chat Messages] 0 --- n [Highlights]
```

## Section 6: API Reference

### Auth Router (`/api/auth`)
- `POST /signup`: Register new user. Request: `{email, password, fullName}`.
- `POST /login`: Auth & get tokens. Request: `{email, password}`.
- `POST /logout`: (Auth required) Clear session.
- `POST /refresh`: Refresh JWT. Request: `{refreshToken}`.
- `GET /me`: (Auth required) Get profile.

### PDFs Router (`/api/pdfs`)
- `POST /upload`: (Auth required) Upload PDF. Body: `FormData` (pdf).
- `GET /`: (Auth required) List user's PDFs.
- `GET /:id`: (Auth required) Get PDF details + signed URL.
- `DELETE /:id`: (Auth required) Delete PDF.
- `GET /:id/status`: (Auth required) Get processing status.

### Chat Router (`/api/chat`)
- `POST /ask`: (Auth required) AI chat. Request: `{pdfId, question, sessionId?}`. Returns: SSE stream.
- `GET /sessions`: (Auth required) List sessions. Query: `?pdfId=...`
- `GET /sessions/:id/messages`: (Auth required) List messages.
- `DELETE /sessions/:id`: (Auth required) Delete session.

### Highlights Router (`/api/highlights`)
- `POST /`: (Auth required) Create highlight.
- `GET /`: (Auth required) List highlights for PDF. Query: `?pdfId=...`
- `PUT /:id`: (Auth required) Update highlight.
- `DELETE /:id`: (Auth required) Delete highlight.

## Section 7: State Management (Pinia)

### `auth` store (`frontend/stores/auth.js`)
- **State**: `user`, `token`, `refreshTokenValue`, `isLoading`.
- **Actions**: `login`, `signup`, `logout`, `refreshToken`, `fetchMe`.
- **Persistence**: `localStorage` (tokens).

### `chat` store (`frontend/stores/chat.js`)
- **State**: `currentSessionId`, `messages`, `sessions`, `isStreaming`.
- **Actions**: `loadSessions`, `loadSession`, `sendMessage`, `deleteSession`.

### `pdf` store (`frontend/stores/pdf.js`)
- **State**: `pdfs`, `isLoading`.
- **Actions**: `fetchPdfs`, `addPdf`, `updatePdfStatus`, `removePdf`.

### `highlights` store (`frontend/stores/highlights.js`)
- **State**: `highlights`, `activeHighlightId`.
- **Actions**: `fetchHighlights`, `createHighlight`, `updateHighlight`, `deleteHighlight`.

## Section 8: Environment Variables

| Variable | Where used | Required | Notes |
|----------|-----------|----------|-------|
| `SUPABASE_URL` | Backend/Frontend | Yes | Project URL |
| `SUPABASE_ANON_KEY` | Frontend | Yes | For client-side auth |
| `SUPABASE_SERVICE_KEY`| Backend | Yes | For admin operations |
| `JWT_SECRET` | Backend | Yes | JWT signing |
| `GROQ_API_KEY` | Backend | Yes | Llama3 model access |
| `HUGGINGFACE_API_KEY`| Backend | Yes | Embedding generation |
| `API_BASE` | Frontend | Yes | Nuxt runtimeConfig |

## Section 9: Component Catalogue

### `PdfViewer.vue` (`frontend/components/pdf/PdfViewer.vue`)
- **Props**: `url` (String), `highlights` (Array).
- **Emitted**: `text-selection`, `page-change`.
- **Responsibility**: Renders PDF using `pdfjs-dist` on canvas with zoom support.

### `ChatPanel.vue` (`frontend/components/chat/ChatPanel.vue`)
- **Props**: `pdfId` (String).
- **Responsibility**: Main chat interface with message list and input.

### `UploadZone.vue` (`frontend/components/pdf/UploadZone.vue`)
- **Emitted**: `uploaded`.
- **Responsibility**: Drag & drop PDF upload with progress indicator.

## Section 10: Key Composables & Utilities

- `useApi.js`: Centralized fetch client with auth & retry.
- `useSSE.js`: Custom streaming parser using `fetch` + `ReadableStream`.
- `usePdfUpload.js`: Manages XHR upload with progress tracking.
- `useInfiniteMessages.js`: Handles chat history pagination.

## Section 11: Known Issues & Incomplete Areas

- **TODO**: Implement password reset email flow in `authController.js`.
- **FIXME**: `PdfViewer.vue` has a slight jitter on high zoom levels.
- **HACK**: Using `atob` for JWT decoding; should use a robust library.
- **Missing**: Proper mobile-responsive drawer for chat on small screens.

## Section 12: How to Run Locally

1. `npm install` (Root & Frontend)
2. Copy `.env.example` to `.env` and fill values.
3. Run `database/schema.sql` in Supabase SQL Editor.
4. `npm run dev` (Backend)
5. `cd frontend && npm run dev` (Frontend)

## Section 13: How to Deploy

- **Frontend**: Connect GitHub to Vercel. Set `API_BASE` and `SUPABASE_URL`.
- **Backend**: Connect GitHub to Railway. Set all backend env vars.

## Section 14: Agent Instructions

1. **Before making changes**: Read `useApi.js` for API patterns and `schema.sql` for DB structure.
2. **Naming**: Use camelCase for JS/TS, PascalCase for Components, snake_case for DB columns.
3. **SSE**: Never use `EventSource`; always use `useSSE.js` (fetch-based).
4. **Auth**: Always use `auth` middleware on backend routes and `useApi` on frontend.
5. **Testing**: Run `node scripts/smoke-test.js` to verify integration.
