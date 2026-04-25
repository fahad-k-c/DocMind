const supabase = require('../config/supabase');

/**
 * Simple validation helper
 * @param {Object} data - Data to validate
 * @param {Object} rules - Rules for validation
 * @returns {String|null} - Error message or null if valid
 */
const validate = (data, rules) => {
  for (const field in rules) {
    const value = data[field];
    const rule = rules[field];

    if (rule.required && (value === undefined || value === null || value === '')) {
      return `${field} is required`;
    }

    if (value) {
      if (rule.min && value.length < rule.min) {
        return `${field} must be at least ${rule.min} characters`;
      }
      if (rule.isEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        return `Invalid email format`;
      }
    }
  }
  return null;
};

/**
 * POST /api/auth/signup
 */
exports.signup = async (req, res, next) => {
  try {
    const { email, password, fullName } = req.body;

    // Validation
    const validationError = validate(
      { email, password, fullName },
      {
        email: { required: true, isEmail: true },
        password: { required: true, min: 8 },
        fullName: { required: true }
      }
    );

    if (validationError) {
      return res.status(400).json({ 
        success: false, 
        error: validationError,
        code: 'VALIDATION_ERROR'
      });
    }

    // 1. Sign up with Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName }
      }
    });

    if (authError) {
      if (authError.message.includes('already registered')) {
        return res.status(409).json({ 
          success: false, 
          error: 'Email already exists',
          code: 'AUTH_EMAIL_EXISTS'
        });
      }
      throw authError;
    }

    if (!authData.user) {
      throw new Error('User creation failed');
    }

    // 2. Insert into public.users table
    const { data: userData, error: dbError } = await supabase
      .from('users')
      .insert([
        {
          id: authData.user.id,
          email: authData.user.email,
          full_name: fullName
        }
      ])
      .select()
      .single();

    if (dbError) throw dbError;

    res.status(201).json({
      success: true,
      data: {
        user: {
          id: userData.id,
          email: userData.email,
          fullName: userData.full_name
        },
        token: authData.session?.access_token,
        refreshToken: authData.session?.refresh_token
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/login
 */
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const validationError = validate(
      { email, password },
      {
        email: { required: true, isEmail: true },
        password: { required: true }
      }
    );

    if (validationError) {
      return res.status(400).json({ success: false, error: validationError });
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      if (error.status === 400 || error.status === 401) {
        return res.status(401).json({ success: false, error: 'Invalid credentials' });
      }
      throw error;
    }

    // Fetch user details from public.users
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('id', data.user.id)
      .single();

    if (userError) {
        if (userError.code === 'PGRST116') {
            return res.status(404).json({ success: false, error: 'User record not found' });
        }
        throw userError;
    }

    res.json({
      success: true,
      data: {
        user: {
          id: userData.id,
          email: userData.email,
          fullName: userData.full_name,
          avatarUrl: userData.avatar_url
        },
        token: data.session.access_token,
        refreshToken: data.session.refresh_token
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/logout
 */
exports.logout = async (req, res, next) => {
  try {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;

    res.json({
      success: true,
      data: { message: 'Logged out successfully' }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/refresh
 */
exports.refresh = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({ success: false, error: 'Refresh token is required' });
    }

    const { data, error } = await supabase.auth.refreshSession({
      refresh_token: refreshToken
    });

    if (error) {
      return res.status(401).json({ success: false, error: 'Invalid or expired refresh token' });
    }

    res.json({
      success: true,
      data: {
        token: data.session.access_token,
        refreshToken: data.session.refresh_token
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/auth/me
 */
exports.me = async (req, res, next) => {
  try {
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('id, email, full_name, avatar_url, created_at')
      .eq('id', req.user.sub || req.user.id) // Supabase JWT uses 'sub' for user ID
      .single();

    if (userError) throw userError;

    res.json({
      success: true,
      data: {
        id: userData.id,
        email: userData.email,
        fullName: userData.full_name,
        avatarUrl: userData.avatar_url,
        createdAt: userData.created_at
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/forgot-password
 */
exports.forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ success: false, error: 'Valid email is required' });
    }

    const { error } = await supabase.auth.resetPasswordForEmail(email);
    
    // Always return 200 for security
    res.json({
      success: true,
      data: { message: 'If that email exists, a reset link was sent' }
    });
  } catch (error) {
    next(error);
  }
};
