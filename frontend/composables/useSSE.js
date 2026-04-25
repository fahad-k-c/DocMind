export const useSSE = () => {
  const authStore = useAuthStore()
  let abortController = null

  const streamResponse = async (url, body, onToken, onComplete, onError) => {
    abortController = new AbortController()
    let attempts = 0
    const maxAttempts = 3

    const connect = async () => {
      try {
        const response = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${authStore.token}`,
            'Accept': 'text/event-stream'
          },
          body: JSON.stringify(body),
          signal: abortController.signal
        })

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}))
          throw new Error(errorData.error || `HTTP error! status: ${response.status}`)
        }

        const reader = response.body.getReader()
        const decoder = new TextDecoder()
        let buffer = ''

        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          buffer += decoder.decode(value, { stream: true })
          const chunks = buffer.split('\n\n')
          buffer = chunks.pop()

          for (const chunk of chunks) {
            const line = chunk.trim()
            if (!line || !line.startsWith('data: ')) continue

            try {
              const data = JSON.parse(line.replace('data: ', ''))
              
              if (data.token) {
                onToken(data.token)
              } else if (data.done) {
                onComplete({
                  messageId: data.messageId,
                  citations: data.citations,
                  sessionId: data.sessionId
                })
                return
              } else if (data.error) {
                throw new Error(data.error)
              }
            } catch (e) {
              console.error('Error parsing SSE data:', e, line)
            }
          }
        }
      } catch (err) {
        if (err.name === 'AbortError') return

        console.error('SSE Stream Error:', err)
        if (attempts < maxAttempts) {
          attempts++
          const delay = Math.pow(2, attempts) * 1000
          console.log(`Retrying SSE connection in ${delay}ms... (Attempt ${attempts}/${maxAttempts})`)
          setTimeout(connect, delay)
        } else {
          onError(err)
        }
      }
    }

    await connect()
  }

  const cleanup = () => {
    if (abortController) {
      abortController.abort()
      abortController = null
    }
  }

  onUnmounted(() => {
    cleanup()
  })

  return {
    streamResponse,
    cleanup
  }
}
