import React, { useState } from 'react'
import CourierTable from './components/CourierTable'

import logo from './images/logo-fps.webp'; // adapte le nom si besoin




function formatNumber(n, length = 4) {
  return String(n).padStart(length, '0')
}

export default function App() {
  const [courriers, setCourriers] = useState([])

  function addCourrier({ objet, expediteur }) {
    const nextId = courriers.length + 1
    const now = new Date()
    const arNumber = `FPS A/R N°${formatNumber(nextId)}`
    const newCourrier = {
      id: nextId,
      arNumber,
      createdAt: now.toISOString(),
      objet,
      expediteur,
      // étapes
      dgSortieDate: '',
      dgaSortieDate: '',
      orienteA: '',
      remiseDateHeure: '',
      retourDateHeure: '',
      ampliation: '',
      sortieNumber: '',
      sortieDate: ''
    }
    setCourriers(prev => [newCourrier, ...prev])
  }

  function updateCourrier(id, changes) {
    setCourriers(prev => prev.map(c => (c.id === id ? { ...c, ...changes } : c)))
  }

  function removeCourrier(id) {
    setCourriers(prev => prev.filter(c => c.id !== id))
  }

  return (
    <div className="app">
      <header>
        <img src={logo} alt="Logo" className="logo" />
        <h1>eGCFPS — Gestion des courriers</h1>
      </header>

      <main>
        <section className="left">
          <h2>Réception</h2>
          <ReceptionForm onAdd={addCourrier} />
        </section>

        <section className="right">
          <h2>Tableau de suivi</h2>
          <CourierTable
            courriers={courriers}
            onUpdate={updateCourrier}
            onRemove={removeCourrier}
          />
        </section>
      </main>

      <footer>
        <div className="rdc-flag-line"><span /></div> {/* Ligne décorative */}
        <small>© eGCFPS — application de suivi des courriers</small>
      </footer>
    </div>
  )
}

function ReceptionForm({ onAdd }) {
  const [objet, setObjet] = useState('')
  const [expediteur, setExpediteur] = useState('')

  function submit(e) {
    e.preventDefault()
    if (!objet.trim() && !expediteur.trim()) return alert('Objet ou expéditeur requis')
    onAdd({ objet: objet.trim(), expediteur: expediteur.trim() })
    setObjet('')
    setExpediteur('')
  }

  return (
    <form className="form" onSubmit={submit}>
      <label>
        Objet
        <input value={objet} onChange={e => setObjet(e.target.value)} placeholder="Objet de la lettre" />
      </label>

      <label>
        Expéditeur
        <input value={expediteur} onChange={e => setExpediteur(e.target.value)} placeholder="Expéditeur" />
      </label>

      <div className="form-actions">
        <button type="submit">Recevoir et attribuer numéro</button>
      </div>
    </form>
  )
}
