import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useBoards } from '../hooks/useBoards';
import { collection, addDoc, doc, updateDoc, arrayRemove } from 'firebase/firestore';
import { db } from '../services/firebaseConfig';
import { useNavigate } from 'react-router-dom';

export default function CampaignPlanner() {
  const { currentUser } = useAuth();
  const { markers } = useBoards();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [enquiryMode, setEnquiryMode] = useState(false);
  const [msg, setMsg] = useState('');
  const [sending, setSending] = useState(false);

  // Show for all roles except guests
  if (!currentUser) return null;

  const savedIds = currentUser.savedBoards || [];
  // Show for all authenticated users
  if (!currentUser) return null;

  const savedBoards = markers.filter(m => savedIds.includes(m._firestoreId || m.id));
  const totalCost = savedBoards.reduce((sum, b) => sum + (Number(b.price) || 0), 0);
  const totalViews = savedBoards.reduce((sum, b) => sum + (Number(b.dailyViews) || Number(b.reach) || 0), 0);

  const removeBoard = async (e, id) => {
    e.stopPropagation();
    try {
      await updateDoc(doc(db, 'users', currentUser.uid), {
        savedBoards: arrayRemove(id)
      });
    } catch (err) {
      console.error("Failed to remove board", err);
    }
  };

  const submitMassEnquiry = async () => {
    if(!msg) return window.pushNotif ? window.pushNotif("Error", "Please enter a message or campaign details.") : alert("Please enter a message or campaign details.");
    setSending(true);
    try {
      const vendorIds = [...new Set(savedBoards.map(b => b.vendorId).filter(Boolean))];
      
      const inq = {
         userId: currentUser.uid,
         userName: currentUser.name || "Customer",
         userEmail: currentUser.email,
         userPhone: currentUser.phone || "",
         boards: savedBoards.map(b => ({ id: b._firestoreId || b.id, label: b.label, price: Number(b.price)||0, vendorId: b.vendorId })),
         vendorIds,
         message: msg,
         status: "pending",
         totalPrice: totalCost,
         submittedAt: Date.now()
      };
      
      await addDoc(collection(db, "inquiries"), inq);
      
      if (window.pushNotif) window.pushNotif("Success", "Mass enquiry submitted successfully for all boards in your planner!"); else alert("Mass enquiry submitted successfully for all boards in your planner!");
      setEnquiryMode(false);
      setIsOpen(false);
      setMsg('');
      
      // Optional: if we want to clear the planner after enquiry
      // await updateDoc(doc(db, 'users', currentUser.uid), { savedBoards: [] });
    } catch (err) {
      console.error("Failed to send enquiry", err);
      if (window.pushNotif) window.pushNotif("Error", "Failed to send enquiry"); else alert("Failed to send enquiry");
    }
    setSending(false);
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        title="Open Campaign Planner"
        style={{
          position: 'fixed', bottom: '40px', right: '40px', zIndex: 9999,
          background: 'linear-gradient(135deg, #4F46E5, #8B5CF6)', color: '#fff',
          padding: '16px 24px', borderRadius: '50px', border: 'none',
          boxShadow: '0 10px 25px rgba(79,70,229,0.4)', cursor: 'pointer',
          fontWeight: 800, fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px'
        }}>
        <span style={{ fontSize: '18px' }}>📗</span> My Planner ({savedIds.length})
      </button>

      {isOpen && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 10000,
          background: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center'
        }} onClick={() => setIsOpen(false)}>
          
          <div style={{
            background: '#fff', width: '90%', maxWidth: '600px', maxHeight: '85vh',
            borderRadius: '24px', overflow: 'hidden', display: 'flex', flexDirection: 'column',
            boxShadow: '0 25px 50px rgba(0,0,0,0.25)'
          }} onClick={e => e.stopPropagation()}>
            
            {/* Header */}
            <div style={{ padding: '24px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h2 style={{ margin: 0, fontSize: '24px', fontWeight: 900, color: '#0f172a' }}>Campaign Planner</h2>
                <div style={{ fontSize: '13px', color: '#64748b', marginTop: '4px', fontWeight: 600 }}>{savedIds.length} saved media assets</div>
              </div>
              <button 
                onClick={() => setIsOpen(false)} 
                style={{ background: '#f1f5f9', color: '#64748b', border: 'none', width: '36px', height: '36px', borderRadius: '50%', fontSize: '18px', cursor: 'pointer', fontWeight: 'bold' }}>
                ✕
              </button>
            </div>

            {/* List Body */}
            <div style={{ padding: '24px', overflowY: 'auto', flex: 1, background: '#f8fafc' }}>
              {savedBoards.length === 0 ? (
                <div style={{ textAlign: 'center', color: '#64748b', padding: '60px 0' }}>
                  <div style={{ fontSize: '40px', marginBottom: '16px' }}>📍</div>
                  <div style={{ fontWeight: 800, fontSize: '18px', color: '#0f172a' }}>Your planner is empty</div>
                  <p>Browse the map and save boards to organize your campaign!</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {savedBoards.map(b => (
                    <div key={b._firestoreId || b.id} onClick={() => { setIsOpen(false); navigate(`/board/${b._firestoreId || b.id}`); }} style={{
                      background: '#fff', borderRadius: '16px', padding: '16px', display: 'flex', 
                      gap: '16px', cursor: 'pointer', border: '1px solid #e2e8f0', alignItems: 'center', transition: '0.2s',
                      boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)'
                    }}>
                      <div style={{ width: '80px', height: '60px', background: '#e2e8f0', borderRadius: '10px', overflow: 'hidden' }}>
                        {b.ad ? <img src={b.ad} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="" /> : <div style={{width:'100%', height:'100%', display:'flex', alignItems:'center', justifyContent:'center', color:'#94a3b8', fontSize: '10px', fontWeight: 800}}>NO IMG</div>}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 800, color: '#0f172a', fontSize: '15px' }}>{b.label}</div>
                        <div style={{ fontSize: '13px', color: '#64748b', marginTop: '6px', display: 'flex', gap: '12px' }}>
                          <span><strong style={{color: '#10B981'}}>Rs. {Number(b.price).toLocaleString()}</strong></span>
                          <span>👁️ {b.dailyViews || b.reach || 0}/day</span>
                        </div>
                      </div>
                      <button onClick={(e) => removeBoard(e, b._firestoreId || b.id)} title="Remove" style={{ background: 'transparent', color: '#ef4444', border: '1px solid #fecdd3', width: '36px', height: '36px', borderRadius: '10px', cursor: 'pointer', fontWeight: 'bold' }}>✕</button>
                    </div>
                  ))}
                </div>
              )}

              {/* Enquiry Mode Form */}
              {enquiryMode && savedBoards.length > 0 && (
                <div style={{ marginTop: '24px', background: '#fff', padding: '20px', borderRadius: '16px', border: '2px solid #8B5CF6', boxShadow: '0 10px 25px rgba(139,92,246,0.1)' }}>
                  <div style={{ fontWeight: 800, marginBottom: '12px', color: '#4F46E5' }}>Mass Enquiry Details</div>
                  <textarea 
                    value={msg} onChange={e => setMsg(e.target.value)}
                    placeholder="E.g. We are interested in booking all these boards for a 2-month campaign starting June 1st. What is the best packaged price?" 
                    style={{ width: '100%', padding: '16px', boxSizing: 'border-box', border: '1px solid #e2e8f0', borderRadius: '12px', outline: 'none', height: '120px', resize: 'vertical', fontFamily: 'inherit', fontSize: '14px' }} 
                  />
                </div>
              )}
            </div>

            {/* Footer Summary & Action */}
            {savedBoards.length > 0 && (
              <div style={{ padding: '24px', borderTop: '1px solid #e2e8f0', background: '#fff' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <div style={{ color: '#64748b', fontWeight: 600 }}>Total Impressions</div>
                  <div style={{ fontWeight: 800, color: '#3B82F6', fontSize: '15px' }}>{(totalViews).toLocaleString()} / day</div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px', paddingBottom: '20px', borderBottom: '1px dashed #e2e8f0' }}>
                  <div style={{ color: '#64748b', fontWeight: 600 }}>Total Value</div>
                  <div style={{ fontWeight: 900, color: '#10B981', fontSize: '18px' }}>Rs. {totalCost.toLocaleString()}</div>
                </div>
                
                {enquiryMode ? (
                  <button disabled={sending} onClick={submitMassEnquiry} style={{ width: '100%', background: 'linear-gradient(135deg, #4F46E5, #8B5CF6)', color: '#fff', padding: '18px', borderRadius: '14px', border: 'none', fontWeight: 800, fontSize: '16px', cursor: 'pointer', opacity: sending ? 0.7 : 1 }}>
                    {sending ? 'Sending...' : 'Confirm Mass Enquiry'}
                  </button>
                ) : (
                  <button onClick={() => setEnquiryMode(true)} style={{ width: '100%', background: '#0f172a', color: '#fff', padding: '18px', borderRadius: '14px', border: 'none', fontWeight: 800, fontSize: '16px', cursor: 'pointer' }}>
                    Send Mass Enquiry
                  </button>
                )}
              </div>
            )}
            
          </div>
        </div>
      )}
    </>
  );
}
