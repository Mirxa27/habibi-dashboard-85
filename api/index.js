// Vercel serverless function wrapper for FastAPI backend
const { spawn } = require('child_process');
const path = require('path');

module.exports = async (req, res) => {
  // For Vercel deployment, we would typically deploy the backend separately
  // This is a placeholder that redirects to the actual backend deployment
  
  const backendUrl = process.env.BACKEND_URL || 'https://your-backend.vercel.app';
  
  // Proxy the request to the actual backend
  const fetch = require('node-fetch');
  
  try {
    const url = `${backendUrl}${req.url}`;
    const response = await fetch(url, {
      method: req.method,
      headers: req.headers,
      body: req.method !== 'GET' && req.method !== 'HEAD' ? JSON.stringify(req.body) : undefined
    });
    
    const data = await response.text();
    
    res.status(response.status);
    res.setHeader('Content-Type', response.headers.get('content-type') || 'application/json');
    res.end(data);
  } catch (error) {
    res.status(500).json({ error: 'Backend service unavailable' });
  }
};