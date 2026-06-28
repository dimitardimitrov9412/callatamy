import React from 'react'
import ReactDOM from 'react-dom/client' // ЕТО ТОЗИ РЕД СЕ Е ИЗТРИЛ
import App from './App.jsx'

// Новите стилове, които пренасяме от темплейта
import './assets/css/bootstrap.min.css'
import './assets/css/animate.css'
import './assets/css/lineicons.css'
import './assets/css/main.css'

// Стартиране на приложението
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)