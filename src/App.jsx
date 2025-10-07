// App.jsx
import React, { useState, useEffect } from 'react'
import CourierTable from './components/CourierTable'
import QRCode from 'react-qr-code'

import { db } from './firebase'
import { collection, addDoc, onSnapshot, updateDoc, doc, deleteDoc } from "firebase/firestore"

import logo from './images/logo-fps.webp'

// === Fonction utilitaire ===
function formatNumber(n, length = 4) {
  return String(n).padStart(length, '0')
}

export default function App() {
  const [courriers, setCourriers] = useState([])
  const [qrCourrier, setQrCourrier] = useState(null)
  const [user, setUser] = useState(null) // ✅ état login

  // ✅ Charger les courriers depuis Firestore en temps réel
  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "courriers"), (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
      setCourriers(data)
    })
    return () => unsubscribe()
  }, [])

  // ✅ Ajouter un courrier dans Firestore
  async function addCourrier({ arNumber, nombreAnx, objet, expediteur }) {
    try {
      const now = new Date()
      await addDoc(collection(db, "courriers"), {
        arNumber,
        createdAt: now.toISOString(),
        objet,
        expediteur,
        nombreAnx,
        dgSortieDate: '',
        dgaSortieDate: '',
        orienteA: '',
        remiseDateHeure: '',
        retourDateHeure: '',
        ampliation: '',
        sortieNumber: '',
        sortieDate: ''
      })
    } catch (e) {
      console.error("Erreur ajout courrier :", e)
    }
  }

  // ✅ Mettre à jour un courrier dans Firestore
  async function updateCourrier(id, changes) {
    try {
      const ref = doc(db, "courriers", id)
      await updateDoc(ref, changes)
    } catch (e) {
      console.error("Erreur mise à jour courrier :", e)
    }
  }

  // ✅ Supprimer un courrier dans Firestore
  async function removeCourrier(id) {
    try {
      await deleteDoc(doc(db, "courriers", id))
    } catch (e) {
      console.error("Erreur suppression courrier :", e)
    }
  }

  function handlePrint(courrier) {
    setQrCourrier(courrier)
    setTimeout(() => window.print(), 500)
  }

  // === Login simple receptionniste ===
  function handleLogin(e) {
    e.preventDefault()
    const username = e.target.username.value.trim()
    const password = e.target.password.value.trim()

    // ⚠️ Ici login en dur (tu peux connecter à Firebase Auth si tu veux après)
    if (username === "reception" && password === "1234") {
      setUser({ role: "receptionniste" })
    } else {
      alert("Identifiants invalides")
    }
  }

  if (!user) {
    return (
      <div className="login-page">
        <header>
          <img src={logo} alt="Logo" className="logo" />
          <h1>Connexion — eGCFPS</h1>
        </header>
        <form onSubmit={handleLogin} className="login-form">
          <label>
            Nom d'utilisateur
            <input name="username" type="text" placeholder="reception" required />
          </label>
          <label>
            Mot de passe
            <input name="password" type="password" placeholder="******" required />
          </label>
          <button type="submit">Se connecter</button>
        </form>
      </div>
    )
  }

  return (
    <div className="app">
      <header>
        <img src={logo} alt="Logo" className="logo" />
        <h1>eGCFPS — Gestion des courriers</h1>
        <button onClick={() => setUser(null)}>Déconnexion</button>
      </header>

      <main>
        <section className="left">
          <h2>Réception</h2>
          <ReceptionForm onAdd={addCourrier} />
        </section>

        <section className="right">
          <h2>Tableau de suivi (Réception)</h2>
          <CourierTable
            courriers={courriers}
            onUpdate={updateCourrier}
            onRemove={removeCourrier}
            onPrint={handlePrint}
          />
        </section>
      </main>

      <footer>
        <div className="rdc-flag-line"><span /></div>
        <small>© eGCFPS — application de suivi des courriers</small>
      </footer>

      {/* Affichage QR code pour impression */}
      {qrCourrier && (
        <div className="qr-print" style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: '#fff', zIndex: 9999, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <div style={{ width: '5.5cm', height: '3.2cm', border: '1px dashed #000', display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', background: '#fff', padding: '0.1cm', boxSizing: 'border-box', fontSize: '0.4cm', fontFamily: 'Arial, sans-serif', position: 'relative' }}>
            <div style={{ flex: 1, paddingRight: '0cm', overflow: 'hidden', fontSize: '0.5cm', lineHeight: '1.1' }}>
              <div style={{ fontWeight: 'bold', fontSize:'0.6cm' }}>FPS A/R</div>
              <div style={{fontSize:'0.38cm' }}>{formatNumber(qrCourrier.arNumber)}/25 ({qrCourrier.nombreAnx})</div>
              <div style={{fontSize:'0.38cm' }}>
                Reçu le {new Date(qrCourrier.createdAt).toLocaleString('fr-FR', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit'
                })}
                <br />
                <div style={{ fontWeight: 'regular', fontSize:'0.3cm' }}>Pour l'amélioration de l'offre des soins de santé</div>
              </div>
            </div>
            <div style={{ flex: 'none', marginLeft: '0cm', display: 'flex', alignItems: 'center' }}>
              <QRCode
                value={JSON.stringify({
                  numero: qrCourrier.arNumber,
                  objet: qrCourrier.objet,
                  expediteur: qrCourrier.expediteur,
                  date: new Date(qrCourrier.createdAt).toLocaleString('fr-FR')
                })}
                size={100}
                style={{ width: '2.5cm', height: '2.5cm' }}
              />
            </div>
          </div>
          <button style={{ position: 'absolute', top: 10, right: 10, fontSize: 16, display: 'block' }} onClick={() => setQrCourrier(null)}>
            Fermer
          </button>
          <style>{`
            @media print {
              @page { size: 3.6cm 2.3cm; margin: 0; }
              html, body { width: 3.6cm !important; height: 2.3cm !important; margin: 0 !important; padding: 0 !important; background: #fff !important; }
              body * { visibility: hidden !important; }
              .qr-print, .qr-print * { visibility: visible !important; }
              .qr-print { position: fixed !important; left: 0; top: 0; width: 100vw; height: 100vh; background: #fff !important; display: flex !important; justify-content: center !important; align-items: center !important; }
              .qr-print > button { display: none !important; }
            }
          `}</style>
        </div>
      )}
    </div>
  )
}

// === Formulaire de réception ===
function ReceptionForm({ onAdd }) {
  const [arNumber, setArNumber] = useState('')
  const [nombreAnx, setNombreAnx] = useState('')  // 🔹 nouveau state
  const [objet, setObjet] = useState('')
  const [expediteur, setExpediteur] = useState('')

  async function submit(e) {
    e.preventDefault()
    if (!arNumber.trim()) return alert('Numéro FPS A/R requis')
    if (!objet.trim() && !expediteur.trim()) return alert('Objet ou expéditeur requis')

    await onAdd({
      arNumber: arNumber.trim(),
      nombreAnx: nombreAnx.trim(),  // 🔹 envoyer à Firestore
      objet: objet.trim(),
      expediteur: expediteur.trim()
     })

    setArNumber('')
    setNombreAnx('')
    setObjet('')
    setExpediteur('')
  }

  return (
    <form className="form" onSubmit={submit}>
      <label>
        Numéro FPS A/R
        <input type="number" value={arNumber} onChange={e => setArNumber(e.target.value.replace(/\D/,''))} placeholder="FPS A/R N°0001" min="0" />
      </label>
      <label>
        Nombre ANNEXE
        <input type="number" value={nombreAnx} onChange={e => setNombreAnx(e.target.value.replace(/\D/,''))} placeholder="Nombre Annexe" min="0" />
      </label>
      <label>
        Objet
        <input value={objet} onChange={e => setObjet(e.target.value)} placeholder="Objet de la lettre" />
      </label>
      <label>
        Expéditeur
        <input value={expediteur} onChange={e => setExpediteur(e.target.value)} placeholder="Expéditeur" />
      </label>
      <div className="form-actions">
        <button type="submit">Recevoir</button>
      </div>
    </form>
  )
}
