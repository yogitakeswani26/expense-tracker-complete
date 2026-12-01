import { useState } from 'react'

function App() {
  const [count, setCount] = useState(0)

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-blue-50">
      <header className="bg-white shadow">
        <nav className="max-w-7xl mx-auto px-4 py-4">
          <h1 className="text-3xl font-bold text-teal-600">Expense Tracker</h1>
        </nav>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow p-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">Welcome</h2>
          <p className="text-gray-600 mb-6">
            Your expense tracker application is loading. Please wait...
          </p>
          <p className="text-sm text-gray-500">
            Backend: <a href="https://expense-tracker-backend-2c6u.onrender.com/health" className="text-teal-600 hover:underline">Check Status</a>
          </p>
        </div>
      </main>
    </div>
  )
}

export default App
