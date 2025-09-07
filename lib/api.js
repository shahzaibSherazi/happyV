// API service layer for communicating with backend
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  // Helper method to make HTTP requests
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    // Add auth token if available
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Something went wrong');
      }

      return data;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  // Health check - test if backend is working
  async healthCheck() {
    return this.request('/health');
  }

  // Authentication methods
  async login(email, password) {
    const response = await this.request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    
    // Save token to localStorage
    if (response.token) {
      localStorage.setItem('token', response.token);
      localStorage.setItem('user', JSON.stringify(response.user));
    }
    
    return response;
  }

  async register(userData) {
    const response = await this.request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
    
    // Save token to localStorage
    if (response.token) {
      localStorage.setItem('token', response.token);
      localStorage.setItem('user', JSON.stringify(response.user));
    }
    
    return response;
  }

  async logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }

  async getProfile() {
    return this.request('/api/auth/profile');
  }

  // Data methods
  async getPurchasedOrders(page = 1, limit = 10) {
    return this.request(`/api/data/purchased-orders?page=${page}&limit=${limit}`);
  }

  async getAllPurchasedOrders() {
    return this.request('/api/data/purchased-orders/all');
  }

  async getPurchasedOrder(id) {
    return this.request(`/api/data/purchased-orders/${id}`);
  }

  async createPurchasedOrder(orderData) {
    return this.request('/api/data/purchased-orders', {
      method: 'POST',
      body: JSON.stringify(orderData),
    });
  }

  async updatePurchasedOrder(id, orderData) {
    return this.request(`/api/data/purchased-orders/${id}`, {
      method: 'PUT',
      body: JSON.stringify(orderData),
    });
  }

  async deletePurchasedOrder(id) {
    return this.request(`/api/data/purchased-orders/${id}`, {
      method: 'DELETE',
    });
  }

  // User management methods (admin only)
  async getUsers(page = 1, limit = 10) {
    return this.request(`/api/users?page=${page}&limit=${limit}`);
  }

  async getUser(id) {
    return this.request(`/api/users/${id}`);
  }

  async updateUser(id, userData) {
    return this.request(`/api/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  }

  async deleteUser(id) {
    return this.request(`/api/users/${id}`, {
      method: 'DELETE',
    });
  }

  async changePassword(id, passwordData) {
    return this.request(`/api/users/${id}/password`, {
      method: 'PUT',
      body: JSON.stringify(passwordData),
    });
  }
}

// Create and export a single instance
const apiService = new ApiService();
export default apiService;
