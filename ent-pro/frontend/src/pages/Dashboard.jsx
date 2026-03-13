import { useState, useEffect } from 'react'
import { LayoutGrid, BookOpen, FileText, MessageSquare, Mail, Calendar, Users, Settings, LogOut, Bell, X, CheckCheck, ChevronRight } from 'lucide-react'
import Courses      from './Courses.jsx'
import Exams        from './Exams.jsx'
import Messaging    from './Messaging.jsx'
import Forum        from './Forum.jsx'
import CalendarPage from './Calendar.jsx'
import People       from './People.jsx'
import AdminPanel   from './AdminPanel.jsx'
import ChatbotBubble from '../components/ChatbotBubble.jsx'
import { notificationsAPI } from '../services/api.js'

const NAV = [
  { id:'home',      icon:LayoutGrid,    label:'Accueil'    },
  { id:'courses',   icon:BookOpen,      label:'Cours'      },
  { id:'exams',     icon:FileText,      label:'Examens'    },
  { id:'forum',     icon:MessageSquare, label:'Forum'      },
  { id:'messaging', icon:Mail,          label:'Messages'   },
  { id:'calendar',  icon:Calendar,      label:'Calendrier' },
  { id:'people',    icon:Users,         label:'Annuaire'   },
]

const CARDS = [
  { id:'courses',   label:'Cours',      desc:'Ressources pédagogiques', color:'#7c3aed', bg:'#f3f0ff' },
  { id:'exams',     label:'Examens',    desc:'Évaluations & devoirs',   color:'#f59e0b', bg:'#fef9ec' },
  { id:'forum',     label:'Forum',      desc:'Discussions & entraide',  color:'#10b981', bg:'#f0fdf4' },
  { id:'messaging', label:'Messages',   desc:'Messagerie privée',       color:'#3b82f6', bg:'#eff6ff' },
  { id:'calendar',  label:'Calendrier', desc:'Agenda & événements',     color:'#f43f5e', bg:'#fff1f2' },
  { id:'people',    label:'Annuaire',   desc:'Étudiants & enseignants', color:'#06b6d4', bg:'#f0fdfa' },
]

const ICONS = { courses:BookOpen, exams:FileText, forum:MessageSquare, messaging:Mail, calendar:Calendar, people:Users }

export default function Dashboard({ user, nav, setNav, onLogout }) {
  const [notifs, setNotifs]         = useState([])
  const [showNotifs, setShowNotifs] = useState(false)

  const isAdmin   = user.role === 'admin'
  const navItems  = isAdmin ? [...NAV, { id:'admin', icon:Settings, label:'Administration' }] : NAV
  const roleColor = { student:'#7c3aed', teacher:'#f59e0b', admin:'#ef4444' }[user.role] || '#7c3aed'
  const roleLabel = { student:'Étudiant', teacher:'Enseignant', admin:'Administrateur' }[user.role] || user.role
  const initials  = ((user.first_name||'?')[0]+(user.last_name||'?')[0]).toUpperCase()
  const unread    = notifs.filter(n => !n.is_read).length
  const current   = navItems.find(n => n.id === nav)

  useEffect(() => {
    loadNotifs()
    const t = setInterval(loadNotifs, 5000)
    return () => clearInterval(t)
  }, [])

  const loadNotifs = async () => {
    try { const r = await notificationsAPI.list(); setNotifs(r.data) } catch {}
  }
  const markRead = async (id) => {
    try { await notificationsAPI.markRead(id); setNotifs(n => n.map(x => x.id===id?{...x,is_read:true}:x)) } catch {}
  }
  const markAllRead = async () => {
    for (const n of notifs.filter(x=>!x.is_read)) await markRead(n.id)
  }

  return (
    <div style={S.shell}>
      {/* SIDEBAR */}
      <aside style={S.side}>
        <div style={S.brand}>
          <div style={S.brandRow}>
            <div style={S.brandDot}/>
            <span style={S.brandName}>ENT Pro</span>
          </div>
          <div style={S.brandSub}>EST Salé</div>
        </div>

        <nav style={S.nav}>
          {navItems.map(item => {
            const Icon = item.icon
            const on = nav === item.id
            return (
              <button key={item.id} style={{...S.nb, ...(on ? S.nbOn : {})}}
                onClick={()=>setNav(item.id)}>
                <div style={{...S.nbIco, ...(on ? S.nbIcoOn : {})}}>
                  <Icon size={14} strokeWidth={on?2.2:1.8} color={on?'#a78bfa':'rgba(255,255,255,.4)'}/>
                </div>
                <span style={{fontSize:12.5, fontWeight:on?600:400, color:on?'#fff':'rgba(255,255,255,.45)'}}>{item.label}</span>
                {on && <div style={S.nbDot}/>}
              </button>
            )
          })}
        </nav>

        <div style={S.sideBot}>
          <div style={S.prof}>
            <div style={{...S.ava, background:`linear-gradient(135deg,#7c3aed,#a78bfa)`, fontSize:11}}>{initials}</div>
            <div style={{minWidth:0,flex:1}}>
              <div style={{fontSize:12,fontWeight:600,color:'#fff',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{user.first_name} {user.last_name}</div>
              <div style={{fontSize:10,color:roleColor}}>{roleLabel}</div>
            </div>
          </div>
          <button style={S.logoutBtn} onClick={onLogout}>
            <LogOut size={13} color='rgba(255,255,255,.3)' strokeWidth={1.8}/>
            <span style={{fontSize:11,color:'rgba(255,255,255,.3)',marginLeft:8}}>Déconnexion</span>
          </button>
        </div>
      </aside>

      {/* MAIN */}
      <main style={S.main}>
        {/* HEADER */}
        <header style={S.header}>
          <div style={S.breadcrumb}>
            <span style={{color:'#9990c4'}}>EST Salé</span>
            <ChevronRight size={12} color='#c4b5fd'/>
            <span style={{fontWeight:600,color:'#1a1535'}}>{current?.label}</span>
          </div>
          <div style={{display:'flex',alignItems:'center',gap:10}}>
            <div style={{position:'relative'}}>
              <button style={S.bellBtn} onClick={()=>setShowNotifs(o=>!o)}>
                <Bell size={15} color='#7c3aed' strokeWidth={2}/>
                {unread>0 && <div style={S.bellBadge}>{unread}</div>}
              </button>
              {showNotifs && (
                <div style={S.notifPanel}>
                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'12px 16px',borderBottom:'1px solid #e8e4f8'}}>
                    <span style={{fontWeight:700,fontSize:13,color:'#1a1535'}}>Notifications</span>
                    <div style={{display:'flex',gap:5}}>
                      {unread>0 && <button style={S.tinyBtn} onClick={markAllRead}><CheckCheck size={12}/></button>}
                      <button style={S.tinyBtn} onClick={()=>setShowNotifs(false)}><X size={12}/></button>
                    </div>
                  </div>
                  <div style={{maxHeight:320,overflow:'auto'}}>
                    {notifs.length===0
                      ? <div style={{padding:'28px',textAlign:'center',color:'#9990c4',fontSize:12}}>Aucune notification</div>
                      : notifs.map(n=>(
                        <div key={n.id} style={{display:'flex',gap:10,padding:'10px 16px',borderBottom:'1px solid #f0eeff',cursor:'pointer',opacity:n.is_read?.5:1,background:n.is_read?'transparent':'#faf8ff'}} onClick={()=>markRead(n.id)}>
                          <div style={{width:3,background:n.is_read?'transparent':'#7c3aed',flexShrink:0,borderRadius:2}}/>
                          <div>
                            <div style={{fontSize:12,fontWeight:600,color:'#1a1535',marginBottom:2}}>{n.title}</div>
                            <div style={{fontSize:11,color:'#9990c4'}}>{n.message}</div>
                            <div style={{fontSize:10,color:'#c4b5fd',marginTop:3}}>{n.created_at?.slice(0,16)}</div>
                          </div>
                        </div>
                      ))
                    }
                  </div>
                </div>
              )}
            </div>
            <div style={S.userBox}>
              <div style={{...S.ava,width:26,height:26,borderRadius:7,background:`linear-gradient(135deg,#7c3aed,#a78bfa)`,fontSize:10}}>{initials}</div>
              <div>
                <div style={{fontSize:12,fontWeight:600,color:'#1a1535'}}>{user.first_name} {user.last_name}</div>
                <div style={{fontSize:10,color:'#9990c4'}}>{roleLabel}</div>
              </div>
            </div>
          </div>
        </header>

        {/* CONTENT */}
        <div style={S.content}>
          {nav==='home'      && <HomeView user={user} setNav={setNav} unread={unread}/>}
          {nav==='courses'   && <Courses   user={user}/>}
          {nav==='exams'     && <Exams     user={user}/>}
          {nav==='forum'     && <Forum     user={user}/>}
          {nav==='messaging' && <Messaging user={user}/>}
          {nav==='calendar'  && <CalendarPage user={user}/>}
          {nav==='people'    && <People    user={user}/>}
          {nav==='admin'     && isAdmin && <AdminPanel user={user}/>}
        </div>
      </main>
      <ChatbotBubble user={user}/>
    </div>
  )
}

function HomeView({ user, setNav, unread }) {
  return (
    <div style={{maxWidth:900, animation:'fadeUp .3s ease'}}>
      {/* Hero */}
      <div style={{background:'linear-gradient(135deg,#1e1642,#2d1f6e)',borderRadius:16,padding:'26px 30px',marginBottom:22,position:'relative',overflow:'hidden'}}>
        <div style={{position:'absolute',top:-50,right:-50,width:180,height:180,borderRadius:'50%',background:'rgba(167,139,250,.1)',pointerEvents:'none'}}/>
        <div style={{position:'absolute',bottom:-30,right:80,width:100,height:100,borderRadius:'50%',background:'rgba(167,139,250,.06)',pointerEvents:'none'}}/>
        <div style={{fontSize:10,fontWeight:600,letterSpacing:3,textTransform:'uppercase',color:'rgba(167,139,250,.8)',marginBottom:10}}>Espace numérique de travail</div>
        <div style={{fontSize:26,fontWeight:700,color:'#fff',letterSpacing:-.5,marginBottom:5}}>Bonjour, {user.first_name} !</div>
        <div style={{fontSize:12,color:'rgba(255,255,255,.4)'}}>{user.email} · {user.department||'EST Salé'}</div>
        {unread>0 && (
          <div style={{marginTop:14,display:'inline-flex',alignItems:'center',gap:7,background:'rgba(167,139,250,.15)',border:'1px solid rgba(167,139,250,.3)',borderRadius:8,padding:'5px 14px',fontSize:11,color:'#c4b5fd',fontWeight:500}}>
            <Bell size={11}/> {unread} nouvelle{unread>1?'s':''} notification{unread>1?'s':''}
          </div>
        )}
      </div>

      {/* Cards */}
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(240px,1fr))',gap:12}}>
        {CARDS.map(c => {
          const Icon = ICONS[c.id]
          return (
            <div key={c.id} onClick={()=>setNav(c.id)}
              style={{background:'#fff',border:'1px solid #e8e4f8',borderRadius:14,padding:'18px',cursor:'pointer',transition:'all .18s',position:'relative',overflow:'hidden'}}
              onMouseEnter={e=>{e.currentTarget.style.borderColor=c.color;e.currentTarget.style.transform='translateY(-2px)';e.currentTarget.style.boxShadow=`0 6px 24px ${c.color}18`}}
              onMouseLeave={e=>{e.currentTarget.style.borderColor='#e8e4f8';e.currentTarget.style.transform='none';e.currentTarget.style.boxShadow='none'}}>
              <div style={{width:40,height:40,borderRadius:11,background:c.bg,display:'flex',alignItems:'center',justifyContent:'center',marginBottom:12}}>
                <Icon size={18} color={c.color} strokeWidth={1.8}/>
              </div>
              <div style={{fontSize:13,fontWeight:700,color:'#1a1535',marginBottom:3}}>{c.label}</div>
              <div style={{fontSize:11,color:'#9990c4'}}>{c.desc}</div>
              <div style={{position:'absolute',bottom:0,left:0,right:0,height:2,background:`linear-gradient(90deg,${c.color},transparent)`,opacity:.6}}/>
            </div>
          )
        })}
      </div>
      <style>{`@keyframes fadeUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}`}</style>
    </div>
  )
}

const S = {
  shell:{ display:'flex', height:'100vh', overflow:'hidden', background:'#f8f7ff', fontFamily:"'Segoe UI',system-ui,sans-serif" },
  side:{ width:220, display:'flex', flexDirection:'column', background:'#1e1642', flexShrink:0 },
  brand:{ padding:'20px 18px', borderBottom:'1px solid rgba(255,255,255,.07)' },
  brandRow:{ display:'flex', alignItems:'center', gap:8, marginBottom:4 },
  brandDot:{ width:8, height:8, borderRadius:'50%', background:'#a78bfa' },
  brandName:{ fontSize:16, fontWeight:700, color:'#fff', letterSpacing:-.3 },
  brandSub:{ fontSize:10, color:'rgba(255,255,255,.3)', letterSpacing:2, textTransform:'uppercase', paddingLeft:16 },
  nav:{ flex:1, padding:'12px 10px', display:'flex', flexDirection:'column', gap:2 },
  nb:{ display:'flex', alignItems:'center', gap:10, padding:'9px 10px', borderRadius:8, cursor:'pointer', background:'transparent', border:'1px solid transparent', width:'100%', transition:'all .15s' },
  nbOn:{ background:'rgba(167,139,250,.12)', border:'1px solid rgba(167,139,250,.18)' },
  nbIco:{ width:28, height:28, borderRadius:7, display:'flex', alignItems:'center', justifyContent:'center', background:'rgba(255,255,255,.04)', flexShrink:0 },
  nbIcoOn:{ background:'rgba(167,139,250,.18)' },
  nbDot:{ width:4, height:4, borderRadius:'50%', background:'#a78bfa', marginLeft:'auto', flexShrink:0 },
  sideBot:{ padding:'12px 10px', borderTop:'1px solid rgba(255,255,255,.07)' },
  prof:{ display:'flex', alignItems:'center', gap:9, padding:'9px 10px', background:'rgba(255,255,255,.05)', border:'1px solid rgba(255,255,255,.07)', borderRadius:8, marginBottom:6 },
  ava:{ width:30, height:30, borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, color:'#fff', flexShrink:0 },
  logoutBtn:{ display:'flex', alignItems:'center', width:'100%', padding:'8px 10px', background:'transparent', border:'none', borderRadius:8, cursor:'pointer' },
  main:{ flex:1, display:'flex', flexDirection:'column', overflow:'hidden' },
  header:{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'0 24px', height:56, background:'#fff', borderBottom:'1px solid #e8e4f8', flexShrink:0 },
  breadcrumb:{ display:'flex', alignItems:'center', gap:6, fontSize:13 },
  bellBtn:{ position:'relative', background:'#f3f0ff', border:'1px solid #e2dff5', borderRadius:8, width:34, height:34, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' },
  bellBadge:{ position:'absolute', top:-4, right:-4, width:14, height:14, borderRadius:'50%', background:'#7c3aed', color:'#fff', fontSize:8, fontWeight:700, display:'flex', alignItems:'center', justifyContent:'center' },
  notifPanel:{ position:'absolute', top:42, right:0, width:320, background:'#fff', border:'1px solid #e8e4f8', borderRadius:14, boxShadow:'0 10px 40px rgba(124,58,237,.12)', zIndex:9000 },
  tinyBtn:{ background:'#f3f0ff', border:'1px solid #e2dff5', borderRadius:6, padding:'4px 7px', cursor:'pointer', color:'#7c3aed', display:'flex', alignItems:'center' },
  userBox:{ display:'flex', alignItems:'center', gap:8, background:'#f8f7ff', border:'1px solid #e2dff5', borderRadius:8, padding:'5px 12px' },
  content:{ flex:1, overflow:'auto', padding:'24px' }
}
