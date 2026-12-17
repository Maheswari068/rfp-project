
import { useEffect, useState } from 'react'

function App() {
  const [status, setStatus] = useState('Checking...')

  useEffect(() => {
    fetch('http://localhost:8000/health')
      .then((response) => {
        if (!response.ok) {
          throw new Error('Backend error')
        }
        return response.json()
      })
      .then((data) => setStatus(data.status))
      .catch(() => setStatus('Backend is down'))
  }, [])

  return (
    <div>
      <h1>RFP Management System</h1>
      <p>Backend Status: {status}</p>
    </div>
  )
}

export default App
