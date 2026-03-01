import axios from 'axios';

// Base Axios instance
// Update this baseURL if your backend runs on a different port during development
const api = axios.create({
    baseURL: 'http://127.0.0.1:5000/api',
    headers: {
        'Content-Type': 'application/json'
    },
    timeout: 30000  // 30 second timeout for complex aggregations
});

export default api;
