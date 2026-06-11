import { useState, useEffect, useRef } from 'react'

export function useSSE(url) {
  const [state, setState] = useState(null)
  const [connected, setConnected] = useState(false)
  const esRef = useRef(null)

  useEffect(() => {
    function connect() {
      const es = new EventSource(url)
      esRef.current = es

      es.onopen = () => setConnected(true)

      es.onmessage = e => {
        try { setState(JSON.parse(e.data)) } catch {}
      }

      es.onerror = () => {
        setConnected(false)
        es.close()
        setTimeout(connect, 3000)
      }
    }

    connect()
    return () => esRef.current?.close()
  }, [url])

  return { state, connected }
}
