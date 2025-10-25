import apiClient from './api';

export const voiceAuthAPI = {
  /**
   * Health check endpoint
   * @returns {Promise} API health status
   */
  async healthCheck() {
    try {
      const response = await apiClient.get('/api/health');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.detail || 'Health check failed');
    }
  },

  /**
   * Enroll a new user with voice sample
   * @param {string} userId - Unique user identifier
   * @param {File} audioFile - Audio file (WAV, MP3, etc.)
   * @returns {Promise} Enrollment result
   */
  async enrollUser(userId, audioFile) {
    try {
      const formData = new FormData();
      formData.append('user_id', userId);
      formData.append('file', audioFile);

      const response = await apiClient.post('/api/auth/enroll', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.detail || 'Enrollment failed');
    }
  },

  /**
   * Verify user voice
   * @param {string} userId - User identifier to verify
   * @param {File} audioFile - Audio file to verify
   * @returns {Promise} Verification result with decision, similarity, and spoof probability
   */
  async verifyUser(userId, audioFile) {
    try {
      const formData = new FormData();
      formData.append('user_id', userId);
      formData.append('file', audioFile);

      const response = await apiClient.post('/api/auth/verify', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.detail || 'Verification failed');
    }
  },

  /**
   * Log alert to backend
   * @param {string} userId - User ID
   * @param {string} alertType - Type of alert (e.g., "spoof_detected", "failed_verification")
   * @param {string} message - Optional message
   * @returns {Promise} Alert log result
   */
  async logAlert(userId, alertType, message = null) {
    try {
      const formData = new FormData();
      formData.append('user_id', userId);
      formData.append('alert_type', alertType);
      if (message) {
        formData.append('message', message);
      }

      const response = await apiClient.post('/api/alerts', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.detail || 'Failed to log alert');
    }
  },

  /**
   * Train models (admin function)
   * @returns {Promise} Training result
   */
  async trainModels() {
    try {
      const response = await apiClient.post('/train');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.detail || 'Training failed');
    }
  },
};

export default voiceAuthAPI;