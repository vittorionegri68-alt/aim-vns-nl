// DigitalSuite.jsx: AI'm by VNS NL
// Blocco di richiamo al catalogo /digital-suite

const prodotti = [
  { nome: 'Site Generator', stato: 'Beta, op uitnodiging', beta: true,
    desc: 'Op maat, zonder template: je beantwoordt de vragen over je bedrijf en de site wordt gebouwd op wat jij aangeeft.' },
  { nome: 'Landingspagina voor Instagram', stato: 'Binnenkort beschikbaar', beta: false,
    desc: 'De pagina achter de link in bio, gemaakt om aanvragen en boekingen te verzamelen.' },
  { nome: 'AI-zichtbaarheidsanalyse', stato: 'Binnenkort beschikbaar', beta: false,
    desc: 'Het rapport dat zegt of ChatGPT, Perplexity en Gemini jouw bedrijf vinden, en wat er ontbreekt.' },
  { nome: 'VNS fotorestauratie', stato: 'Binnenkort beschikbaar', beta: false,
    desc: 'Herstel van beschadigde analoge foto\u2019s met de standaard van een afdruk uit die tijd.' },
]

export default function DigitalSuite() {
  return (
    <section
      id="digital-suite"
      style={{
        background: '#080808',
        padding: 'clamp(64px,8vw,120px) 0',
        borderTop: '1px solid #141414',
      }}
    >
      <div style={{ maxWidth: '1440px', margin: '0 auto', padding: '0 clamp(24px,4vw,64px)' }}>

        {/* Header sezione */}
        <div style={{ display: 'flex', justifyContent: 'space-between',
          alignItems: 'center', marginBottom: 'clamp(40px,5vw,64px)' }}>
          <div style={{ fontFamily: "'Inter', sans-serif", fontWeight: 700,
            fontSize: '10px', letterSpacing: '0.3em', textTransform: 'uppercase',
            color: '#A0782A' }}>Digital Suite</div>
          <div style={{ height: '1px', flex: 1, background: '#141414', margin: '0 1.5rem' }} />
          <div style={{ fontFamily: "'Inter', sans-serif", fontSize: '10px',
            color: '#222', letterSpacing: '0.15em' }}>01 - 04</div>
        </div>

        <h2 style={{
          fontFamily: "'Oswald', sans-serif", fontWeight: 700,
          fontSize: 'clamp(30px,4.6vw,52px)', lineHeight: 1.08,
          textTransform: 'uppercase', color: '#ffffff', marginBottom: '20px',
          maxWidth: '760px',
        }}>De tools die we gebruiken, nu ook voor jou</h2>

        <p style={{
          fontFamily: "'Inter', sans-serif", fontSize: 'clamp(15px,1.3vw,18px)',
          lineHeight: 1.7, color: '#AAAAAA', maxWidth: '680px',
          marginBottom: 'clamp(40px,5vw,56px)',
        }}>
          Vier producten met hetzelfde doel: een bedrijf leesbaar maken voor wie het zoekt,
          mensen en AI-assistenten. E&eacute;n is al te proberen op uitnodiging, de andere komen binnenkort.
        </p>

        <div className="suite-griglia" style={{
          display: 'grid', gridTemplateColumns: 'repeat(3,1fr)',
          gap: '1px', background: '#141414',
        }}>
          {prodotti.map(p => (
            <div key={p.nome} style={{
              background: '#0a0a0a',
              padding: 'clamp(28px,3vw,48px) clamp(20px,2.5vw,36px)',
            }}>
              <span style={{
                display: 'inline-block',
                fontFamily: "'Inter', sans-serif", fontWeight: 700, fontSize: '10px',
                letterSpacing: '0.16em', textTransform: 'uppercase',
                padding: '5px 10px', marginBottom: '24px',
                color: p.beta ? '#080808' : '#777',
                background: p.beta ? '#A0782A' : 'transparent',
                border: p.beta ? '1px solid #A0782A' : '1px solid #262626',
              }}>{p.stato}</span>
              <h3 style={{
                fontFamily: "'Oswald', sans-serif", fontWeight: 700,
                fontSize: 'clamp(24px,2vw,32px)', lineHeight: 1.05,
                textTransform: 'uppercase', color: '#ffffff', marginBottom: '1rem',
              }}>{p.nome}</h3>
              <div style={{ width: '24px', height: '1px', background: '#1A1A1A', marginBottom: '1rem' }} />
              <p style={{
                fontFamily: "'Inter', sans-serif", fontSize: 'clamp(13px,1vw,15px)',
                lineHeight: 1.7, color: '#AAAAAA',
              }}>{p.desc}</p>
            </div>
          ))}

          <div className="suite-cta" style={{
            background: '#0a0a0a',
            padding: 'clamp(28px,3vw,48px) clamp(20px,2.5vw,36px)',
            gridColumn: 'span 2',
            display: 'flex', flexDirection: 'column', justifyContent: 'center',
            alignItems: 'flex-start',
          }}>
            <p style={{
              fontFamily: "'Inter', sans-serif", fontSize: 'clamp(13px,1vw,15px)',
              lineHeight: 1.7, color: '#AAAAAA', marginBottom: '24px', maxWidth: '420px',
            }}>
              In de catalogus staat van elke tool de echte stand van zaken, voorbeelden van gedaan werk
              en hoe je de beta kunt proberen.
            </p>
            <a href="/digital-suite" style={{
              display: 'inline-block',
              fontFamily: "'Inter', sans-serif", fontWeight: 700, fontSize: '11px',
              letterSpacing: '0.14em', textTransform: 'uppercase',
              color: '#080808', background: '#A0782A',
              padding: '15px 30px', textDecoration: 'none', transition: 'opacity 0.2s',
            }}
            onMouseEnter={e => e.currentTarget.style.opacity = '0.85'}
            onMouseLeave={e => e.currentTarget.style.opacity = '1'}
            >Open de Digital Suite</a>
          </div>
        </div>

      </div>

      <style>{`
        @media (max-width: 980px) {
          .suite-griglia { grid-template-columns: 1fr 1fr !important; }
          .suite-cta { grid-column: span 2 !important; }
        }
        @media (max-width: 680px) {
          .suite-griglia { grid-template-columns: 1fr !important; }
          .suite-cta { grid-column: span 1 !important; }
        }
      `}</style>
    </section>
  )
}
