import React, { useEffect, useState } from 'react';
import { collection, onSnapshot, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../services/firebaseConfig';
import { useNavigate } from 'react-router-dom';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "users"), (snap) => {
      const arr = [];
      snap.forEach(d => arr.push({ id: d.id, ...d.data() }));
      setUsers(arr);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const handleUpdateRole = async (userId, newRole) => {
    try {
      if(!window.confirm(`Promote this user to ${newRole}?`)) return;
      await updateDoc(doc(db, "users", userId), { role: newRole });
    } catch (err) {
      console.error(err);
    }
  };

  const handleSuspend = async (userId, isSuspended) => {
    try {
      if(!window.confirm(`Perform ${isSuspended ? 'reactivation' : 'suspension'}?`)) return;
      await updateDoc(doc(db, "users", userId), { suspended: !isSuspended });
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (userId) => {
    try {
      if(!window.confirm("Permanent erasure. Proceed?")) return;
      await deleteDoc(doc(db, "users", userId));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="animate-v3" style={{ padding: "60px 24px", maxWidth: "1200px", margin: "0 auto", minHeight: "100vh" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "48px" }}>
        <div>
          <div style={{ fontSize: "12px", fontWeight: "800", color: "var(--brand-accent)", textTransform: "uppercase", letterSpacing: "2px", marginBottom: "12px" }}>Nexus Administration</div>
          <h1 className="outfit" style={{ fontSize: "42px", color: "var(--text-primary)", lineHeight: "1" }}>User Management</h1>
        </div>
        <button onClick={() => navigate('/map')} className="airbnb-btn" style={{ padding: "12px 24px" }}>
          Return to Hub
        </button>
      </div>

      {loading ? (
        <div style={{ display: "flex", justifyContent: "center", padding: "100px" }}>
            <div style={{ width: "32px", height: "32px", border: "3px solid var(--border-light)", borderTopColor: "var(--brand-accent)", borderRadius: "50%", animation: "spin 1s linear infinite" }} />
        </div>
      ) : (
        <div className="bento-grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))" }}>
          {users.map(u => (
            <div key={u.id} className="glass-v3" style={{ padding: "24px", borderRadius: "var(--radius-md)", display: "flex", flexDirection: "column", gap: "20px", position: "relative", overflow: "hidden" }}>
              {/* Role Badge */}
              <div style={{ position: "absolute", top: "20px", right: "20px" }}>
                 <span style={{ 
                    padding: "4px 10px", borderRadius: "99px", fontSize: "10px", fontWeight: "800", textTransform: "uppercase", letterSpacing: "1px",
                    background: u.role === 'admin' ? "var(--brand-accent)" : "rgba(255,255,255,0.1)",
                    color: u.role === 'admin' ? "#fff" : "var(--text-secondary)",
                    border: "1px solid " + (u.role === 'admin' ? "transparent" : "var(--border-thin)")
                  }}>
                    {u.role.replace('_', ' ')}
                 </span>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                <div style={{ width: "56px", height: "56px", borderRadius: "16px", background: "var(--brand-color)", color: "var(--bg-main)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "24px", fontWeight: "800", boxShadow: "0 10px 20px rgba(0,0,0,0.1)" }}>
                  {u.avatar ? <img src={u.avatar} style={{width:"100%", height:"100%", borderRadius:"16px", objectFit:"cover"}} alt=""/> : (u.name ? u.name.charAt(0) : u.email.charAt(0)).toUpperCase()}
                </div>
                <div>
                  <div className="outfit" style={{ fontSize: "18px", fontWeight: "700", color: "var(--text-primary)" }}>{u.name || "Identified User"}</div>
                  <div style={{ fontSize: "13px", color: "var(--text-tertiary)", fontWeight: "500" }}>{u.email}</div>
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px", background: "rgba(255,255,255,0.03)", borderRadius: "var(--radius-sm)", border: "1px solid var(--border-thin)" }}>
                <div style={{ fontSize: "11px", fontWeight: "700", color: "var(--text-tertiary)", textTransform: "uppercase" }}>Connectivity</div>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                   <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: u.suspended ? "#EF4444" : "#10B981", boxShadow: "0 0 10px " + (u.suspended ? "#EF4444" : "#10B981") }}></div>
                   <span style={{ fontSize: "12px", fontWeight: "800", color: u.suspended ? "#EF4444" : "#10B981" }}>{u.suspended ? "Suspended" : "Active"}</span>
                </div>
              </div>

              <div style={{ display: "flex", gap: "10px", marginTop: "auto" }}>
                {u.role === 'pending_vendor' && (
                  <button onClick={() => handleUpdateRole(u.id, 'vendor')} className="airbnb-btn" style={{ flex: 1, padding: "10px", fontSize: "12px", background: "var(--brand-accent)" }}>
                    Approve
                  </button>
                )}
                <button onClick={() => handleSuspend(u.id, u.suspended)} style={{ flex: 1, padding: "10px", borderRadius: "99px", background: "transparent", border: "1px solid var(--border-thin)", color: "var(--text-secondary)", fontSize: "12px", fontWeight: "700", cursor: "pointer", transition: "0.2s" }}>
                  {u.suspended ? "Restore" : "Suspend"}
                </button>
                <button onClick={() => handleDelete(u.id)} style={{ width: "40px", height: "40px", borderRadius: "50%", background: "transparent", border: "1px solid rgba(239, 68, 68, 0.2)", color: "#EF4444", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M3 6h18m-2 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
