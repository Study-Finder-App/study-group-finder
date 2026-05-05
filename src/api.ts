import axios from 'axios';

// Django Server Address
const BASE_URL = 'http://127.0.0.1:8000/api';

const api = axios.create({
  baseURL: BASE_URL,
});


api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token'); 
  console.log("Interceptor checking for token:", token);
  if (token) {
    config.headers.Authorization = `Token ${token}`;
    console.log("Header set to:", config.headers.Authorization);
  }
  return config;
});

export default api;