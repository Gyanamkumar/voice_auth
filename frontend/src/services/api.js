// src/services/api.js
import axios from 'axios';

// Assume your backend server is running on localhost:3001
const API_URL = 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

/* You can also add interceptors here for handling
  auth tokens or global error handling
*/

export default api;