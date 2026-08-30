import React, { useState } from 'react'
import './App.css'

export default function App() {
  const [eur, setEur] = useState('')
  const [gbp, setGbp] = useState(0)

  const handleSubmit = (e) => {
    e.preventDefault()

    const conversion = eur * 0.9
    setGbp(conversion)
  }

  return (
    <div id="container">
      <form onSubmit={handleSubmit}>
        <div className="field">
          <label>Eur</label>
          <input type="number" value={eur} onChange={e => setEur(e.target.value)} />
        </div>
        <div className="field">
          <label>Gpb</label>
          <output>{gbp.toFixed(2)}</output>
        </div>
        <div className="field">
          <button>Calculate</button>
        </div>
      </form>
    </div>
  )
}
