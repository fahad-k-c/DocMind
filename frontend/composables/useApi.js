export const useApi = () => {
  const authStore = useAuthStore();
  const config = useRuntimeConfig();
  const baseURL = config.public.apiBase;

  const request = async (path, options = {}, isRetry = false) => {
    const url = `${baseURL}${path}`;
    const headers = {
      ...options.headers,
    };

    if (authStore.token) {
      headers['Authorization'] = `Bearer ${authStore.token}`;
    }

    try {
      if (process.dev) {
        console.log(`[API Request] ${options.method || 'GET'} ${path}`, options.body || '');
      }

      const response = await $fetch.raw(url, {
        ...options,
        headers,
      });

      if (process.dev) {
        console.log(`[API Response] ${response.status} ${path}`, response._data);
      }

      return response._data;
    } catch (err) {
      const status = err.response?.status;
      const data = err.response?._data;

      // Handle 401 Unauthorized - Refresh token logic
      if (status === 401 && !isRetry && authStore.refreshTokenValue) {
        try {
          if (process.dev) console.log('[API] Token expired, attempting refresh...');
          await authStore.refreshToken();
          // Retry the original request with new token
          return request(path, options, true);
        } catch (refreshErr) {
          if (process.dev) console.error('[API] Refresh failed, logging out...');
          authStore.clearAuth();
          navigateTo('/auth/login');
          throw refreshErr;
        }
      }

      // Format error for frontend
      let message = data?.error || 'Something went wrong';
      let code = data?.code || (status === 401 ? 'AUTH_UNAUTHORIZED' : 'INTERNAL_SERVER_ERROR');

      if (err.name === 'FetchError' || err.message?.includes('network')) {
        message = 'Unable to connect to the server. Please check your internet connection.';
        code = 'NETWORK_ERROR';
      }

      const error = {
        success: false,
        message,
        code,
        status: status
      };

      if (process.dev) {
        console.error(`[API Error] ${status} ${path}`, error);
      }

      throw error;
    }
  };

  return {
    get: (path, options) => request(path, { ...options, method: 'GET' }),
    post: (path, body, options) => request(path, { ...options, method: 'POST', body }),
    put: (path, body, options) => request(path, { ...options, method: 'PUT', body }),
    delete: (path, options) => request(path, { ...options, method: 'DELETE' }),
    upload: (path, formData, options) => request(path, {
      ...options,
      method: 'POST',
      body: formData,
      // $fetch handles multipart/form-data automatically when body is FormData
    })
  };
};
