'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { clientGames } from '@/games/_registry.client';

export default function Home() {
  const router = useRouter();
  const [code, setCode] = useState('');
  return (
    <main className="home">
      <h1 className="logo">Tavolata</h1>
      <p className="home-lead">{Object.keys(clientGames).length} giochi, una TV e i telefoni di chi c’è. Si gioca da 2 a 16.</p>
      <div className="home-cards">
        <a className="card home-card" href="/tv">
          <span className="home-icon">📺</span>
          <strong>Apri il tavolo</strong>
          <span>Da qui, se questa è la TV o il PC che vedono tutti.</span>
        </a>
        <form
          className="card home-card"
          onSubmit={(e) => {
            e.preventDefault();
            if (code.length === 4) router.push(`/gioca/${code}`);
          }}
        >
          <span className="home-icon">📱</span>
          <strong>Entra con il codice</strong>
          <span>Se sei sul telefono e non riesci a inquadrare il QR.</span>
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4))}
            placeholder="ABCD"
            aria-label="Codice della stanza"
            autoComplete="off"
          />
          <button className="btn" disabled={code.length !== 4}>Entra</button>
        </form>
      </div>
    </main>
  );
}
