const supabase = require('../config/supabase');
const embeddingService = require('../services/embeddingService');
const groqService = require('../services/groqService');

/**
 * POST /api/chat/ask
 * RAG system with Server-Sent Events (SSE) streaming
 */
exports.ask = async (req, res, next) => {
  try {
    const { pdfId, question, sessionId: providedSessionId } = req.body;
    const userId = req.user.sub || req.user.id;

    if (!pdfId || !question) {
      return res.status(400).json({ success: false, error: 'pdfId and question are required' });
    }

    // 1. Validate PDF belongs to user and is ready
    const { data: pdf, error: pdfError } = await supabase
      .from('pdfs')
      .select('id, filename, status, user_id')
      .eq('id', pdfId)
      .single();

    if (pdfError || !pdf) return res.status(404).json({ success: false, error: 'PDF not found' });
    if (pdf.user_id !== userId) return res.status(403).json({ success: false, error: 'Access denied' });
    if (pdf.status !== 'ready') return res.status(400).json({ success: false, error: 'PDF is still processing' });

    // 2. Manage Chat Session
    let sessionId = providedSessionId;
    if (!sessionId) {
      const title = question.substring(0, 50) + (question.length > 50 ? '...' : '');
      const { data: session, error: sessionError } = await supabase
        .from('chat_sessions')
        .insert({ user_id: userId, pdf_id: pdfId, title })
        .select()
        .single();
      
      if (sessionError) throw sessionError;
      sessionId = session.id;
    }

    // 3. Save User Message
    const { data: userMsg, error: userMsgError } = await supabase
      .from('chat_messages')
      .insert({ session_id: sessionId, role: 'user', content: question })
      .select()
      .single();
    
    if (userMsgError) throw userMsgError;

    // 4. Generate Embedding for question
    const queryEmbedding = await embeddingService.generateEmbedding(question);

    // 5. Find Top 5 Similar Chunks (RAG)
    const { data: chunks, error: matchError } = await supabase.rpc('match_chunks', {
      query_embedding: queryEmbedding,
      match_pdf_id: pdfId,
      match_count: 5
    });

    if (matchError) throw matchError;

    // 6. Fetch Recent History (last 6 messages)
    const { data: history, error: historyError } = await supabase
      .from('chat_messages')
      .select('role, content')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: false })
      .limit(7); // Include the one we just added

    if (historyError) throw historyError;

    // 7. Build Prompt
    const contextStr = chunks
      .map(c => `[Page ${c.page_number || 'unknown'}]: ${c.content}`)
      .join('\n\n');
    
    const historyStr = history
      .reverse()
      .map(m => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`)
      .join('\n');

    const messages = [
      {
        role: 'system',
        content: `You are DocMind, an AI assistant that helps users understand their documents. Answer questions based ONLY on the provided document context. If the answer is not in the context, say so clearly. Always cite which part of the document your answer comes from.

Document context:
${contextStr}`
      },
      ...history.map(m => ({ role: m.role, content: m.content }))
    ];

    // 8. Stream Response (SSE)
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    const onToken = (token) => {
      res.write(`data: ${JSON.stringify({ token })}\n\n`);
    };

    const onComplete = async (fullText) => {
      // 9. Save Assistant Response + Citations
      const citations = chunks.map(c => ({
        chunk_id: c.id,
        page_number: c.page_number,
        excerpt: c.content.substring(0, 150) + '...'
      }));

      const { data: assistantMsg, error: assistantError } = await supabase
        .from('chat_messages')
        .insert({
          session_id: sessionId,
          role: 'assistant',
          content: fullText,
          citations: citations
        })
        .select()
        .single();

      if (assistantError) {
        console.error('Error saving assistant message:', assistantError);
      }

      res.write(`data: ${JSON.stringify({ 
        done: true, 
        messageId: assistantMsg?.id, 
        sessionId: sessionId,
        citations: citations 
      })}\n\n`);
      res.end();
    };

    await groqService.streamChat(messages, onToken, onComplete);

  } catch (error) {
    console.error('Chat Error:', error);
    if (!res.headersSent) {
      next(error);
    } else {
      res.write(`data: ${JSON.stringify({ error: error.message })}\n\n`);
      res.end();
    }
  }
};

/**
 * GET /api/chat/sessions
 */
exports.getSessions = async (req, res, next) => {
  try {
    const userId = req.user.sub || req.user.id;
    const { pdfId } = req.query;

    let query = supabase
      .from('chat_sessions')
      .select(`
        *,
        pdf:pdfs(filename)
      `)
      .eq('user_id', userId)
      .order('updated_at', { ascending: false });

    if (pdfId) {
      query = query.eq('pdf_id', pdfId);
    }

    const { data, error } = await query;
    if (error) throw error;

    res.json({
      success: true,
      data: data.map(s => ({
        id: s.id,
        pdfId: s.pdf_id,
        pdfFilename: s.pdf?.filename,
        title: s.title,
        createdAt: s.created_at,
        updatedAt: s.updated_at
      }))
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/chat/sessions/:id/messages
 */
exports.getSessionMessages = async (req, res, next) => {
  try {
    const userId = req.user.sub || req.user.id;
    const { id } = req.params;

    // Validate ownership
    const { data: session, error: sError } = await supabase
      .from('chat_sessions')
      .select('user_id')
      .eq('id', id)
      .single();
    
    if (sError || !session) return res.status(404).json({ success: false, error: 'Session not found' });
    if (session.user_id !== userId) return res.status(403).json({ success: false, error: 'Access denied' });

    const { data, error } = await supabase
      .from('chat_messages')
      .select('id, role, content, citations, created_at')
      .eq('session_id', id)
      .order('created_at', { ascending: true });

    if (error) throw error;

    res.json({
      success: true,
      data: data.map(m => ({
        id: m.id,
        role: m.role,
        content: m.content,
        citations: m.citations,
        createdAt: m.created_at
      }))
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/chat/sessions/:id
 */
exports.deleteSession = async (req, res, next) => {
  try {
    const userId = req.user.sub || req.user.id;
    const { id } = req.params;

    const { data: session, error: sError } = await supabase
      .from('chat_sessions')
      .select('user_id')
      .eq('id', id)
      .single();
    
    if (sError || !session) return res.status(404).json({ success: false, error: 'Session not found' });
    if (session.user_id !== userId) return res.status(403).json({ success: false, error: 'Access denied' });

    const { error } = await supabase
      .from('chat_sessions')
      .delete()
      .eq('id', id);

    if (error) throw error;

    res.status(204).send();
  } catch (error) {
    next(error);
  }
};
