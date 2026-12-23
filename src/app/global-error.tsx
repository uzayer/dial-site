'use client'

import { useEffect } from 'react'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  const showDebugDetails = process.env.NODE_ENV !== 'production'

  return (
    <html lang="en">
      <head>
        <title>Application error</title>
      </head>
      <body
        style={{
          margin: 0,
          backgroundColor: '#faf7f2',
          color: '#221d19',
          fontFamily: 'system-ui, -apple-system, sans-serif',
        }}
      >
        <main
          style={{
            margin: '0 auto',
            display: 'flex',
            minHeight: '100vh',
            maxWidth: '48rem',
            flexDirection: 'column',
            alignItems: 'flex-start',
            justifyContent: 'center',
            gap: '1rem',
            padding: '4rem 2rem',
            boxSizing: 'border-box',
          }}
        >
          <p
            style={{
              margin: 0,
              fontSize: '0.875rem',
              fontWeight: 500,
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              color: '#6d625a',
            }}
          >
            Application error
          </p>
          <h1 style={{ margin: 0, fontSize: '1.875rem', fontWeight: 600 }}>
            The app needs a fresh start.
          </h1>
          <p style={{ margin: 0, maxWidth: '42rem', color: '#6d625a', lineHeight: 1.6 }}>
            Try again in a moment. If this keeps happening, an administrator should review the
            server logs.
          </p>
          {showDebugDetails ? (
            <pre
              style={{
                width: '100%',
                overflowX: 'auto',
                borderRadius: '0.5rem',
                backgroundColor: '#efeae2',
                padding: '1rem',
                fontSize: '0.875rem',
                boxSizing: 'border-box',
              }}
            >
              {error.message}
            </pre>
          ) : null}
          <button
            type="button"
            onClick={() => reset()}
            style={{
              cursor: 'pointer',
              border: 'none',
              borderRadius: '0.375rem',
              backgroundColor: '#221d19',
              color: '#faf7f2',
              padding: '0.5rem 1rem',
              fontSize: '0.875rem',
              fontWeight: 500,
            }}
          >
            Retry
          </button>
        </main>
      </body>
    </html>
  )
}
