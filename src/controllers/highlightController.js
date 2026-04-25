const supabase = require('../config/supabase');

/**
 * Validation helper for highlight position
 */
const isValidPosition = (pos) => {
  if (!pos || typeof pos !== 'object') return false;
  const { x, y, width, height } = pos;
  return [x, y, width, height].every(val => typeof val === 'number' && val >= 0 && val <= 100);
};

/**
 * POST /api/highlights
 */
exports.createHighlight = async (req, res, next) => {
  try {
    const { pdfId, messageId, pageNumber, position, color, note } = req.body;
    const userId = req.user.sub || req.user.id;

    // 1. Validation
    if (!pdfId || !pageNumber || !position) {
      return res.status(400).json({ success: false, error: 'pdfId, pageNumber, and position are required' });
    }
    if (pageNumber <= 0) {
      return res.status(400).json({ success: false, error: 'pageNumber must be greater than 0' });
    }
    if (!isValidPosition(position)) {
      return res.status(400).json({ success: false, error: 'Position values must be between 0 and 100' });
    }

    // 2. Check PDF ownership
    const { data: pdf, error: pdfError } = await supabase
      .from('pdfs')
      .select('id, user_id')
      .eq('id', pdfId)
      .single();

    if (pdfError || !pdf) return res.status(404).json({ success: false, error: 'PDF not found' });
    if (pdf.user_id !== userId) return res.status(403).json({ success: false, error: 'Access denied' });

    // 3. Insert highlight
    const { data, error } = await supabase
      .from('highlights')
      .insert({
        user_id: userId,
        pdf_id: pdfId,
        message_id: messageId || null,
        page_number: pageNumber,
        position: position,
        color: color || '#F59E0B',
        note: note || null
      })
      .select()
      .single();

    if (error) throw error;

    res.status(201).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/highlights
 */
exports.getHighlights = async (req, res, next) => {
  try {
    const { pdfId, pageNumber } = req.query;
    const userId = req.user.sub || req.user.id;

    if (!pdfId) {
      return res.status(400).json({ success: false, error: 'pdfId is required' });
    }

    let query = supabase
      .from('highlights')
      .select('*')
      .eq('pdf_id', pdfId)
      .eq('user_id', userId)
      .order('page_number', { ascending: true })
      .order('position->y', { ascending: true });

    if (pageNumber) {
      query = query.eq('page_number', parseInt(pageNumber));
    }

    const { data, error } = await query;
    if (error) throw error;

    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/highlights/:id
 */
exports.updateHighlight = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { color, note } = req.body;
    const userId = req.user.sub || req.user.id;

    // 1. Validate ownership
    const { data: highlight, error: fetchError } = await supabase
      .from('highlights')
      .select('user_id')
      .eq('id', id)
      .single();

    if (fetchError || !highlight) return res.status(404).json({ success: false, error: 'Highlight not found' });
    if (highlight.user_id !== userId) return res.status(403).json({ success: false, error: 'Access denied' });

    // 2. Update
    const updateData = {};
    if (color !== undefined) updateData.color = color;
    if (note !== undefined) updateData.note = note;

    const { data, error } = await supabase
      .from('highlights')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/highlights/:id
 */
exports.deleteHighlight = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.sub || req.user.id;

    // 1. Validate ownership
    const { data: highlight, error: fetchError } = await supabase
      .from('highlights')
      .select('user_id')
      .eq('id', id)
      .single();

    if (fetchError || !highlight) return res.status(404).json({ success: false, error: 'Highlight not found' });
    if (highlight.user_id !== userId) return res.status(403).json({ success: false, error: 'Access denied' });

    // 2. Delete
    const { error } = await supabase
      .from('highlights')
      .delete()
      .eq('id', id);

    if (error) throw error;

    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/highlights/batch
 */
exports.createBatchHighlights = async (req, res, next) => {
  try {
    const { highlights } = req.body;
    const userId = req.user.sub || req.user.id;

    if (!Array.isArray(highlights) || highlights.length === 0) {
      return res.status(400).json({ success: false, error: 'Highlights array is required' });
    }

    // For batch operations in Supabase, we can just insert the array.
    // However, we should validate the first one's pdfId and assume all belong to the same PDF/user
    // or validate each one (safer but slower).
    
    const validatedHighlights = [];
    const errors = [];

    // Basic validation and formatting
    for (const h of highlights) {
      if (!h.pdfId || !h.pageNumber || !isValidPosition(h.position)) {
        errors.push({ highlight: h, error: 'Invalid data' });
        continue;
      }
      
      validatedHighlights.push({
        user_id: userId,
        pdf_id: h.pdfId,
        message_id: h.messageId || null,
        page_number: h.pageNumber,
        position: h.position,
        color: h.color || '#F59E0B',
        note: h.note || null
      });
    }

    if (validatedHighlights.length === 0) {
      return res.status(400).json({ success: false, error: 'No valid highlights to create', errors });
    }

    // Insert all
    const { data, error } = await supabase
      .from('highlights')
      .insert(validatedHighlights)
      .select();

    if (error) throw error;

    res.status(201).json({
      success: true,
      data: {
        created: data,
        errors: errors
      }
    });
  } catch (error) {
    next(error);
  }
};
