import { useState, useEffect } from 'react'
import { Plus, Trash2, Key, Lock, Unlock, AlertTriangle, Check, Loader, X, RefreshCw } from 'lucide-react'
import { adminAPI } from '../services/api.js'

function genPassword() {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#!'
  return Array.from({length:10}, ()=>chars[Math.floor(Math.random()*chars.length)]).join('')
}

function genEmail(first, last) {
  const clean = s => s.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,'.')
  return first && last ? `${clean(first)}.${clean(last)}@est.ac.ma` : ''
}

export default function AdminPanel({ user }) {
  const [users, setUsers]       = useState([])
  const [loading, setLoading]   = useState(true)
  const [showNew, setShowNew]   = useState(false)
  const [toast, setToast]       = useState(null)
  const [search, setSearch]     = useState('')
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState({ first_name:'', last_name:'', email:'', password:'', role:'student', department:'' })

  useEffect(() => { load() }, [])

  const load = async () => {
    setLoading(true)
    try { const r = await adminAPI.listUsers(); setUsers(r.data) } catch {}
    setLoading(false)
  }

  const showToast = (msg, type='success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 4000)
  }

  const updateForm = (key, val) => {
    setForm(prev => {
      const next = { ...prev, [key]: val }
      if (key === 'first_name' || key === 'last_name') {
        const fn = key === 'first_name' ? val : prev.first_name
        const ln = key === 'last_name'  ? val : prev.last_name
        next.email = genEmail(fn, ln)
      }
      return next
    })
  }

  const openNew = () => {
    const pwd = genPassword()
    setForm({ first_name:'', last_name:'', email:'', password:pwd, role:'student', department:'' })
    setShowNew(true)
  }

  const regeneratePwd = () => setForm(f => ({ ...f, password: genPassword() }))

  const createUser = async () => {
    if (!form.first_name || !form.last_name) return showToast('Prénom et nom requis', 'error')
    if (!form.email) return showToast('Email requis', 'error')
    if (!form.password) return showToast('Mot de passe requis', 'error')
    setCreating(true)
    try {
      await adminAPI.createUser(form)
      await load()
      setShowNew(false)
      showToast('Compte créé — ' + form.email + ' / ' + form.password)
    } catch(e) { showToast(e.response?.data?.detail || 'Erreur création', 'error') }
    setCreating(false)
  }

  const deleteUser = async (u) => {
    if (!confirm('Supprimer ' + u.first_name + ' ' + u.last_name + ' ?')) return
    try { await adminAPI.deleteUser(u.id); await load(); showToast('Utilisateur supprimé') }
    catch(e) { showToast(e.response?.data?.detail || 'Erreur suppression', 'error') }
  }

  const toggleLock = async (u) => {
    try { await adminAPI.toggleUser(u.id); await load(); showToast(u.is_active !== false ? 'Compte désactivé' : 'Compte activé') }
    catch(e) { showToast(e.response?.data?.detail || 'Erreur', 'error') }
  }

  const resetPassword = async (u) => {
    const pwd = genPassword()
    if (!confirm('Nouveau mot de passe pour ' + u.first_name + ' ' + u.last_name + ':\n\n' + pwd + '\n\nConfirmer ?')) return
    try { await adminAPI.resetPassword(u.id, pwd); showToast('Nouveau mdp : ' + pwd) }
    catch(e) { showToast(e.response?.data?.detail || 'Erreur', 'error') }
  }

  const filtered = users.filter(u =>
    (u.first_name + ' ' + u.last_name + ' ' + u.email + ' ' + (u.department||'')).toLowerCase().includes(search.toLowerCase())
  )

  const stats = {
    total:    users.length,
    students: users.filter(u=>u.role==='student').length,
    teachers: users.filter(u=>u.role==='teacher').length,
    active:   users.filter(u=>u.is_active!==false).length,
  }

  const roleStyle = {
    student: { bg:'#ede9fe', color:'#7c3aed', label:'Étudiant'   },
    teacher: { bg:'#fef3c7', color:'#d97706', label:'Enseignant' },
    admin:   { bg:'#fee2e2', color:'#dc2626', label:'Admin'      },
  }

  return (
    <div style={{maxWidth:1000, fontFamily:"'Segoe UI',system-ui,sans-serif"}}>
      {toast && (
        <div style={{position:'fixed',top:16,right:16,zIndex:9999,background:toast.type==='error'?'#fef2f2':'#f0fdf4',border:'1px solid '+(toast.type==='error'?'#fecaca':'#bbf7d0'),borderRadius:10,padding:'11px 16px',display:'flex',alignItems:'center',gap:8,fontSize:12,color:toast.type==='error'?'#dc2626':'#059669',boxShadow:'0 4px 20px rgba(0,0,0,.1)',maxWidth:400}}>
          {toast.type==='error' ? <AlertTriangle size={14}/> : <Check size={14}/>}
          <span style={{flex:1}}>{toast.msg}</span>
          <button style={{background:'none',border:'none',cursor:'pointer',color:'inherit'}} onClick={()=>setToast(null)}><X size={12}/></button>
        </div>
      )}

      <div style={{background:'#fff',border:'1px solid #e8e4f8',borderRadius:'14px 14px 0 0',padding:'18px 22px',display:'flex',alignItems:'center',justifyContent:'space-between'}}>
        <div>
          <h2 style={{fontSize:18,fontWeight:700,color:'#1a1535',letterSpacing:-.3,marginBottom:3}}>Administration</h2>
          <p style={{fontSize:12,color:'#9990c4'}}>Gestion des utilisateurs de la plateforme</p>
        </div>
        <button style={S.addBtn} onClick={openNew}><Plus size={14}/> Nouvel utilisateur</button>
      </div>

      <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:10,padding:'16px',background:'#f8f7ff',border:'1px solid #e8e4f8',borderTop:'none'}}>
        {[
          {label:'Total',       val:stats.total,    dot:'#9990c4'},
          {label:'Étudiants',   val:stats.students, dot:'#7c3aed'},
          {label:'Enseignants', val:stats.teachers, dot:'#f59e0b'},
          {label:'Actifs',      val:stats.active,   dot:'#10b981'},
        ].map(s=>(
          <div key={s.label} style={{background:'#fff',border:'1px solid #e8e4f8',borderRadius:12,padding:'14px 16px'}}>
            <div style={{width:6,height:6,borderRadius:'50%',background:s.dot,marginBottom:8}}/>
            <div style={{fontSize:26,fontWeight:700,color:'#1a1535',letterSpacing:-1,lineHeight:1}}>{s.val}</div>
            <div style={{fontSize:11,color:'#9990c4',marginTop:4}}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{background:'#fff',border:'1px solid #e8e4f8',borderTop:'none',borderRadius:'0 0 14px 14px',overflow:'hidden'}}>
        <div style={{padding:'12px 16px',borderBottom:'1px solid #f0eeff'}}>
          <input style={S.searchInput} placeholder="Rechercher..." value={search} onChange={e=>setSearch(e.target.value)}/>
        </div>
        <div style={S.thead}>
          <span style={{gridColumn:'span 2'}}>Utilisateur</span>
          <span>Rôle</span><span>Département</span><span>Statut</span><span>Actions</span>
        </div>
        {loading ? (
          <div style={{padding:'40px',textAlign:'center'}}><Loader size={22} color="#9990c4" style={{animation:'spin 1s linear infinite',display:'block',margin:'0 auto'}}/></div>
        ) : filtered.length===0 ? (
          <div style={{padding:'40px',textAlign:'center',color:'#9990c4',fontSize:13}}>Aucun utilisateur trouvé</div>
        ) : filtered.map(u => {
          const rs = roleStyle[u.role] || roleStyle.student
          const isActive = u.is_active !== false
          return (
            <div key={u.id} style={S.trow}>
              <div style={{gridColumn:'span 2',display:'flex',alignItems:'center',gap:10}}>
                <div style={{width:34,height:34,borderRadius:9,background:'#f3f0ff',border:'1px solid #e2dff5',display:'flex',alignItems:'center',justifyContent:'center',fontSize:12,fontWeight:700,color:'#7c3aed',flexShrink:0}}>
                  {(u.first_name?.[0]||'?')+(u.last_name?.[0]||'?')}
                </div>
                <div>
                  <div style={{fontSize:13,fontWeight:600,color:'#1a1535'}}>{u.first_name} {u.last_name}</div>
                  <div style={{fontSize:11,color:'#9990c4'}}>{u.email}</div>
                </div>
              </div>
              <div><span style={{background:rs.bg,color:rs.color,padding:'3px 10px',borderRadius:20,fontSize:11,fontWeight:600}}>{rs.label}</span></div>
              <div style={{fontSize:12,color:'#9990c4'}}>{u.department||'—'}</div>
              <div><span style={{background:isActive?'#d1fae5':'#fee2e2',color:isActive?'#059669':'#dc2626',padding:'3px 10px',borderRadius:20,fontSize:11,fontWeight:600}}>{isActive?'Actif':'Inactif'}</span></div>
              <div style={{display:'flex',gap:5}}>
                <button style={{...S.actBtn,background:'#ede9fe',color:'#7c3aed'}} onClick={()=>resetPassword(u)} title="Réinitialiser mdp"><Key size={12}/></button>
                <button style={{...S.actBtn,background:isActive?'#fef3c7':'#d1fae5',color:isActive?'#d97706':'#059669'}} onClick={()=>toggleLock(u)} title={isActive?'Désactiver':'Activer'}>
                  {isActive ? <Lock size={12}/> : <Unlock size={12}/>}
                </button>
                {u.role!=='admin' && <button style={{...S.actBtn,background:'#fee2e2',color:'#dc2626'}} onClick={()=>deleteUser(u)} title="Supprimer"><Trash2 size={12}/></button>}
              </div>
            </div>
          )
        })}
      </div>

      {showNew && (
        <div style={S.modalBg}>
          <div style={S.modal}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:22}}>
              <div>
                <h3 style={{fontSize:16,fontWeight:700,color:'#1a1535'}}>Nouvel utilisateur</h3>
                <p style={{fontSize:11,color:'#9990c4',marginTop:2}}>Email et mot de passe générés automatiquement</p>
              </div>
              <button style={S.closeBtn} onClick={()=>setShowNew(false)}><X size={15}/></button>
            </div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:14}}>
              <div>
                <label style={S.lbl}>Prénom *</label>
                <input style={S.inp} placeholder="Ahmed" value={form.first_name} onChange={e=>updateForm('first_name',e.target.value)}/>
              </div>
              <div>
                <label style={S.lbl}>Nom *</label>
                <input style={S.inp} placeholder="Benali" value={form.last_name} onChange={e=>updateForm('last_name',e.target.value)}/>
              </div>
              <div style={{gridColumn:'span 2'}}>
                <label style={S.lbl}>Email (auto-généré)</label>
                <input style={{...S.inp,background:'#f3f0ff',color:'#7c3aed',fontWeight:500}} value={form.email} onChange={e=>setForm(f=>({...f,email:e.target.value}))}/>
              </div>
              <div style={{gridColumn:'span 2'}}>
                <label style={S.lbl}>Mot de passe (auto-généré)</label>
                <div style={{display:'flex',gap:8}}>
                  <input style={{...S.inp,flex:1,fontFamily:'monospace',letterSpacing:1}} value={form.password} onChange={e=>setForm(f=>({...f,password:e.target.value}))}/>
                  <button style={{...S.actBtn,width:38,height:38,background:'#ede9fe',color:'#7c3aed',flexShrink:0}} onClick={regeneratePwd} title="Régénérer"><RefreshCw size={14}/></button>
                </div>
                <div style={{fontSize:10,color:'#f59e0b',marginTop:5}}>⚠ Notez ce mot de passe avant de créer le compte</div>
              </div>
              <div>
                <label style={S.lbl}>Rôle *</label>
                <select style={S.inp} value={form.role} onChange={e=>setForm(f=>({...f,role:e.target.value}))}>
                  <option value="student">Étudiant</option>
                  <option value="teacher">Enseignant</option>
                </select>
              </div>
              <div>
                <label style={S.lbl}>Département</label>
                <input style={S.inp} placeholder="Informatique" value={form.department} onChange={e=>setForm(f=>({...f,department:e.target.value}))}/>
              </div>
            </div>
            <div style={{display:'flex',gap:10,marginTop:22,justifyContent:'flex-end'}}>
              <button style={S.secBtn} onClick={()=>setShowNew(false)}>Annuler</button>
              <button style={{...S.addBtn,opacity:creating?.7:1}} onClick={createUser} disabled={creating}>
                {creating ? <><Loader size={13} style={{animation:'spin 1s linear infinite'}}/> Création...</> : <><Plus size={13}/> Créer le compte</>}
              </button>
            </div>
          </div>
        </div>
      )}
      <style>{`@keyframes spin{to{transform:rotate(360deg)}} input:focus,select:focus{border-color:#a78bfa!important;outline:none;}`}</style>
    </div>
  )
}

const S = {
  addBtn:{display:'flex',alignItems:'center',gap:7,background:'#7c3aed',border:'none',borderRadius:9,color:'#fff',fontSize:12,fontWeight:600,padding:'9px 16px',cursor:'pointer'},
  searchInput:{width:'100%',background:'#f8f7ff',border:'1.5px solid #e2dff5',borderRadius:8,padding:'9px 13px',fontSize:13,color:'#1a1535',fontFamily:'inherit',outline:'none'},
  thead:{display:'grid',gridTemplateColumns:'2fr 1fr 1fr 1fr 100px',padding:'10px 16px',background:'#f8f7ff',borderBottom:'1px solid #e8e4f8',fontSize:11,fontWeight:600,color:'#9990c4',textTransform:'uppercase',letterSpacing:.5},
  trow:{display:'grid',gridTemplateColumns:'2fr 1fr 1fr 1fr 100px',padding:'12px 16px',borderBottom:'1px solid #f0eeff',alignItems:'center',fontSize:12},
  actBtn:{width:28,height:28,borderRadius:7,border:'none',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center'},
  modalBg:{position:'fixed',inset:0,background:'rgba(26,21,53,.5)',backdropFilter:'blur(4px)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:9000},
  modal:{background:'#fff',borderRadius:16,padding:'28px',width:'100%',maxWidth:520,boxShadow:'0 20px 60px rgba(124,58,237,.15)',border:'1px solid #e2dff5'},
  closeBtn:{background:'#f3f0ff',border:'none',borderRadius:8,width:32,height:32,display:'flex',alignItems:'center',justifyContent:'center',cursor:'pointer',color:'#7c3aed'},
  lbl:{display:'block',fontSize:11,fontWeight:600,color:'#9990c4',letterSpacing:1,textTransform:'uppercase',marginBottom:6},
  inp:{width:'100%',background:'#f8f7ff',border:'1.5px solid #e2dff5',borderRadius:9,padding:'10px 13px',fontSize:13,color:'#1a1535',fontFamily:'inherit'},
  secBtn:{background:'#f3f0ff',border:'1px solid #e2dff5',borderRadius:9,color:'#7c3aed',fontSize:12,fontWeight:600,padding:'9px 16px',cursor:'pointer'},
}
