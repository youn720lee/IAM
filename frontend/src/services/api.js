/**
 * API Service
 * Handles all API calls to the backend
 */

const API_BASE_URL = 'http://localhost:8000/api';

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Dataset endpoints
  async getDatasets() {
    return this.request('/datasets');
  }

  async getDataset(id) {
    return this.request(`/datasets/${id}`);
  }

  async createDataset(data) {
    return this.request('/datasets', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateDataset(id, data) {
    return this.request(`/datasets/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteDataset(id) {
    return this.request(`/datasets/${id}`, {
      method: 'DELETE',
    });
  }

  async rescanDataset(id) {
    return this.request(`/datasets/${id}/rescan`, {
      method: 'POST',
    });
  }

  async uploadDatasetImages(id, files) {
    const formData = new FormData();
    files.forEach(file => {
      formData.append('files', file);
    });

    return this.request(`/datasets/${id}/upload`, {
      method: 'POST',
      headers: {}, // Remove Content-Type to let browser set it for FormData
      body: formData,
    });
  }

  async saveDatasetSplits(id, splits) {
    return this.request(`/datasets/${id}/save-splits`, {
      method: 'POST',
      body: JSON.stringify(splits),
    });
  }

  async getDatasetSplits(id) {
    return this.request(`/datasets/${id}/splits`);
  }

  // Project endpoints
  async getProjects() {
    return this.request('/projects');
  }

  async getProject(id) {
    return this.request(`/projects/${id}`);
  }

  async createProject(data) {
    return this.request('/projects', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateProject(id, data) {
    return this.request(`/projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteProject(id) {
    return this.request(`/projects/${id}`, {
      method: 'DELETE',
    });
  }

  // Model endpoints
  async getAvailableModels() {
    return this.request('/models/available');
  }

  async predictImage(file, modelName, confidence = 0.5) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('model_name', modelName);
    formData.append('confidence', confidence);

    return this.request('/models/predict', {
      method: 'POST',
      headers: {}, // Remove Content-Type to let browser set it for FormData
      body: formData,
    });
  }

  async exportModel(projectId, format) {
    return this.request(`/models/export/${projectId}`, {
      method: 'POST',
      body: JSON.stringify({ format }),
    });
  }

  // Training endpoints
  async startTraining(projectId) {
    return this.request(`/training/start/${projectId}`, {
      method: 'POST',
    });
  }

  async stopTraining(projectId) {
    return this.request(`/training/stop/${projectId}`, {
      method: 'POST',
    });
  }

  async stopTraining(projectId) {
    return this.request(`/training/stop/${projectId}`, {
      method: 'POST',
    });
  }

  async getTrainingStatus(projectId) {
    return this.request(`/training/status/${projectId}`);
  }

  async getTrainingLogs(projectId, limit = 100) {
    return this.request(`/training/logs/${projectId}?limit=${limit}`);
  }

  async addTrainingLog(projectId, logData) {
    return this.request(`/training/logs/${projectId}`, {
      method: 'POST',
      body: JSON.stringify(logData),
    });
  }

  async getTrainingMetrics(projectId) {
    return this.request(`/training/metrics/${projectId}`);
  }

  async getLiveMetrics(projectId) {
    return this.request(`/training/live/${projectId}`);
  }

  async pauseTraining(projectId) {
    return this.request(`/training/pause/${projectId}`, {
      method: 'POST',
    });
  }

  async resumeTraining(projectId) {
    return this.request(`/training/resume/${projectId}`, {
      method: 'POST',
    });
  }

  // Utility methods
  async healthCheck() {
    try {
      const response = await fetch(`${this.baseURL}/health`);
      return response.ok;
    } catch (error) {
      return false;
    }
  }

  // WebSocket connection for real-time updates
  connectToTrainingUpdates(projectId, onMessage, onError = null) {
    const wsUrl = `ws://localhost:8000/ws/training/${projectId}`;
    const ws = new WebSocket(wsUrl);

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        onMessage(data);
      } catch (error) {
        console.error('Failed to parse WebSocket message:', error);
      }
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
      if (onError) {
        onError(error);
      }
    };

    ws.onclose = () => {
      console.log('WebSocket connection closed');
    };

    return ws;
  }

  // Polling for live updates (alternative to WebSocket)
  startPolling(projectId, callback, interval = 5000) {
    const poll = async () => {
      try {
        const data = await this.getLiveMetrics(projectId);
        callback(data);
      } catch (error) {
        console.error('Polling error:', error);
      }
    };

    const intervalId = setInterval(poll, interval);
    
    // Initial call
    poll();

    return () => clearInterval(intervalId);
  }
}

// Create and export a singleton instance
const apiService = new ApiService();
export default apiService;
