const Auth = {
  KEY: 'nordeste_pop_token',
  USER_KEY: 'nordeste_pop_user',

  login: async (username, password) => {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });

      const data = await response.json();

      if (!response.ok) {
        return { success: false, error: data.error };
      }

      localStorage.setItem(Auth.KEY, data.token);
      localStorage.setItem(Auth.USER_KEY, JSON.stringify(data.user));
      
      return { success: true, user: data.user };
    } catch (e) {
      return { success: false, error: 'Erro de conexão' };
    }
  },

  logout: () => {
    localStorage.removeItem(Auth.KEY);
    localStorage.removeItem(Auth.USER_KEY);
    window.location.href = 'login.html';
  },

  getToken: () => {
    return localStorage.getItem(Auth.KEY);
  },

  getUser: () => {
    const userStr = localStorage.getItem(Auth.USER_KEY);
    return userStr ? JSON.parse(userStr) : null;
  },

  checkLogin: async () => {
    const token = Auth.getToken();
    const user = Auth.getUser();
    
    if (!token || !user) {
      Auth.logout();
      return null;
    }

    try {
      const response = await fetch('/api/auth/verify', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!response.ok) {
        Auth.logout();
        return null;
      }

      return user;
    } catch (e) {
      Auth.logout();
      return null;
    }
  },

  isAdmin: () => {
    const user = Auth.getUser();
    return user && user.role === 'admin';
  },

  getAuthHeader: () => {
    const token = Auth.getToken();
    return token ? { 'Authorization': `Bearer ${token}` } : {};
  }
};

// Helper para API - Global
window.api = {
  async get(url) {
    const res = await fetch(url, {
      headers: { ...Auth.getAuthHeader() }
    });
    return res.json();
  },

  async post(url, data, isFormData = false) {
    const headers = { ...Auth.getAuthHeader() };
    if (!isFormData) {
      headers['Content-Type'] = 'application/json';
    }

    const res = await fetch(url, {
      method: 'POST',
      headers,
      body: isFormData ? data : JSON.stringify(data)
    });
    return res.json();
  },

  async put(url, data) {
    const res = await fetch(url, {
      method: 'PUT',
      headers: {
        ...Auth.getAuthHeader(),
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async delete(url) {
    const res = await fetch(url, {
      method: 'DELETE',
      headers: { ...Auth.getAuthHeader() }
    });
    return res.json();
  }
};
