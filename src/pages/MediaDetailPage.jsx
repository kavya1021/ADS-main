import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { db } from '../services/firebaseConfig';
import { useAuth } from '../hooks/useAuth';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import icon from 'leaflet/dist/images/marker-icon.png';
import shadow from 'leaflet/dist/images/marker-shadow.png';

const customIcon = L.icon({ iconUrl: icon, shadowUrl: shadow });
L.Marker.prototype.options.icon = customIcon;

export default function MediaDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [board, setBoard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (currentUser?.savedBoards?.includes(id)) setIsSaved(true);
    else setIsSaved(false);
  }, [currentUser, id]);

  const toggleSave = async () => {
    if (!currentUser) {
       alert("Please log in to save boards.");
       return;
    }
    setSaving(true);
    try {
      const userRef = doc(db, 'users', currentUser.uid);
      if (isSaved) {
        await updateDoc(userRef, { savedBoards: arrayRemove(id) });
        setIsSaved(false);
      } else {
        await updateDoc(userRef, { savedBoards: arrayUnion(id) });
        setIsSaved(true);
      }
    } catch (err) {
      console.error(err);
    }
    setSaving(false);
  };

  useEffect(() => {
    async function fetchBoard() {
      try {
        const docRef = doc(db, "markers", id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setBoard({ id: docSnap.id, ...docSnap.data() });
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchBoard();
  }, [id]);

  if (loading) return (
    <div style={{ height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--bg-main)" }}>
        <div style={{ width: "24px", height: "24px", border: "3px solid var(--border-light)", borderTopColor: "var(--brand-accent)", borderRadius: "50%", animation: "spin 1s linear infinite" }} />
        <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
    </div>
  );
  
  if (!board) return (
    <div style={{ height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--bg-main)" }}>
      <div className="airbnb-card animate-v3" style={{ padding: "40px", textAlign: "center" }}>
        <h2 className="outfit">Asset Found Elsewhere</h2>
        <button onClick={() => navigate('/map')} className="airbnb-btn" style={{ marginTop: "20px" }}>Back to Nexus</button>
      </div>
    </div>
  );

  return (
    <div className="animate-v3" style={{ background: "var(--bg-main)", minHeight: "100vh", paddingBottom: "100px" }}>
      {/* Premium Header */}
      <div className="glass-v3" style={{ padding: "16px 40px", display: "flex", alignItems: "center", position: "sticky", top: 0, zIndex: 1000, borderBottom: "1px solid var(--glass-border)" }}>
        <button onClick={() => navigate(-1)} className="airbnb-btn" style={{ background: "transparent", color: "var(--text-primary)", border: "1px solid var(--border-thin)", padding: "8px 16px" }}>
           ← Back
        </button>
        <div style={{ flex: 1 }}></div>
        <div className="outfit" style={{ fontSize: "20px", fontWeight: "800", letterSpacing: "-0.04em", display: "flex", alignItems: "center", gap: "8px" }}>
           <div style={{ width: "24px", height: "24px", background: "var(--brand-color)", color: "var(--bg-main)", borderRadius: "6px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px" }}>M</div>
           Nexus Detail
        </div>
      </div>

      <div style={{ maxWidth: "1200px", margin: "40px auto 0", padding: "0 24px" }}>
        {/* Title Section */}
        <div style={{ marginBottom: "32px" }}>
           <div style={{ display: "flex", gap: "8px", marginBottom: "12px" }}>
              <span style={{ padding: "4px 10px", background: "var(--brand-accent)", color: "#fff", borderRadius: "6px", fontSize: "10px", fontWeight: "800", textTransform: "uppercase", letterSpacing: "1px" }}>{board.type}</span>
              <span style={{ padding: "4px 10px", border: "1px solid var(--border-thin)", color: "var(--text-secondary)", borderRadius: "6px", fontSize: "10px", fontWeight: "700" }}>{board.city}</span>
           </div>
           <h1 className="outfit" style={{ fontSize: "48px", lineHeight: "1.1", color: "var(--text-primary)" }}>{board.label}</h1>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1.2fr 0.8fr", gap: "32px" }}>
          {/* Main Visuals & Info */}
          <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
             <div className="airbnb-card" style={{ height: "540px", padding: "12px" }}>
                <div style={{ width: "100%", height: "100%", borderRadius: "var(--radius-sm)", overflow: "hidden", background: "var(--bg-muted)" }}>
                   {board.ad ? <img src={board.ad} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text-tertiary)" }}>No Preview Image</div>}
                </div>
             </div>

             {/* BENTO GRID SPECIFICATIONS */}
             <div className="bento-grid" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
                <div className="bento-item bento-stat">
                   <span className="bento-label">Format</span>
                   <span className="bento-value" style={{ fontSize: "20px" }}>{board.width}x{board.height} ft</span>
                </div>
                <div className="bento-item bento-stat" style={{ gridColumn: "span 2" }}>
                   <span className="bento-label">Daily Reach</span>
                   <span className="bento-value">{(board.reach || 12000).toLocaleString()} <span style={{ fontSize: "14px", color: "var(--text-tertiary)" }}>Impressions</span></span>
                </div>
                <div className="bento-item bento-stat" style={{ gridColumn: "span 2" }}>
                   <span className="bento-label">Site Location</span>
                   <span className="bento-value" style={{ fontSize: "18px" }}>{board.locationStr || "Main Arterial Road, " + board.city}</span>
                </div>
                <div className="bento-item bento-stat">
                   <span className="bento-label">Lit Status</span>
                   <span className="bento-value" style={{ fontSize: "20px" }}>Front-lit</span>
                </div>
             </div>
          </div>

          {/* Sticky Sidebar Action */}
          <div style={{ position: "sticky", top: "100px", height: "fit-content" }}>
             <div className="glass-v3" style={{ padding: "32px", borderRadius: "var(--radius-lg)" }}>
                <div style={{ marginBottom: "32px" }}>
                   <div style={{ fontSize: "12px", color: "var(--text-tertiary)", fontWeight: "800", textTransform: "uppercase", letterSpacing: "1px" }}>Monthly Premium</div>
                   <div style={{ display: "flex", alignItems: "baseline", gap: "8px", marginTop: "8px" }}>
                      <span className="outfit" style={{ fontSize: "42px", fontWeight: "800" }}>₹{Number(board.price || 45000).toLocaleString()}</span>
                      <span style={{ fontSize: "14px", color: "var(--text-tertiary)", fontWeight: "600" }}>/ month</span>
                   </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                   <button disabled={saving} onClick={toggleSave} className="airbnb-btn" style={{ width: "100%", height: "56px", background: isSaved ? "transparent" : "var(--brand-color)", color: isSaved ? "var(--text-primary)" : "var(--bg-main)", border: isSaved ? "1px solid var(--border-thin)" : "none" }}>
                      {isSaved ? "Saved in Nexus" : "Add to Campaign"}
                   </button>
                   <button className="airbnb-btn" style={{ width: "100%", height: "56px", background: "transparent", color: "var(--text-primary)", border: "1px solid var(--border-thin)" }}>
                      Download Media Kit
                   </button>
                </div>

                <div style={{ marginTop: "40px", padding: "20px", background: "var(--bg-muted)", borderRadius: "var(--radius-sm)" }}>
                   <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "12px" }}>
                      <div style={{ width: "12px", height: "12px", borderRadius: "50%", background: "#10B981", boxShadow: "0 0 10px #10B981" }}></div>
                      <span style={{ fontSize: "14px", fontWeight: "700", color: "var(--text-primary)" }}>Available Immediately</span>
                   </div>
                   <p style={{ fontSize: "13px", color: "var(--text-secondary)", lineHeight: "1.6" }}>
                      This asset is currently open for booking. Reserve now to secure this spot for your brand's next major campaign.
                   </p>
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
