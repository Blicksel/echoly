const API_BASE_URL = 'http://localhost:5001/api';

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  // Get auth token from localStorage
  getAuthToken() {
    return localStorage.getItem('echoly_token');
  }

  // Set auth token in localStorage
  setAuthToken(token) {
    localStorage.setItem('echoly_token', token);
  }

  // Remove auth token from localStorage
  removeAuthToken() {
    localStorage.removeItem('echoly_token');
  }

  // Get auth headers
  getAuthHeaders() {
    const token = this.getAuthToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  // Generic request method
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...this.getAuthHeaders(),
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `HTTP error! status: ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Authentication methods
  async register(userData) {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async login(credentials) {
    const response = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    
    if (response.token) {
      this.setAuthToken(response.token);
    }
    
    return response;
  }

  async sendOTP(email) {
    return this.request('/auth/send-otp', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  async verifyOTP(email, code) {
    const response = await this.request('/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ email, code }),
    });
    
    if (response.token) {
      this.setAuthToken(response.token);
    }
    
    return response;
  }

  async getCurrentUser() {
    return this.request('/auth/me');
  }

  async logout() {
    try {
      await this.request('/auth/logout', { method: 'POST' });
    } finally {
      this.removeAuthToken();
    }
  }

  async changePassword(passwordData) {
    return this.request('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify(passwordData),
    });
  }

  // Creator methods
  async getCreatorDashboard() {
    return this.request('/creator/dashboard');
  }

  async submitContent(formData) {
    // For file uploads, don't set Content-Type header (let browser set it)
    return this.request('/creator/submit-content', {
      method: 'POST',
      headers: {
        ...this.getAuthHeaders(),
      },
      body: formData,
    });
  }

  async getCreatorSubmissions(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = `/creator/submissions${queryString ? `?${queryString}` : ''}`;
    return this.request(endpoint);
  }

  async getCreatorNotifications(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = `/creator/notifications${queryString ? `?${queryString}` : ''}`;
    return this.request(endpoint);
  }

  async markNotificationRead(notificationId) {
    return this.request(`/creator/notifications/${notificationId}/read`, {
      method: 'PUT',
    });
  }

  async getCreatorProfile() {
    return this.request('/creator/profile');
  }

  async updateCreatorProfile(profileData) {
    return this.request('/creator/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });
  }
}

export const apiService = new ApiService();
export default apiService;

