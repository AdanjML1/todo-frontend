export default function Home() {
  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem',
        background: 'linear-gradient(135deg, #0a1628 0%, #1a365d 100%)',
        color: '#e2e8f0',
      }}
    >
      <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>
        Next.js en Azure
      </h1>
      <p style={{ opacity: 0.9, marginBottom: '2rem' }}>
        Desplegado con GitHub Actions y contenedores Docker
      </p>
      <div
        style={{
          display: 'flex',
          gap: '1rem',
          flexWrap: 'wrap',
          justifyContent: 'center',
        }}
      >
        <span
          style={{
            background: 'rgba(255,255,255,0.1)',
            padding: '0.5rem 1rem',
            borderRadius: '8px',
          }}
        >
          Next.js
        </span>
        <span
          style={{
            background: 'rgba(255,255,255,0.1)',
            padding: '0.5rem 1rem',
            borderRadius: '8px',
          }}
        >
          Docker
        </span>
        <span
          style={{
            background: 'rgba(255,255,255,0.1)',
            padding: '0.5rem 1rem',
            borderRadius: '8px',
          }}
        >
          Azure
        </span>
        <span
          style={{
            background: 'rgba(255,255,255,0.1)',
            padding: '0.5rem 1rem',
            borderRadius: '8px',
          }}
        >
          GitHub Actions
        </span>
      </div>
    </main>
  );
}
