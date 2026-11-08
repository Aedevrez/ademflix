import { useEffect, useState } from 'react'

type BackendStatus = 'checking' | 'UP' | 'DOWN'

function App() {
  const [status, setStatus] = useState<BackendStatus>('checking')

  useEffect(() => {
    const controller = new AbortController()

    fetch('/actuator/health', { signal: controller.signal })
      .then((response) => response.json())
      .then((body: { status: string }) => setStatus(body.status === 'UP' ? 'UP' : 'DOWN'))
      .catch(() => {
        // An unreachable backend or a non-JSON reply both mean "not healthy".
        // An abort is us leaving the page, not an outage.
        if (!controller.signal.aborted) setStatus('DOWN')
      })

    return () => controller.abort()
  }, [])

  return (
    <main>
      <h1>AdemFlix</h1>
      <p>Backend: {status === 'checking' ? 'checking…' : status}</p>
    </main>
  )
}

export default App
