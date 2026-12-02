import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

// Cache bust: 2026-12-02 13:02
console.log('🚀 App version: v1.final')

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
