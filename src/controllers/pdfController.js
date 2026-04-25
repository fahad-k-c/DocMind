const supabase = require('../config/supabase');
const { v4: uuidv4 } = require('uuid');
const pdfService = require('../services/pdfService');
const embeddingService = require('../services/embeddingService');

/**
 * Async processing for PDF (Fire and forget)
 */
const processPdf = async (pdfId, fileBuffer) => {
  try {
    // 1. Extract Text
    const { text, pageCount } = await pdfService.extractText(fileBuffer);

    // 2. Chunk Text
    const chunks = pdfService.chunkText(text);

    // 3. Generate Embeddings & Insert Chunks
    for (const chunk of chunks) {
      const embedding = await embeddingService.generateEmbedding(chunk.content);
      
      const { error: chunkError } = await supabase
        .from('pdf_chunks')
        .insert({
          pdf_id: pdfId,
          content: chunk.content,
          chunk_index: chunk.chunkIndex,
          page_number: chunk.pageNumber,
          embedding: embedding
        });

      if (chunkError) throw chunkError;
    }

    // 4. Update PDF status
    await supabase
      .from('pdfs')
      .update({ 
        status: 'ready', 
        page_count: pageCount 
      })
      .eq('id', pdfId);

    console.log(`Successfully processed PDF: ${pdfId}`);
  } catch (error) {
    console.error(`Error processing PDF ${pdfId}:`, error.message);
    await supabase
      .from('pdfs')
      .update({ status: 'error' })
      .eq('id', pdfId);
  }
};

/**
 * POST /api/pdfs/upload
 */
exports.uploadPdf = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No file uploaded' });
    }

    const userId = req.user.sub || req.user.id;
    const fileId = uuidv4();
    const fileName = req.file.originalname;
    const storagePath = `${userId}/${fileId}-${fileName}`;

    // 1. Upload to Supabase Storage
    const { data: storageData, error: storageError } = await supabase.storage
      .from('pdfs')
      .upload(storagePath, req.file.buffer, {
        contentType: 'application/pdf',
        cacheControl: '3600'
      });

    if (storageError) throw storageError;

    // 2. Insert record into database
    const { data: pdfData, error: dbError } = await supabase
      .from('pdfs')
      .insert({
        id: fileId,
        user_id: userId,
        filename: fileName,
        storage_path: storagePath,
        file_size: req.file.size,
        status: 'processing'
      })
      .select()
      .single();

    if (dbError) throw dbError;

    // 3. Trigger async processing
    processPdf(pdfData.id, req.file.buffer);

    res.status(201).json({
      success: true,
      data: {
        pdf: {
          id: pdfData.id,
          filename: pdfData.filename,
          status: pdfData.status
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/pdfs
 */
exports.getAllPdfs = async (req, res, next) => {
  try {
    const userId = req.user.sub || req.user.id;
    const { data, error } = await supabase
      .from('pdfs')
      .select('id, filename, file_size, page_count, status, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/pdfs/:id
 */
exports.getPdfById = async (req, res, next) => {
  try {
    const userId = req.user.sub || req.user.id;
    const { id } = req.params;

    const { data, error } = await supabase
      .from('pdfs')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    if (data.user_id !== userId) {
      return res.status(403).json({ success: false, error: 'Access denied' });
    }

    // Generate signed URL
    const { data: urlData, error: urlError } = await supabase.storage
      .from('pdfs')
      .createSignedUrl(data.storage_path, 3600);

    if (urlError) throw urlError;

    res.json({
      success: true,
      data: {
        ...data,
        view_url: urlData.signedUrl
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/pdfs/:id
 */
exports.deletePdf = async (req, res, next) => {
  try {
    const userId = req.user.sub || req.user.id;
    const { id } = req.params;

    // 1. Get storage path first
    const { data, error: fetchError } = await supabase
      .from('pdfs')
      .select('storage_path, user_id')
      .eq('id', id)
      .single();

    if (fetchError) throw fetchError;
    if (data.user_id !== userId) {
      return res.status(403).json({ success: false, error: 'Access denied' });
    }

    // 2. Delete from storage
    await supabase.storage
      .from('pdfs')
      .remove([data.storage_path]);

    // 3. Delete from database (cascades to chunks)
    const { error: deleteError } = await supabase
      .from('pdfs')
      .delete()
      .eq('id', id);

    if (deleteError) throw deleteError;

    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/pdfs/:id/status
 */
exports.getPdfStatus = async (req, res, next) => {
  try {
    const userId = req.user.sub || req.user.id;
    const { id } = req.params;

    const { data, error } = await supabase
      .from('pdfs')
      .select('id, status, user_id')
      .eq('id', id)
      .single();

    if (error) throw error;
    if (data.user_id !== userId) {
      return res.status(403).json({ success: false, error: 'Access denied' });
    }

    res.json({
      success: true,
      data: {
        id: data.id,
        status: data.status
      }
    });
  } catch (error) {
    next(error);
  }
};
