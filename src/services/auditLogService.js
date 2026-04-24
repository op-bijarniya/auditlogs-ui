import axios from 'axios';

const API_BASE_URL = 'https://localhost:7001/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  httpsAgent: {
    rejectUnauthorized: false // For development only
  }
});

export const auditLogService = {
  getAuditLogs: async (filters = {}) => {
    try {
      const { pageNumber = 1, pageSize = 10, userId, action, entityType, startDate, endDate } = filters;
      
      const params = new URLSearchParams();
      params.append('pageNumber', pageNumber);
      params.append('pageSize', pageSize);
      
      if (userId) params.append('userId', userId);
      if (action) params.append('action', action);
      if (entityType) params.append('entityType', entityType);
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);
      
      const response = await apiClient.get(`/auditlogs?${params.toString()}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching audit logs:', error);
      throw error;
    }
  },

  getAuditLogById: async (id) => {
    try {
      const response = await apiClient.get(`/auditlogs/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching audit log:', error);
      throw error;
    }
  },

  getAuditLogsByUser: async (userId) => {
    try {
      const response = await apiClient.get(`/auditlogs/user/${userId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching user audit logs:', error);
      throw error;
    }
  }
};

export default apiClient;
