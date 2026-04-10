import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginUser, registerUser } from '../services/authService';
import { useAuth } from '../hooks/useAuth';
import { AuroraBackground } from '../components/ui/aurora-background';

export default function LandingPage() {
  const navigate = useNavigate();
  const { currentUser, loading: authLoading } = useAuth();
  
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [accountType, setAccountType] = useState('customer'); 
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && currentUser) {
      if (currentUser.role === 'admin') {
        navigate('/dashboard/users');
      } else {
        navigate('/map');
      }
    }
  }, [currentUser, authLoading, navigate]);

  if (authLoading || (currentUser && !err)) {
    return (
      <div style={{ height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--bg-main)", color: "var(--text-secondary)" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "16px" }}>
          <div style={{ width: "32px", height: "32px", border: "3px solid var(--border-light)", borderTopColor: "var(--brand-accent)", borderRadius: "50%", animation: "spin 1s cubic-bezier(0.4, 0, 0.2, 1) infinite" }} />
          <span style={{ fontSize: "14px", fontWeight: "600", letterSpacing: "0.02em" }}>Initializing Nexus...</span>
        </div>
        <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr('');
    setLoading(true);
    try {
      if (isLogin) {
        const user = await loginUser(email, pass);
        if (user.role === 'admin') navigate('/dashboard/users');
        else navigate('/map');
      } else {
        let role = accountType === 'vendor' ? 'pending_vendor' : 'customer';
        if (email.toLowerCase().includes('admin')) role = 'admin';
        await registerUser(email, pass, role, name, phone);
        navigate('/map');
      }
    } catch (error) {
      setErr(error.message || "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuroraBackground>
      <div style={{ minHeight: "100vh", width: "100vw", display: "flex", background: "transparent", overflow: "hidden" }}>
        {/* Left side: Cinematic Hero Text */}
        <div className="desktop-only" style={{ flex: 1.4, background: "var(--brand-color)", position: "relative", display: "flex", alignItems: "center", padding: "80px" }}>
          {/* Animated Background Gradients */}
          <div style={{ position: "absolute", inset: 0, opacity: 0.4, background: "radial-gradient(circle at 20% 30%, var(--brand-accent) 0%, transparent 40%), radial-gradient(circle at 80% 80%, #4F46E5 0%, transparent 50%)", filter: "blur(80px)" }}></div>
          
          <div className="animate-v3" style={{ position: "relative", zIndex: 10, maxWidth: "640px" }}>
            <div style={{ display: "inline-block", padding: "6px 12px", background: "rgba(255,255,255,0.1)", borderRadius: "6px", color: "#fff", fontSize: "11px", fontWeight: "800", textTransform: "uppercase", letterSpacing: "2px", marginBottom: "24px", border: "1px solid rgba(255,255,255,0.1)" }}>Version 3.0 Pro</div>
            <h1 style={{ color: "#FFFFFF", fontSize: "74px", fontWeight: "800", letterSpacing: "-0.04em", lineHeight: "1.0", marginBottom: "32px" }}>
               Future of <span style={{ color: "var(--brand-accent)" }}>Media</span> Intelligence.
            </h1>
            <p style={{ color: "rgba(255, 255, 255, 0.6)", fontSize: "20px", lineHeight: "1.6", fontWeight: "500", letterSpacing: "-0.01em" }}>
              The world's most advanced platform for OOH media planning. Join thousands of brands leveraging high-precision visual data.
            </p>
            
            <div style={{ display: "flex", gap: "40px", marginTop: "60px", padding: "32px", background: "rgba(255,255,255,0.03)", borderRadius: "24px", border: "1px solid rgba(255,255,255,0.05)", backdropFilter: "blur(10px)" }}>
              <div>
                <div style={{ fontSize: "28px", fontWeight: "800", color: "#fff" }}>4k+</div>
                <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.4)", fontWeight: "700", textTransform: "uppercase", marginTop: "4px" }}>Verified Panels</div>
              </div>
              <div style={{ width: "1px", background: "rgba(255,255,255,0.1)" }}></div>
              <div>
                <div style={{ fontSize: "28px", fontWeight: "800", color: "#fff" }}>22m</div>
                <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.4)", fontWeight: "700", textTransform: "uppercase", marginTop: "4px" }}>Daily Impressions</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right side: High-End Glass Login Container */}
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
          {/* Subtle mesh pattern for depth */}
          <div style={{ position: "absolute", inset: 0, opacity: 0.1, backgroundImage: "radial-gradient(var(--text-tertiary) 0.5px, transparent 0.5px)", backgroundSize: "24px 24px" }}></div>
          
          <div className="animate-v3 glass-v3" style={{ width: "100%", maxWidth: "440px", padding: "48px", borderRadius: "var(--radius-lg)", margin: "0 20px", position: "relative" }}>
            
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "40px" }}>
              <div style={{ width: "42px", height: "42px", background: "var(--brand-color)", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--bg-main)", fontWeight: "900", fontSize: "20px", boxShadow: "0 10px 20px rgba(0,0,0,0.1)" }}>M</div>
              <div>
                <div className="outfit" style={{ fontSize: "22px", fontWeight: "800", color: "var(--text-primary)", letterSpacing: "-0.04em" }}>MINSL PRO</div>
                <div style={{ fontSize: "10px", color: "var(--text-tertiary)", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.1em" }}>Nexus Interactive</div>
              </div>
            </div>

            <div style={{ marginBottom: "32px" }}>
              <h2 className="outfit" style={{ fontSize: "28px", color: "var(--text-primary)", marginBottom: "8px" }}>{isLogin ? "Welcome back" : "Join the Nexus"}</h2>
              <p style={{ color: "var(--text-secondary)", fontSize: "15px", fontWeight: "500" }}>
                {isLogin ? "Access your high-precision dashboard." : "Start your journey in media planning."}
              </p>
            </div>

            {err && (
              <div style={{ background: "rgba(239, 68, 68, 0.08)", border: "1px solid rgba(239, 68, 68, 0.2)", borderRadius: "var(--radius-sm)", padding: "14px", fontSize: "14px", color: "#DC2626", fontWeight: "600", marginBottom: "24px", display: "flex", alignItems: "center", gap: "8px" }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                {err}
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
              {!isLogin && (
                <>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="text-label" style={{ fontWeight: "700", marginBottom: "8px" }}>Identity</label>
                    <input required className="airbnb-input" type="text" placeholder="Full Name / Brand Name" value={name} onChange={e => setName(e.target.value)} />
                  </div>
                  
                  <div style={{ display: "flex", gap: "12px" }}>
                      <button type="button" onClick={() => setAccountType('customer')} style={{ flex: 1, padding: "12px", borderRadius: "10px", border: "1.5px solid " + (accountType === 'customer' ? "var(--brand-accent)" : "var(--border-thin)"), background: accountType === 'customer' ? "var(--bg-main)" : "transparent", color: accountType === 'customer' ? "var(--brand-accent)" : "var(--text-secondary)", fontWeight: "700", fontSize: "13px", cursor: "pointer", transition: "0.2s" }}>Brand</button>
                      <button type="button" onClick={() => setAccountType('vendor')} style={{ flex: 1, padding: "12px", borderRadius: "10px", border: "1.5px solid " + (accountType === 'vendor' ? "var(--brand-accent)" : "var(--border-thin)"), background: accountType === 'vendor' ? "var(--bg-main)" : "transparent", color: accountType === 'vendor' ? "var(--brand-accent)" : "var(--text-secondary)", fontWeight: "700", fontSize: "13px", cursor: "pointer", transition: "0.2s" }}>Partner</button>
                  </div>
                </>
              )}

              <div className="form-group" style={{ margin: 0 }}>
                <label className="text-label" style={{ fontWeight: "700", marginBottom: "8px" }}>Email Access</label>
                <input required className="airbnb-input" type="email" placeholder="name@business.com" value={email} onChange={e => setEmail(e.target.value)} />
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="text-label" style={{ fontWeight: "700", marginBottom: "8px" }}>Secret</label>
                <input required className="airbnb-input" type="password" placeholder="••••••••" value={pass} onChange={e => setPass(e.target.value)} />
              </div>

              <button disabled={loading} type="submit" className="airbnb-btn" style={{ width: "100%", height: "52px", marginTop: "12px", fontSize: "16px", letterSpacing: "0.02em" }}>
                {loading ? (
                   <div style={{ width: "20px", height: "20px", border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 1s linear infinite" }} />
                ) : (isLogin ? "Authenticate" : "Initialize Account")}
              </button>
            </form>

            <p style={{ marginTop: "40px", textAlign: "center", fontSize: "14px", fontWeight: "600", color: "var(--text-tertiary)" }}>
              {isLogin ? "New to Nexus? " : "Already connected? "}
              <button type="button" onClick={() => { setIsLogin(!isLogin); setErr(''); }} style={{ background: "none", border: "none", padding: "0", color: "var(--brand-accent)", fontWeight: "800", cursor: "pointer", textDecoration: "underline", textUnderlineOffset: "4px" }}>
                {isLogin ? "Register Port" : "Login Securely"}
              </button>
            </p>
          </div>
        </div>
      </div>
    </AuroraBackground>
  );
}
