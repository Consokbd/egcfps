import React from 'react'

export default function CourierTable({ courriers, onUpdate, onRemove }) {
  function formatDateTime(iso) {
    if (!iso) return ''
    try {
      const d = new Date(iso)
      return d.toLocaleString()
    } catch {
      return iso
    }
  }

  function setNowField(id, field) {
    const now = new Date().toISOString()
    onUpdate(id, { [field]: now })
  }

  function printAR(c) {
    const w = window.open('', '_blank', 'height=400,width=600')
    const html = `
      <html>
        <head>
          <title>${c.arNumber} — A/R</title>
          <style>
            body { font-family: Arial, sans-serif; padding:20px; }
            .label { border:2px dashed #222; padding:16px; display:block; width:100%; text-align:center; }
            h1{ margin:0 0 8px 0 }
            p{ margin:4px 0 }
          </style>
        </head>
        <body>
          <div class="label">
            <h1>FPS A/R</h1>
            <p><strong>${c.arNumber}</strong></p>
            <p>Heure: ${formatDateTime(c.createdAt)}</p>
            <p>Objet: ${escapeHtml(c.objet || '')}</p>
            <p>Expéditeur: ${escapeHtml(c.expediteur || '')}</p>
            <p><em>Accusé de réception</em></p>
          </div>
          <script>window.onload = () => { window.print(); }</script>
        </body>
      </html>
    `
    w.document.write(html)
    w.document.close()
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, m => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[m]))
  }

  function exportCSV() {
    if (!courriers.length) return alert('Aucune donnée à exporter')
    const headers = [
      'ID','AR Number','Created At','Objet','Expediteur',
      'DG Sortie Date','DGA Sortie Date','Oriente A','Remise DateHeure','Retour DateHeure','Ampliation','Sortie Number','Sortie Date'
    ]
    const rows = courriers.map(c => ([
      c.id, c.arNumber, c.createdAt, c.objet, c.expediteur,
      c.dgSortieDate, c.dgaSortieDate, c.orienteA, c.remiseDateHeure, c.retourDateHeure, c.ampliation, c.sortieNumber, c.sortieDate
    ]))
    const csv = [headers, ...rows].map(r => r.map(cell => `"${String(cell ?? '').replace(/"/g,'""')}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'courriers_export.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  function printTable() {
    const w = window.open('', '_blank')
    const tableHtml = `
      <html><head><title>Tableau des courriers</title>
      <style>
        body{font-family: Arial, sans-serif; padding: 10px;}
        table{border-collapse: collapse; width: 100%;}
        th, td{border:1px solid #ccc; padding:6px; font-size:12px;}
        th{background:#f0f0f0}
      </style>
      </head><body>
      <h2>Tableau des courriers</h2>
      ${generateHTMLTable(courriers)}
      <script>window.onload = () => { window.print(); }</script>
      </body></html>
    `
    w.document.write(tableHtml)
    w.document.close()
  }

  function generateHTMLTable(data) {
    if (!data.length) return '<p>Aucune donnée</p>'
    const cols = ['ID','AR Number','Created At','Objet','Expediteur','DG Sortie','DGA Sortie','Oriente A','Remise','Retour','Ampliation','Sortie Num','Sortie Date']
    const header = `<tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr>`
    const rows = data.map(d => `<tr>
      <td>${d.id}</td>
      <td>${d.arNumber}</td>
      <td>${formatDateTime(d.createdAt)}</td>
      <td>${escapeHtml(d.objet || '')}</td>
      <td>${escapeHtml(d.expediteur || '')}</td>
      <td>${formatDateTime(d.dgSortieDate)}</td>
      <td>${formatDateTime(d.dgaSortieDate)}</td>
      <td>${escapeHtml(d.orienteA || '')}</td>
      <td>${formatDateTime(d.remiseDateHeure)}</td>
      <td>${formatDateTime(d.retourDateHeure)}</td>
      <td>${escapeHtml(d.ampliation || '')}</td>
      <td>${escapeHtml(d.sortieNumber || '')}</td>
      <td>${formatDateTime(d.sortieDate)}</td>
    </tr>`).join('')
    return `<table>${header}${rows}</table>`
  }

  return (
    <div className="table-wrap">
      <div className="table-actions">
        <button onClick={exportCSV}>Exporter CSV (Excel)</button>
        <button onClick={printTable}>Imprimer le tableau</button>
      </div>

      <table className="courier-table">
        <thead>
          <tr>
            <th>Réception (A/R)</th>
            <th>DG (date sortie)</th>
            <th>DGA (date sortie & orientation)</th>
            <th>Remise (date/heure)</th>
            <th>Retour (date/heure)</th>
            <th>Ampliation</th>
            <th>Sortie finale</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {courriers.length === 0 && (
            <tr><td colSpan="8" style={{textAlign:'center'}}>Aucun courrier</td></tr>
          )}
          {courriers.map(c => (
            <tr key={c.id}>
              <td>
                <div><strong>{c.arNumber}</strong></div>
                <div className="small">Reçu: {formatDateTime(c.createdAt)}</div>
                <div><em>{c.objet}</em></div>
                <div className="small">Expéditeur: {c.expediteur}</div>
                <div className="mini-actions">
                  <button onClick={() => printAR(c)}>Imprimer A/R</button>
                </div>
              </td>

              <td>
                <div>
                  <input type="date"
                    value={c.dgSortieDate ? c.dgSortieDate.split('T')[0] : ''}
                    onChange={e => onUpdate(c.id, { dgSortieDate: e.target.value ? new Date(e.target.value).toISOString() : '' })}
                  />
                </div>
                <div className="small">
                  <button onClick={() => setNowField(c.id, 'dgSortieDate')}>Mettre maintenant</button>
                </div>
              </td>

              <td>
                <div>
                  <input type="date"
                    value={c.dgaSortieDate ? c.dgaSortieDate.split('T')[0] : ''}
                    onChange={e => onUpdate(c.id, { dgaSortieDate: e.target.value ? new Date(e.target.value).toISOString() : '' })}
                  />
                </div>
                <div>
                  <input placeholder="Direction / Agent" value={c.orienteA || ''} onChange={e => onUpdate(c.id, { orienteA: e.target.value })} />
                </div>
                <div className="small">
                  <button onClick={() => setNowField(c.id, 'dgaSortieDate')}>Maintenant</button>
                </div>
              </td>

              <td>
                <div>
                  <input type="datetime-local"
                    value={c.remiseDateHeure ? toDatetimeLocal(c.remiseDateHeure) : ''}
                    onChange={e => onUpdate(c.id, { remiseDateHeure: e.target.value ? new Date(e.target.value).toISOString() : '' })}
                  />
                </div>
                <div className="small">
                  <button onClick={() => setNowField(c.id, 'remiseDateHeure')}>Mettre maintenant</button>
                </div>
              </td>

              <td>
                <div>
                  <input type="datetime-local"
                    value={c.retourDateHeure ? toDatetimeLocal(c.retourDateHeure) : ''}
                    onChange={e => onUpdate(c.id, { retourDateHeure: e.target.value ? new Date(e.target.value).toISOString() : '' })}
                  />
                </div>
                <div className="small">
                  <button onClick={() => setNowField(c.id, 'retourDateHeure')}>Maintenant</button>
                </div>
              </td>

              <td>
                <input type="number" min="0" value={c.ampliation || ''} onChange={e => onUpdate(c.id, { ampliation: e.target.value })} />
              </td>

              <td>
                <div>
                  <input placeholder="Numéro sortie" value={c.sortieNumber || ''} onChange={e => onUpdate(c.id, { sortieNumber: e.target.value })} />
                </div>
                <div>
                  <input type="date" value={c.sortieDate ? c.sortieDate.split('T')[0] : ''} onChange={e => onUpdate(c.id, { sortieDate: e.target.value ? new Date(e.target.value).toISOString() : '' })} />
                </div>
              </td>

              <td>
                <div className="actions-column">
                  <button onClick={() => onUpdate(c.id, { ampliation: (parseInt(c.ampliation || '0', 10) + 1) })}>+ Ampliation</button>
                  <button onClick={() => onUpdate(c.id, { sortieNumber: generateSortieNumber(c) })}>Générer sortie</button>
                  <button onClick={() => onUpdate(c.id, { objet: prompt('Modifier Objet', c.objet) || c.objet })}>Edit</button>
                  <button onClick={() => {
                    if (confirm('Supprimer ce courrier ?')) onRemove(c.id)
                  }}>Suppr</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function toDatetimeLocal(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  const off = d.getTimezoneOffset()
  const local = new Date(d.getTime() - off * 60 * 1000)
  return local.toISOString().slice(0, 16)
}

function generateSortieNumber(c) {
  const d = new Date()
  const base = `SORT-${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}`
  const rand = Math.floor(Math.random() * 900) + 100
  return `${base}-${rand}`
}
