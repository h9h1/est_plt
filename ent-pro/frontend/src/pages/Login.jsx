import { useState } from 'react'
import { AlertTriangle, Eye, EyeOff, Loader, ArrowRight } from 'lucide-react'
import { authAPI } from '../services/api.js'

export default function Login({ onLogin }) {
  const [form, setForm]     = useState({ email:'', password:'' })
  const [error, setError]   = useState('')
  const [loading, setLoading] = useState(false)
  const [showPw, setShowPw] = useState(false)

  const submit = async () => {
    if (!form.email || !form.password) return setError('Email et mot de passe requis')
    setLoading(true); setError('')
    try {
      const r = await authAPI.login(form.email, form.password)
      onLogin(r.data.user, r.data.access_token)
    } catch(e) {
      setError(e.response?.data?.detail || 'Identifiants incorrects')
    } finally { setLoading(false) }
  }

  return (
    <div style={S.page}>
      <div style={S.shell}>
        {/* LEFT */}
        <div style={S.left}>
          <div style={S.leftOrb1}/><div style={S.leftOrb2}/>
          <div style={{position:'relative',zIndex:1,width:'100%',textAlign:'center'}}>
            <div style={S.eyebrow}>Bienvenue</div>
            <h1 style={S.leftTitle}>
              Votre espace<br/>
              <span style={{color:'#a78bfa'}}>académique</span><br/>
              numérique
            </h1>
            <p style={S.leftSub}>
              Gérez vos cours, examens<br/>et communications en un seul endroit.
            </p>
            <div style={{display:'flex',gap:8,justifyContent:'center',marginTop:28}}>
              <div style={{width:24,height:8,borderRadius:4,background:'#a78bfa'}}/>
              <div style={{width:8,height:8,borderRadius:'50%',background:'rgba(167,139,250,.3)'}}/>
              <div style={{width:8,height:8,borderRadius:'50%',background:'rgba(167,139,250,.3)'}}/>
            </div>
          </div>
        </div>

        {/* RIGHT */}
        <div style={S.right}>
          <div style={S.logoRow}>
            <div style={S.logoDot}/>
            <span style={S.logoName}>ENT Pro</span>
          </div>
          <h2 style={S.formTitle}>Connexion</h2>
          <p style={S.formSub}>École Supérieure de Technologie — Salé</p>

          {error && (
            <div style={S.errBox}>
              <AlertTriangle size={13} style={{flexShrink:0}}/>{error}
            </div>
          )}

          <div style={S.field}>
            <label style={S.label}>Email</label>
            <input style={S.input} type="email" autoFocus
              placeholder="prenom.nom@est.ac.ma"
              value={form.email} onChange={e=>setForm(f=>({...f,email:e.target.value}))}
              onKeyDown={e=>e.key==='Enter'&&submit()}/>
          </div>

          <div style={S.field}>
            <label style={S.label}>Mot de passe</label>
            <div style={{position:'relative'}}>
              <input style={{...S.input,paddingRight:42}} type={showPw?'text':'password'}
                placeholder="••••••••"
                value={form.password} onChange={e=>setForm(f=>({...f,password:e.target.value}))}
                onKeyDown={e=>e.key==='Enter'&&submit()}/>
              <button style={S.eyeBtn} onClick={()=>setShowPw(o=>!o)}>
                {showPw ? <EyeOff size={15} color="#c4b5fd"/> : <Eye size={15} color="#c4b5fd"/>}
              </button>
            </div>
          </div>

          <button style={{...S.btn, opacity:loading?.7:1}} onClick={submit} disabled={loading}>
            {loading
              ? <><Loader size={14} style={{animation:'spin 1s linear infinite'}}/> Connexion...</>
              : <>Se connecter <ArrowRight size={14}/></>
            }
          </button>

          <p style={{textAlign:'center',fontSize:11,color:'#c4b5fd',marginTop:18}}>
            Votre compte est créé par l'administration
          </p>
        </div>
      </div>
      <style>{`
        @keyframes spin{to{transform:rotate(360deg)}}
        input:focus{border-color:#a78bfa !important;outline:none;}
      `}</style>
    </div>
  )
}

const S = {
  page:{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center',
    background:'#f8f7ff', fontFamily:"'Segoe UI',system-ui,sans-serif" },
  shell:{ display:'flex', width:'100%', maxWidth:860, minHeight:520,
    borderRadius:18, overflow:'hidden', boxShadow:'0 20px 60px rgba(124,58,237,.12)',
    border:'1px solid #e2dff5' },
  left:{ flex:1, background:'linear-gradient(145deg,#1e1642,#2d1f6e)',
    display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center',
    padding:'40px 36px', position:'relative', overflow:'hidden' },
  leftOrb1:{ position:'absolute', top:-70, left:-70, width:220, height:220, borderRadius:'50%',
    background:'rgba(167,139,250,.1)', pointerEvents:'none' },
  leftOrb2:{ position:'absolute', bottom:-50, right:-50, width:180, height:180, borderRadius:'50%',
    background:'rgba(124,58,237,.12)', pointerEvents:'none' },
  eyebrow:{ fontSize:10, fontWeight:600, letterSpacing:3, color:'rgba(167,139,250,.7)',
    textTransform:'uppercase', marginBottom:16 },
  leftTitle:{ fontSize:30, fontWeight:700, color:'#fff', lineHeight:1.25,
    letterSpacing:-.5, marginBottom:12 },
  leftSub:{ fontSize:13, color:'rgba(255,255,255,.35)', lineHeight:1.7 },
  right:{ width:360, background:'#fff', display:'flex', flexDirection:'column',
    justifyContent:'center', padding:'44px 38px' },
  logoRow:{ display:'flex', alignItems:'center', gap:8, marginBottom:30 },
  logoDot:{ width:9, height:9, borderRadius:'50%', background:'#7c3aed' },
  logoName:{ fontSize:17, fontWeight:700, color:'#1a1535', letterSpacing:-.3 },
  formTitle:{ fontSize:22, fontWeight:700, color:'#1a1535', letterSpacing:-.4, marginBottom:5 },
  formSub:{ fontSize:12, color:'#9990c4', marginBottom:26 },
  errBox:{ background:'#fef2f2', border:'1px solid #fecaca', borderRadius:9,
    padding:'10px 13px', fontSize:12, color:'#dc2626', marginBottom:18,
    display:'flex', alignItems:'center', gap:8 },
  field:{ marginBottom:18 },
  label:{ display:'block', fontSize:11, fontWeight:600, color:'#9990c4',
    letterSpacing:1, textTransform:'uppercase', marginBottom:6 },
  input:{ width:'100%', background:'#f8f7ff', border:'1.5px solid #e2dff5',
    borderRadius:9, padding:'11px 13px', fontSize:13, color:'#1a1535',
    fontFamily:'inherit', transition:'border-color .2s' },
  eyeBtn:{ position:'absolute', right:11, top:'50%', transform:'translateY(-50%)',
    background:'none', border:'none', cursor:'pointer', display:'flex', alignItems:'center' },
  btn:{ width:'100%', padding:'12px', background:'linear-gradient(135deg,#7c3aed,#6d28d9)',
    border:'none', borderRadius:10, color:'#fff', fontSize:13, fontWeight:700,
    cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center',
    gap:8, boxShadow:'0 4px 16px rgba(124,58,237,.25)', marginTop:4,
    fontFamily:'inherit', letterSpacing:.2 }
}
