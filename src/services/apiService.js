import axios from 'axios';

class ApiService {
  constructor() {
    this.baseURL = import.meta.env?.VITE_API_BASE_URL || 'http://localhost:3000/api';
    this.client = axios?.create({
      baseURL: this.baseURL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json'
      }
    });

    // Request interceptor for authentication
    this.client?.interceptors?.request?.use(
      (config) => {
        const token = this.getAuthToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor for error handling
    this.client?.interceptors?.response?.use(
      (response) => response,
      (error) => {
        console.error('API Error:', error?.response?.data || error?.message);
        
        if (error?.response?.status === 401) {
          // Handle authentication errors
          this.handleAuthError();
        }
        
        return Promise.reject(error);
      }
    );
  }

  getAuthToken() {
    // Get token from localStorage or your auth service
    return localStorage.getItem('authToken') || null;
  }

  handleAuthError() {
    // Handle authentication errors (redirect to login, etc.)
    localStorage.removeItem('authToken');
    window.location.href = '/login';
  }

  // Call Management APIs
  async getActiveCalls() {
    try {
      const response = await this.client?.get('/calls/active');
      return response?.data;
    } catch (error) {
      console.error('Failed to fetch active calls:', error);
      throw error;
    }
  }

  async getCallDetails(callId) {
    try {
      const response = await this.client?.get(`/calls/${callId}`);
      return response?.data;
    } catch (error) {
      console.error(`Failed to fetch call details for ${callId}:`, error);
      throw error;
    }
  }

  async getCallTranscript(callId) {
    try {
      const response = await this.client?.get(`/calls/${callId}/transcript`);
      return response?.data;
    } catch (error) {
      console.error(`Failed to fetch transcript for ${callId}:`, error);
      throw error;
    }
  }

  async initiateCall(callData) {
    try {
      const response = await this.client?.post('/calls/initiate', callData);
      return response?.data;
    } catch (error) {
      console.error('Failed to initiate call:', error);
      throw error;
    }
  }

  async endCall(callId) {
    try {
      const response = await this.client?.post(`/calls/${callId}/end`);
      return response?.data;
    } catch (error) {
      console.error(`Failed to end call ${callId}:`, error);
      throw error;
    }
  }

  // Metrics APIs
  async getRealTimeMetrics() {
    try {
      const response = await this.client?.get('/metrics/realtime');
      return response?.data;
    } catch (error) {
      console.error('Failed to fetch real-time metrics:', error);
      throw error;
    }
  }

  async getDashboardMetrics(timeRange = '24h') {
    try {
      const response = await this.client?.get(`/metrics/dashboard?range=${timeRange}`);
      return response?.data;
    } catch (error) {
      console.error('Failed to fetch dashboard metrics:', error);
      throw error;
    }
  }

  async getPerformanceChartData(period = 'hour', limit = 24) {
    try {
      const response = await this.client?.get(`/metrics/performance?period=${period}&limit=${limit}`);
      return response?.data;
    } catch (error) {
      console.error('Failed to fetch performance chart data:', error);
      throw error;
    }
  }

  // Lead Management APIs
  async getQualifiedLeads(filters = {}) {
    try {
      const params = new URLSearchParams(filters);
      const response = await this.client?.get(`/leads/qualified?${params}`);
      return response?.data;
    } catch (error) {
      console.error('Failed to fetch qualified leads:', error);
      throw error;
    }
  }

  async getRecentLeads(limit = 10) {
    try {
      const response = await this.client?.get(`/leads/recent?limit=${limit}`);
      return response?.data;
    } catch (error) {
      console.error('Failed to fetch recent leads:', error);
      throw error;
    }
  }

  async updateLeadStatus(leadId, status) {
    try {
      const response = await this.client?.patch(`/leads/${leadId}/status`, { status });
      return response?.data;
    } catch (error) {
      console.error(`Failed to update lead status for ${leadId}:`, error);
      throw error;
    }
  }

  // AI Agent APIs
  async getAgentPerformance() {
    try {
      const response = await this.client?.get('/agent/performance');
      return response?.data;
    } catch (error) {
      console.error('Failed to fetch agent performance:', error);
      throw error;
    }
  }

  async updateAgentSettings(settings) {
    try {
      const response = await this.client?.put('/agent/settings', settings);
      return response?.data;
    } catch (error) {
      console.error('Failed to update agent settings:', error);
      throw error;
    }
  }

  // System Health APIs
  async getSystemHealth() {
    try {
      const response = await this.client?.get('/system/health');
      return response?.data;
    } catch (error) {
      console.error('Failed to fetch system health:', error);
      throw error;
    }
  }

  async exportData(type, dateRange) {
    try {
      const response = await this.client?.post('/export', {
        type,
        dateRange
      }, {
        responseType: 'blob'
      });
      return response?.data;
    } catch (error) {
      console.error('Failed to export data:', error);
      throw error;
    }
  }
}

// Create singleton instance
const apiService = new ApiService();

export default apiService;