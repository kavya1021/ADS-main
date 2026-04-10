/* eslint-disable */
import React, { useState, useEffect, useRef, useMemo } from "react";
import exifr from 'exifr';
import Tesseract from 'tesseract.js';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents, useMap, Circle, Polyline } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import icon from "leaflet/dist/images/marker-icon.png";
import shadow from "leaflet/dist/images/marker-shadow.png";

import { initializeApp } from "firebase/app";
import {
  collection, doc, setDoc, updateDoc, deleteDoc,
  onSnapshot, addDoc, getDocs, writeBatch,
} from "firebase/firestore";
import { db } from "./services/firebaseConfig";
import { BOARD_TYPES, AVAILABILITY, TRAFFIC_LEVELS, WEATHER_LIST, ROAD_REACH, USERS as STATIC_USERS, SEEDS } from "./utils/constants";
import { useAuth } from "./hooks/useAuth";
import { IoHomeOutline, IoVideocamOutline, IoCameraOutline, IoShareSocialOutline, IoHeartOutline } from 'react-icons/io5';

var h = React.createElement;

L.Marker.prototype.options.icon = L.icon({ iconUrl: icon, shadowUrl: shadow });


const ICONS = {
  billboardPremium: '<rect width="18" height="10" x="3" y="4" rx="2"/><path d="M7 14v6"/><path d="M17 14v6"/><path d="M3 14h18"/><path d="M12 4v-2"/>',
  digitalPremium: '<rect width="20" height="14" x="2" y="3" rx="2"/><path d="M8 21h8"/><path d="M12 17v4"/><path d="m10 9 5 3-5 3v-6z" fill="currentColor" stroke="none"/>',
  busPremium: '<path d="M4 11V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v5"/><path d="M4 11h16"/><path d="M6 11v8"/><path d="M18 11v8"/><path d="M8 15h8"/>',
  transitPremium: '<path d="M8 6v6"/><path d="M16 6v6"/><path d="M4 19v2"/><path d="M20 19v2"/><rect width="16" height="16" x="4" y="3" rx="2"/><circle cx="8" cy="15" r="1.5" fill="currentColor" stroke="none"/><circle cx="16" cy="15" r="1.5" fill="currentColor" stroke="none"/><path d="M4 11h16"/>',
  streetPremium: '<path d="M4 15h16"/><path d="M4 15v4"/><path d="M20 15v4"/><path d="M6 15v-4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v4"/>',
  mallPremium: '<rect width="16" height="20" x="4" y="2" rx="2"/><path d="M8 6h8"/><path d="M8 10h8"/><path d="M10 14h4"/><path d="M12 18v.01" stroke-width="4"/>',
  mapPin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  print: '<polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect width="12" height="8" x="6" y="14"/>',
  trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/>',
  file: '<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  sparkle: '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962l6.135-1.582A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .962 0l1.582 6.135a2 2 0 0 0 1.437 1.437l6.135 1.582a.5.5 0 0 1 0 .962l-6.135 1.582a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.962 0L9.937 15.5Z"/>',
  check: '<polyline points="20 6 9 17 4 12"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  clipboard: '<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>',
  chevronDown: '<path d="m6 9 6 6 6-6"/>',
  chevronUp: '<path d="m18 15-6-6-6 6"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  plus: '<line x1="12" x2="12" y1="5" y2="19"/><line x1="5" x2="19" y1="12" y2="19"/>',
  minus: '<line x1="5" x2="19" y1="12" y2="12"/>',
  eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  route: '<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>',
  navigation: '<polygon points="3 11 22 2 13 21 11 13 3 11"/>',
  layoutDashboard: '<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'
};

function getPremiumSvgString(name, size = 18, color = 'currentColor', strokeWidth = 2) {
  if (!ICONS[name]) return '';
  return '<svg xmlns="http://www.w3.org/2000/svg" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="' + color + '" stroke-width="' + strokeWidth + '" stroke-linecap="round" stroke-linejoin="round">' + ICONS[name] + '</svg>';
}

function PremiumIcon({ name, size = 16, color = "currentColor", strokeWidth = 2, style = {} }) {
  if (!ICONS[name]) return null;
  return h("svg", {
    xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24",
    fill: "none", stroke: color, strokeWidth: strokeWidth, strokeLinecap: "round", strokeLinejoin: "round",
    style: style,
    dangerouslySetInnerHTML: { __html: ICONS[name] }
  });
}


// Constants extracted to src/utils/constants.js

// ─── HELPERS ──────────────────────────────────────────────────────────────────
function dkm(la1, ln1, la2, ln2) {
  var R = 6371, a = Math.sin((la2 - la1) * Math.PI / 360) * Math.sin((la2 - la1) * Math.PI / 360) + Math.cos(la1 * Math.PI / 180) * Math.cos(la2 * Math.PI / 180) * Math.sin((ln2 - ln1) * Math.PI / 360) * Math.sin((ln2 - ln1) * Math.PI / 360);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function trafficScore(traffic) {
  return { Low: 25, Medium: 50, High: 75, "Very High": 100 }[traffic] || 50;
}

async function fetchRoadReach(lat, lng) {
  try {
    var q = "[out:json][timeout:8];way(around:80," + lat + "," + lng + ")[highway];out tags;";
    var controller = new AbortController();
    var timer = setTimeout(function () { controller.abort(); }, 6000);
    var r = await fetch("https://overpass-api.de/api/interpreter", { method: "POST", body: q, signal: controller.signal });
    clearTimeout(timer);
    var d = await r.json();
    if (!d.elements || !d.elements.length) return { reach: 5000, roadType: "estimated" };
    var best = 0, bestType = "";
    for (var i = 0; i < d.elements.length; i++) { var hw = d.elements[i].tags && d.elements[i].tags.highway || ""; var v = ROAD_REACH[hw] || 0; if (v > best) { best = v; bestType = hw; } }
    return best > 0 ? { reach: best, roadType: bestType } : { reach: 5000, roadType: "estimated" };
  } catch (e) { return { reach: 8000, roadType: "estimated" }; }
}

async function geocodeSearch(q) {
  try {
    var lat = null, lng = null;
    var dec = q.trim().match(/^(-?\d+\.?\d*)[,\s]+(-?\d+\.?\d*)$/);
    if (dec) { lat = parseFloat(dec[1]); lng = parseFloat(dec[2]); }
    if (lat === null) {
      var nsew = q.trim().match(/(\d+\.?\d*)\s*([NS])[,\s]+(\d+\.?\d*)\s*([EW])/i);
      if (nsew) { lat = parseFloat(nsew[1]) * (nsew[2].toUpperCase() === "S" ? -1 : 1); lng = parseFloat(nsew[3]) * (nsew[4].toUpperCase() === "W" ? -1 : 1); }
    }
    if (lat !== null && lng !== null && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
      try { var rr = await fetch("https://nominatim.openstreetmap.org/reverse?lat=" + lat + "&lon=" + lng + "&format=json&addressdetails=1", { headers: { "Accept-Language": "en" } }); var dd = await rr.json(); var a = dd.address || {}; var name = (a.road || a.suburb || a.city || lat.toFixed(5) + "," + lng.toFixed(5)); } catch (e) { var name = lat.toFixed(5) + "," + lng.toFixed(5); }
      return [{ id: "coord", name: name + " (" + lat.toFixed(5) + "," + lng.toFixed(5) + ")", full: name, lat: lat, lng: lng, isCoord: true }];
    }
    var res = await fetch("https://nominatim.openstreetmap.org/search?q=" + encodeURIComponent(q) + "&format=json&limit=5&addressdetails=1", { headers: { "Accept-Language": "en" } });
    var data = await res.json();
    return data.map(function (d) { var a = d.address || {}; var name = (a.road || a.pedestrian || a.suburb || a.city || d.display_name.split(",")[0]) + (a.city ? ", " + a.city : ""); return { id: d.place_id, name: name, full: d.display_name, lat: parseFloat(d.lat), lng: parseFloat(d.lon), type: d.type }; });
  } catch (e) { return []; }
}

async function revGeocode(lat, lng) {
  try {
    var r = await fetch("https://nominatim.openstreetmap.org/reverse?lat=" + lat + "&lon=" + lng + "&format=json&addressdetails=1", { headers: { "Accept-Language": "en" } });
    var d = await r.json(); var a = d.address || {};
    return { street: a.road || a.pedestrian || a.suburb || "", city: a.city || a.town || a.village || "" };
  } catch (e) { return { street: "", city: "" }; }
}

async function fetchRoute(fp, tp) {
  try {
    var url = "https://router.project-osrm.org/route/v1/driving/" + fp.lng + "," + fp.lat + ";" + tp.lng + "," + tp.lat + "?overview=full&geometries=geojson";
    var r = await fetch(url); var d = await r.json();
    if (!d.routes || !d.routes.length) return null;
    return { coords: d.routes[0].geometry.coordinates.map(function (c) { return [c[1], c[0]]; }), dist: (d.routes[0].distance / 1000).toFixed(1), dur: Math.round(d.routes[0].duration / 60) };
  } catch (e) { return null; }
}

function boardsAlongRoute(coords, markers, threshKm) {
  return markers.filter(function (m) {
    for (var i = 0; i < coords.length - 1; i++) {
      var a = coords[i], b = coords[i + 1], dx = b[0] - a[0], dy = b[1] - a[1];
      var t = dx || dy ? Math.max(0, Math.min(1, ((m.lat - a[0]) * dx + (m.lng - a[1]) * dy) / (dx * dx + dy * dy))) : 0;
      if (dkm(m.lat, m.lng, a[0] + t * dx, a[1] + t * dy) <= (threshKm || 0.4)) return true;
    }
    return false;
  });
}

function compressImage(file, maxW, maxH, quality) {
  return new Promise(function (resolve, reject) {
    var reader = new FileReader();
    reader.onload = function (ev) {
      var img = new Image();
      img.onload = function () {
        var w = img.width, h2 = img.height;
        if (w > maxW) { h2 = Math.round(h2 * maxW / w); w = maxW; }
        if (h2 > maxH) { w = Math.round(w * maxH / h2); h2 = maxH; }
        var canvas = document.createElement("canvas"); canvas.width = w; canvas.height = h2;
        var ctx = canvas.getContext("2d"); ctx.drawImage(img, 0, 0, w, h2);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = reject; img.src = ev.target.result;
    };
    reader.onerror = reject; reader.readAsDataURL(file);
  });
}

// ─── MAP HELPERS ──────────────────────────────────────────────────────────────
function FlyTo(p) { var map = useMap(); useEffect(function () { if (p.target && p.target.lat !== undefined && p.target.lng !== undefined && !isNaN(p.target.lat) && !isNaN(p.target.lng)) map.flyTo([p.target.lat, p.target.lng], p.zoom || 13, { duration: 1.2 }); }, [p.target]); return null; }

function ClickHandler(p) {
  useMapEvents({
    click: function (ev) {
      // Never add a pin from a map marker click (Leaflet fires map click too)
      if (ev.originalEvent && ev.originalEvent._fromMarker) return;
      if (p.role === "admin" || p.role === "vendor") {
        p.onPending(ev.latlng);
      } else if (p.routeMode) {
        p.onRoute(ev.latlng);
      }
    }
  });
  return null;
}

// ─── NOTIFICATION BELL ────────────────────────────────────────────────────────
function NotificationBell(p) {
  var [open, setOpen] = useState(false);
  var unread = p.notifications.filter(function (n) { return !n.read; }).length;
  var ref = React.useRef(null);
  React.useEffect(function () {
    if (!open) return;
    function handler(e) { if (ref.current && !ref.current.contains(e.target)) setOpen(false); }
    document.addEventListener("mousedown", handler);
    return function () { document.removeEventListener("mousedown", handler); };
  }, [open]);
  return h("div", { style: { position: "relative" }, ref: ref },
    h("button", {
      onClick: function () { setOpen(function (x) { return !x; }); if (!open) p.onMarkRead(); },
      style: { width: 32, height: 32, borderRadius: "50%", background: "var(--bg-solid)", border: "1px solid var(--border-light)", color: "var(--text-primary)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", position: "relative" }
    },
      h(PremiumIcon, { name: "bell", size: 20 }),
      unread > 0 && h("div", { style: { position: "absolute", top: -2, right: -2, width: 16, height: 16, borderRadius: "50%", background: "#ef4444", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "9px", fontWeight: 900, color: "#fff", border: "1.5px solid rgba(255,255,255,0.3)" } }, unread > 9 ? "9+" : unread)
    ),
    open && h("div", { style: { position: "fixed", top: 60, left: 16, width: 300, background: "#fff", borderRadius: "14px", boxShadow: "0 8px 30px rgba(0,0,0,0.25)", zIndex: 9999, overflow: "hidden", border: "1px solid #e2e8f0" } },
      h("div", { style: { padding: "12px 14px", borderBottom: "1px solid #f1f5f9", fontWeight: 800, fontSize: "13px", color: "#0f172a", display: "flex", justifyContent: "space-between", alignItems: "center" } },
        h("div", null,
          h("span", null, "Notifications "),
          unread > 0 && h("span", { style: { fontSize: "11px", fontWeight: 700, color: "#fff", background: "#ef4444", padding: "1px 7px", borderRadius: "99px", marginLeft: "4px" } }, unread + " new")
        ),
        h("div", { style: { display: "flex", gap: "6px", alignItems: "center" } },
          p.notifications.length > 0 && h("button", { onClick: function () { p.onClear && p.onClear(); }, style: { background: "none", border: "none", cursor: "pointer", fontSize: "10px", color: "#94a3b8", fontFamily: "inherit", fontWeight: 600 } }, "Clear all"),
          h("button", { onClick: function () { setOpen(false); }, style: { background: "none", border: "none", cursor: "pointer", fontSize: "16px", color: "#94a3b8", lineHeight: 1, padding: "0 2px" } }, "×")
        )
      ),
      h("div", { style: { maxHeight: 360, overflowY: "auto" } },
        p.notifications.length === 0
          ? h("div", { style: { padding: "24px", textAlign: "center", fontSize: "12px", color: "#94a3b8" } }, "No notifications yet")
          : p.notifications.slice().reverse().map(function (n, i) {
            return h("div", { key: i, style: { padding: "11px 14px", borderBottom: "1px solid #f8fafc", background: n.read ? "#fff" : "#f0f9ff" } },
              h("div", { style: { display: "flex", alignItems: "flex-start", gap: "8px" } },
                h("div", { style: { width: 8, height: 8, borderRadius: "50%", background: n.read ? "#e2e8f0" : "#2563eb", flexShrink: 0, marginTop: 3 } }),
                h("div", { style: { flex: 1 } },
                  h("div", { style: { fontSize: "12px", fontWeight: 700, color: "#0f172a", marginBottom: "2px" } }, n.title),
                  h("div", { style: { fontSize: "11px", color: "#64748b" } }, n.body),
                  h("div", { style: { fontSize: "10px", color: "#94a3b8", marginTop: "3px" } }, new Date(n.at).toLocaleTimeString())
                )
              )
            );
          })
      )
    )
  );
}

// ─── LOGIN SCREEN ─────────────────────────────────────────────────────────────
function LoginScreen(p) {
  var [email, setEmail] = useState("");
  var [pass, setPass] = useState("");
  var [err, setErr] = useState("");
  var [loading, setLoading] = useState(false);
  function handleLogin() {
    setErr(""); setLoading(true);
    setTimeout(function () {
      var user = USERS.find(function (u) { return u.email === email.trim() && u.pass === pass; });
      if (user) p.onLogin(user.role, user);
      else { setErr("Invalid email or password."); setLoading(false); }
    }, 600);
  }
  return h("div", { style: { minHeight: "100vh", background: "var(--bg-main)" } },
    h("div", { style: { height: "100vh", width: "100vw", display: "flex", alignItems: "center", justifyContent: "center", position: "relative", overflow: "hidden", background: "transparent" } },
      h("div", { style: { position: "absolute", top: -150, left: -100, width: 400, height: 400, background: "var(--brand-color)", borderRadius: "50%", filter: "blur(120px)", opacity: 0.3, zIndex: 0 } }),
      h("div", { style: { position: "absolute", bottom: -150, right: -100, width: 500, height: 500, background: "#F43F5E", borderRadius: "50%", filter: "blur(140px)", opacity: 0.2, zIndex: 0 } }),

    h("div", { className: "animate-fade-up", style: { width: "100%", maxWidth: "420px", padding: "0 20px", zIndex: 10 } },
      h("div", { style: { textAlign: "center", marginBottom: "32px" } },
        h("div", { style: { width: 64, height: 64, borderRadius: "20px", background: "var(--brand-gradient)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", boxShadow: "var(--shadow-glow)" } },
          h("div", { style: { fontSize: "28px", fontWeight: 900, color: "#fff", letterSpacing: "-1px" } }, "M")),
        h("div", { style: { fontSize: "32px", fontWeight: 900, color: "var(--text-primary)", letterSpacing: "-1px", fontFamily: "'Outfit', sans-serif" } }, "MINSL"),
        h("div", { style: { fontSize: "14px", color: "var(--text-secondary)", marginTop: "4px", fontWeight: 500 } }, "Media Industries Nexus Studio Labs")
      ),
      h("div", { className: "glass-panel", style: { padding: "36px 32px", borderRadius: "var(--border-radius-lg)" } },
        h("div", { style: { fontSize: "24px", fontWeight: 800, color: "var(--text-primary)", marginBottom: "6px" } }, "Welcome back"),
        h("div", { style: { fontSize: "14px", color: "var(--text-secondary)", marginBottom: "28px", fontWeight: 500 } }, "Log in to access your dashboard"),
        err && h("div", { style: { background: "#FFF1F2", border: "1px solid #FECDD3", borderRadius: "12px", padding: "12px", fontSize: "13px", color: "#E11D48", fontWeight: 600, marginBottom: "20px", display: "flex", alignItems: "center", gap: "8px" } }, "⚠️", err),

        h("div", { style: { fontSize: "11px", fontWeight: 800, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "8px" } }, "Email Address"),
        h("input", { className: "airbnb-input", style: { marginBottom: "20px" }, type: "email", placeholder: "admin@minsl.com", value: email, onChange: function (ev) { setEmail(ev.target.value); setErr(""); }, onKeyDown: function (ev) { if (ev.key === "Enter") handleLogin(); } }),

        h("div", { style: { fontSize: "11px", fontWeight: 800, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "8px" } }, "Password"),
        h("input", { className: "airbnb-input", style: { marginBottom: "28px" }, type: "password", placeholder: "••••••••", value: pass, onChange: function (ev) { setPass(ev.target.value); setErr(""); }, onKeyDown: function (ev) { if (ev.key === "Enter") handleLogin(); } }),

        h("button", { className: "airbnb-btn", onClick: handleLogin, disabled: loading, style: { width: "100%", padding: "16px", fontSize: "16px", borderRadius: "var(--border-radius-sm)", opacity: loading ? 0.8 : 1 } }, loading ? "Authenticating..." : "Sign In"),

        h("div", { style: { marginTop: "32px" } },
          h("div", { style: { fontSize: "11px", fontWeight: 700, color: "var(--text-tertiary)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "16px", textAlign: "center" } }, "One-Click Demo Login"),
          h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" } },
            [
              { role: "All Access", email: "admin@minsl.com", pass: "admin123", color: "#4F46E5", tag: "Admin" },
              { role: "Swamy Ads", email: "vendor1@swamyads.com", pass: "vendor123", color: "#F43F5E", tag: "Vendor" },
              { role: "City Ads", email: "vendor2@prakesads.com", pass: "city123", color: "#F43F5E", tag: "Vendor" },
              { role: "Advertiser 1", email: "user1@minsl.com", pass: "user123", color: "#10B981", tag: "Cust" },
            ].map(function (u) {
              return h("div", {
                key: u.email, onClick: function () { setEmail(u.email); setPass(u.pass); setErr(""); },
                style: { display: "flex", flexDirection: "column", padding: "10px 12px", borderRadius: "12px", cursor: "pointer", border: "1px solid rgba(226, 232, 240, 0.4)", background: "rgba(255,255,255,0.5)", transition: "var(--transition-fast)" },
                onMouseEnter: function (e) { e.currentTarget.style.borderColor = u.color; e.currentTarget.style.background = "#fff"; e.currentTarget.style.transform = "translateY(-2px)"; },
                onMouseLeave: function (e) { e.currentTarget.style.borderColor = "rgba(226, 232, 240, 0.4)"; e.currentTarget.style.background = "rgba(255,255,255,0.5)"; e.currentTarget.style.transform = "none"; }
              },
                h("span", { style: { fontSize: "9px", fontWeight: 800, color: u.color, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "2px" } }, u.tag),
                h("span", { style: { fontSize: "12px", fontWeight: 700, color: "var(--text-primary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" } }, u.role)
              );
            })
          )
        )
      )
    )
  )
);
}

// ─── PREMIUM EMPTY STATE ──────────────────────────────────────────────────────
function MobileEmptyState({ title, message, icon = "search" }) {
  return h("div", { className: "anim", style: { padding: "48px 24px", textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "16px" } },
    h("div", { style: { width: 80, height: 80, borderRadius: "32px", background: "var(--bg-muted)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "8px", boxShadow: "var(--shadow-sm)" } },
      h(PremiumIcon, { name: icon, size: 40, color: "var(--brand-color)", strokeWidth: 1.5 })
    ),
    h("div", { style: { fontSize: "20px", fontWeight: 900, color: "var(--text-primary)", letterSpacing: "-0.5px" } }, title),
    h("div", { style: { fontSize: "14px", color: "var(--text-secondary)", lineHeight: "1.6", maxWidth: "260px" } }, message),
    h("button", { 
      onClick: function() { window.location.reload(); },
      className: "airbnb-btn",
      style: { marginTop: "12px", padding: "12px 24px", fontSize: "14px" }
    }, "Refresh Results")
  );
}

// ─── BOARD CARD (Customer swipe-friendly card) ────────────────────────────────
function BoardCard(p) {
  var b = p.board, bt = BOARD_TYPES.find(function (t) { return t.type === b.type; }) || BOARD_TYPES[0];
  var av = AVAILABILITY[b.availability || "available"];
  var isSel = p.selected;
  var isMobile = window.innerWidth < 768;
  var traffic = p.traffic || "Medium";
  var tScore = trafficScore(traffic);

  return h("div", {
    className: "airbnb-card animate-fade-up glass-panel",
    style: {
      border: isSel ? "2px solid var(--brand-color)" : "1px solid var(--border-light)",
      cursor: "pointer",
      marginBottom: "20px",
      position: "relative",
      overflow: "hidden",
      borderRadius: "24px",
      boxShadow: isSel ? "0 12px 32px rgba(37,99,235,0.15)" : "var(--shadow-sm)",
      transition: "all 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)"
    },
    onClick: p.onClick
  },
    // Image Section
    b.ad
      ? h("div", { style: { position: "relative", cursor: "zoom-in", height: isMobile ? "160px" : (p.compact ? "120px" : "180px") }, onClick: function (e) { e.stopPropagation(); if (p.onLightbox) p.onLightbox(b); } },
        h("img", { src: b.ad, style: { width: "100%", height: "100%", objectFit: "cover", display: "block" }, alt: "board" }),
        h("div", { style: { position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(0,0,0,0.5), transparent 40%)", pointerEvents: "none" } }),
        h("div", { style: { position: "absolute", top: 10, right: 10, background: "rgba(255,255,255,0.95)", backdropFilter: "blur(8px)", borderRadius: "10px", width: 32, height: 32, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 12px rgba(0,0,0,0.15)" } },
          h(PremiumIcon, { name: "search", size: 16, color: "var(--brand-color)" })
        )
      )
      : h("div", { style: { height: isMobile ? "120px" : (p.compact ? "120px" : "180px"), background: "var(--bg-muted)", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", position: "relative" } },
        h("div", { style: { position: "absolute", top: "-50%", left: "-50%", width: "200%", height: "200%", background: "radial-gradient(circle at center, " + bt.color + "15 0%, transparent 60%)" } }),
        h("div", { style: { textAlign: "center", zIndex: 1 } },
          h("div", { style: { fontSize: isMobile ? "32px" : "40px", marginBottom: "4px", color: bt.color } }, h(PremiumIcon, { name: bt.svgName || "mapPin", size: "1.2em" })),
          h("div", { style: { fontSize: "10px", fontWeight: 800, color: "var(--text-secondary)", letterSpacing: "1px", textTransform: "uppercase" } }, bt.label)
        )
      ),

    // Badges
    h("div", { style: { position: "absolute", top: 10, left: 10, display: "flex", gap: "6px", zIndex: 10 } },
      h("div", { style: { fontSize: "9px", fontWeight: 900, color: "#fff", background: bt.color, padding: "3px 8px", borderRadius: "99px", boxShadow: "0 4px 12px " + bt.color + "40", textTransform: "uppercase" } }, bt.label),
      h("div", { style: { display: "flex", alignItems: "center", gap: "4px", padding: "3px 8px", borderRadius: "99px", background: "var(--bg-surface)", border: "1px solid var(--border-light)", backdropFilter: "blur(10px)" } },
        h("div", { style: { width: 5, height: 5, borderRadius: "50%", background: av.dot } }),
        h("span", { style: { fontSize: "9px", fontWeight: 800, color: av.color, textTransform: "uppercase" } }, av.label)
      )
    ),

    // Content Section
    h("div", { style: { padding: isMobile ? "14px" : "20px" } },
      h("div", { style: { marginBottom: "12px" } },
        h("div", { style: { fontSize: isMobile ? "16px" : "18px", fontWeight: 900, color: "var(--text-primary)", letterSpacing: "-0.5px", marginBottom: "2px" } }, b.label || bt.label),
        h("div", { style: { fontSize: "12px", color: "var(--text-secondary)", fontWeight: 600, display: "flex", alignItems: "center", gap: "4px" } },
          h(PremiumIcon, { name: "mapPin", size: 12, color: "var(--brand-color)" }),
          b.city || "Strategic Location"
        )
      ),

      // Stats Grid
      h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginBottom: "16px" } },
        h("div", { style: { background: "var(--bg-main)", padding: "10px", borderRadius: "14px", border: "1px solid var(--border-light)" } },
          h("div", { style: { fontSize: "8px", color: "var(--text-tertiary)", fontWeight: 800, textTransform: "uppercase", marginBottom: "2px" } }, "Price/mo"),
          h("div", { style: { fontSize: "14px", fontWeight: 900, color: "var(--brand-color)" } }, b.price > 0 ? "₹" + b.price.toLocaleString() : "TBD")
        ),
        h("div", { style: { background: "var(--bg-main)", padding: "10px", borderRadius: "14px", border: "1px solid var(--border-light)" } },
          h("div", { style: { fontSize: "8px", color: "var(--text-tertiary)", fontWeight: 800, textTransform: "uppercase", marginBottom: "2px" } }, "Reach"),
          h("div", { style: { fontSize: "14px", fontWeight: 900, color: "#10B981" } }, b.reach > 0 ? (b.reach >= 1000 ? Math.round(b.reach / 1000) + "K" : b.reach) : "5K+")
        )
      ),

      // Action Buttons
      (p.onSelect || p.onEnquiry) && h("div", { style: { display: "flex", gap: "6px" } },
        p.onSelect && h("button", {
          className: "airbnb-btn",
          onClick: function (e) { e.stopPropagation(); p.onSelect(b); },
          style: { 
            flex: 2, 
            padding: "12px", 
            borderRadius: "12px", 
            background: isSel ? "var(--text-primary)" : "var(--brand-gradient)",
            fontSize: "13px",
            fontWeight: 800
          }
        }, isSel ? "✓ Selected" : "Add to Plan"),
        h("button", {
          onClick: function (e) { e.stopPropagation(); p.onEnquiry(b); },
          style: { 
            flex: 1, 
            padding: "12px", 
            borderRadius: "12px", 
            background: "var(--bg-solid)", 
            color: "var(--text-primary)", 
            border: "1px solid var(--border-light)",
            fontSize: "13px",
            fontWeight: 700,
            cursor: "pointer"
          }
        }, "Enquiry")
      )
    )
  );
}

// ─── CAMPAIGN PANEL ───────────────────────────────────────────────────────────
function CampaignPanel(p) {
  var boards = p.boards || [];
  var total = boards.reduce(function (s, b) { return s + b.price; }, 0);
  var reach = boards.reduce(function (s, b) { return s + (b.reach || 0); }, 0);
  var [days, setDays] = useState(30);
  var [name, setCname] = useState("");
  var [isMaximized, setIsMaximized] = useState(false);
  var [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  var [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  var [endDate, setEndDate] = useState(new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0]);

  useEffect(function() {
    var s = new Date(startDate);
    var e = new Date(endDate);
    var diff = Math.round((e - s) / (86400000));
    setDays(diff > 0 ? diff : 1);
  }, [startDate, endDate]);

  useEffect(function() {
    var handler = function() { setIsMobile(window.innerWidth < 768); };
    window.addEventListener("resize", handler);
    return function() { window.removeEventListener("resize", handler); };
  }, []);

  if (!boards.length) return null;
  var rightOff = p.rightOffset || 0;

  // Responsive styles
  var outerStyle = {
    position: "fixed",
    bottom: isMobile ? "calc(70px + var(--safe-bottom))" : 0,
    left: isMobile ? 0 : 320,
    right: isMobile ? 0 : rightOff,
    zIndex: 1100,
    background: isMobile ? "rgba(255, 255, 255, 0.98)" : "var(--panel-gradient)",
    backdropFilter: "blur(40px) saturate(180%)",
    borderTop: "1px solid rgba(0, 0, 0, 0.05)",
    boxShadow: "0 -10px 40px rgba(0,0,0,0.12)",
    padding: isMobile ? "12px 16px" : "16px 24px",
    display: "flex",
    flexDirection: "column",
    gap: isMobile ? "12px" : "16px",
    borderRadius: isMobile ? (isMaximized ? "32px 32px 0 0" : "20px 20px 0 0") : (isMaximized ? "24px 24px 0 0" : "0"),
    transition: "var(--transition-normal)",
    maxHeight: isMaximized ? "75vh" : "auto"
  };

  return h("div", { className: "animate-fade-up", style: outerStyle },
    h("div", { style: { display: "flex", flexDirection: isMobile ? "column" : "row", alignItems: isMobile ? "stretch" : "center", gap: "12px" } },
      // Metrics Row (Scrollable on mobile)
      h("div", { 
        style: { 
          display: "flex", 
          gap: "10px", 
          alignItems: "center", 
          flex: 1, 
          overflowX: isMobile ? "auto" : "visible",
          paddingBottom: isMobile ? "4px" : "0",
          scrollbarWidth: "none",
          msOverflowStyle: "none"
        } 
      },
        h("div", { style: { background: "linear-gradient(135deg, rgba(79, 70, 229, 0.08), rgba(79, 70, 229, 0.04))", borderRadius: "10px", padding: "6px 12px", border: "1px solid rgba(79, 70, 229, 0.15)", flexShrink: 0 } },
          h("div", { style: { fontSize: "9px", fontWeight: 800, color: "var(--brand-color)", textTransform: "uppercase", letterSpacing: "0.5px" } }, "Campaign"),
          h("div", { style: { fontSize: "14px", fontWeight: 900, color: "var(--text-primary)" } }, boards.length + " Boards")),
        h("div", { style: { background: "linear-gradient(135deg, rgba(16, 185, 129, 0.08), rgba(16, 185, 129, 0.04))", borderRadius: "10px", padding: "6px 12px", border: "1px solid rgba(16, 185, 129, 0.15)", flexShrink: 0 } },
          h("div", { style: { fontSize: "9px", fontWeight: 800, color: "#10B981", textTransform: "uppercase", letterSpacing: "0.5px" } }, "Budget"),
          h("div", { style: { fontSize: "14px", fontWeight: 900, color: "var(--text-primary)" } }, "₹" + total.toLocaleString())),
        h("div", { style: { background: "linear-gradient(135deg, rgba(139, 92, 246, 0.08), rgba(139, 92, 246, 0.04))", borderRadius: "10px", padding: "6px 12px", border: "1px solid rgba(139, 92, 246, 0.15)", flexShrink: 0 } },
          h("div", { style: { fontSize: "9px", fontWeight: 800, color: "#8B5CF6", textTransform: "uppercase", letterSpacing: "0.5px" } }, "Reach"),
          h("div", { style: { fontSize: "14px", fontWeight: 900, color: "var(--text-primary)" } }, (reach >= 1000 ? Math.round(reach / 1000) + "K" : reach || "--") + "/day")),
        
        !isMobile && p.role === "customer" && h("div", { style: { fontSize: "11px", color: "var(--text-secondary)", background: "var(--bg-main)", borderRadius: "var(--border-radius-xs)", padding: "6px 12px", border: "1px solid var(--border-light)", whiteSpace: "nowrap", fontWeight: 600 } }, 
          h("div", { style: { display: "flex", alignItems: "center", gap: "4px" } }, h(PremiumIcon, { name: "clipboard", size: 14 }), "Verify Selection"))
      ),

      // Input and Controls Row
      h("div", { style: { display: "flex", gap: "8px", alignItems: "center", justifyContent: "space-between", flexWrap: isMobile ? "wrap" : "nowrap" } },
        h("input", {
          value: name, onChange: function (ev) { setCname(ev.target.value); }, placeholder: p.role === "customer" ? "Enquiry title..." : "Campaign name...",
          style: { padding: "10px 14px", border: "1.5px solid #e2e8f0", borderRadius: "10px", fontFamily: "inherit", fontSize: "13px", color: "var(--text-primary)", outline: "none", width: isMobile ? "100%" : 160, fontWeight: 500, background: "#fff" }
        }),
        h("div", { style: { display: "flex", gap: "8px", alignItems: "center", background: "var(--bg-main)", padding: "4px 10px", borderRadius: "12px", border: "1px solid var(--border-light)" } },
          h("div", { style: { display: "flex", flexDirection: "column" } },
            h("label", { style: { fontSize: "8px", fontWeight: 800, color: "var(--text-tertiary)", textTransform: "uppercase" } }, "Start"),
            h("input", { type: "date", value: startDate, onChange: function(e) { setStartDate(e.target.value); }, style: { border: "none", background: "transparent", fontSize: "11px", fontWeight: 700, color: "var(--text-primary)", outline: "none", padding: 0 } })
          ),
          h("div", { style: { width: "1px", height: "14px", background: "var(--border-light)" } }),
          h("div", { style: { display: "flex", flexDirection: "column" } },
            h("label", { style: { fontSize: "8px", fontWeight: 800, color: "var(--text-tertiary)", textTransform: "uppercase" } }, "End"),
            h("input", { type: "date", value: endDate, onChange: function(e) { setEndDate(e.target.value); }, style: { border: "none", background: "transparent", fontSize: "11px", fontWeight: 700, color: "var(--text-primary)", outline: "none", padding: 0 } })
          )
        ),
        h("div", { style: { display: "flex", gap: "4px", background: "var(--bg-main)", padding: "3px", borderRadius: "10px", border: "1px solid var(--border-light)" } },
          [[7, "7d"], [15, "15d"], [30, "1mo"]].map(function (v) {
            var active = days === v[0];
            return h("button", {
              key: v[0], onClick: function () { 
                var newEnd = new Date(new Date(startDate).getTime() + v[0] * 86400000).toISOString().split('T')[0];
                setEndDate(newEnd);
              },
              style: { padding: "6px 10px", borderRadius: "8px", border: "none", background: active ? "var(--brand-gradient)" : "transparent", color: active ? "#fff" : "var(--text-secondary)", fontSize: "11px", fontWeight: 800, cursor: "pointer", transition: "var(--transition-fast)" }
            }, v[1]);
          })
        )
      ),

      // Actions Row
      h("div", { style: { display: "flex", gap: "8px", alignItems: "center", justifyContent: isMobile ? "space-between" : "flex-end" } },
        h("button", { 
          onClick: function () { setIsMaximized(!isMaximized); }, 
          style: { flex: 1, padding: "12px", borderRadius: "12px", border: "1px solid var(--border-light)", background: "var(--bg-main)", color: "var(--text-primary)", cursor: "pointer", fontSize: "13px", fontWeight: 800 } 
        }, isMaximized ? "▼ Minimize" : "▲ Show Boards"),
        
        p.role === "customer"
          ? h("button", { className: "airbnb-btn", onClick: function () { p.onEnquire(name, days, { start: startDate, end: endDate }); }, style: { flex: 2, padding: "12px", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" } },
            h(PremiumIcon, { name: "mail", size: 16 }), "Send Enquiry")
          : h("button", { className: "airbnb-btn", onClick: function () { p.onBook(name, days, { start: startDate, end: endDate }); }, style: { flex: 2, padding: "12px", background: "linear-gradient(135deg,#059669,#10b981)" } }, "Book Now"),
        
        h("button", { onClick: p.onClear, style: { padding: "12px", borderRadius: "12px", border: "1px solid #FECDD3", background: "#FFF1F2", color: "#E11D48", cursor: "pointer", fontSize: "13px", fontWeight: 800 } }, "Clear")
      )
    ),

    isMaximized && h("div", { style: { flex: 1, overflowY: "auto", borderTop: "1px solid var(--border-light)", marginTop: "8px", paddingTop: "12px", display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(auto-fill, minmax(240px, 1fr))", gap: "10px" } },
      boards.map(function (b) {
        return h("div", { className: "animate-fade-up", key: b.id, style: { padding: "10px", border: "1px solid var(--border-light)", borderRadius: "14px", background: "#fff", display: "flex", gap: "12px", alignItems: "center" } },
          h("div", { style: { width: 44, height: 44, borderRadius: "10px", background: "var(--bg-main)", overflow: "hidden", border: "1px solid var(--border-light)" } }, b.ad ? h("img", { src: b.ad, style: { width: "100%", height: "100%", objectFit: "cover" } }) : h("div", { style: { display: "flex", alignItems: "center", justifyContent: "center", height: "100%", fontSize: "18px" } }, h(PremiumIcon, { name: "mapPin" }))),
          h("div", { style: { flex: 1, minWidth: 0 } },
            h("div", { style: { fontSize: "13px", fontWeight: 800, color: "var(--text-primary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" } }, b.label || "Board"),
            h("div", { style: { fontSize: "11px", color: "var(--text-secondary)", fontWeight: 600 } }, "₹" + (b.price || 0).toLocaleString())
          )
        );
      })
    )
  );
}

// ─── SIMULATOR MODAL ──────────────────────────────────────────────────────────
function SimulatorModal(p) {
  var boards = p.boards || []; var days = p.days || 30;
  var total = boards.reduce(function (s, b) { return s + b.price; }, 0);
  var reach = boards.reduce(function (s, b) { return s + (b.dailyViews || b.reach || 0); }, 0);
  var adj = Math.round(reach * (p.weatherImpact || 1));
  var imp = adj * days;
  var cpm = total > 0 && reach > 0 ? Math.round((total / reach) * 1000) : 0;
  var cities = [...new Set(boards.map(function (b) { return b.city || "Unknown"; }))];
  return h("div", { style: { position: "fixed", inset: 0, background: "var(--bg-modal)", zIndex: 3000, display: "flex", alignItems: "center", justifyContent: "center", padding: "20px", backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)" }, onClick: p.onClose },
    h("div", { className: "animate-modal glass-panel", style: { borderRadius: "24px", width: "100%", maxWidth: "520px", maxHeight: "85vh", display: "flex", flexDirection: "column", overflow: "hidden", border: "1px solid rgba(255,255,255,0.2)", boxShadow: "0 24px 60px rgba(0,0,0,0.4)" }, onClick: function (e) { e.stopPropagation(); } },
      h("div", { style: { background: "linear-gradient(135deg,#0f172a,#1e293b)", padding: "24px 28px", display: "flex", justifyContent: "space-between", alignItems: "flex-start", position: "relative" } },
        h("div", null,
          h("div", { style: { fontSize: "11px", color: "rgba(255,255,255,0.7)", textTransform: "uppercase", letterSpacing: "1.2px", fontWeight: 800, marginBottom: "8px" } }, "Campaign Simulator"),
          h("div", { style: { fontSize: "32px", fontWeight: 900, color: "#fff", letterSpacing: "-1px" } }, "Rs." + total.toLocaleString()),
          h("div", { style: { fontSize: "13px", color: "rgba(255,255,255,0.6)", marginTop: "4px", fontWeight: 500 } }, boards.length + " boards selected • " + days + " days campaign")
        ),
        h("button", { onClick: p.onClose, style: { background: "rgba(255,255,255,0.1)", border: "none", color: "#fff", borderRadius: "50%", width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", fontSize: "20px", transition: "var(--transition-fast)" }, onMouseEnter: function (e) { e.currentTarget.style.background = "rgba(255,255,255,0.2)"; }, onMouseLeave: function (e) { e.currentTarget.style.background = "rgba(255,255,255,0.1)"; } }, "×")
      ),
      h("div", { style: { padding: "28px", display: "flex", flexDirection: "column", gap: "20px", overflowY: "auto" } },
        h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" } },
          [{ l: "Total Impressions", v: imp >= 1000000 ? Math.round(imp / 1000000) + "M" : Math.round(imp / 1000) + "K", sub: "over " + days + " days", c: "#4F46E5", bg: "rgba(79, 70, 229, 0.08)", border: "rgba(79, 70, 229, 0.2)" },
          { l: "Daily Adj. Reach", v: adj >= 1000 ? Math.round(adj / 1000) + "K" : adj || "--", sub: "weather adjusted", c: "#10B981", bg: "rgba(16, 185, 129, 0.08)", border: "rgba(16, 185, 129, 0.2)" },
          { l: "Est. CPM", v: cpm > 0 ? "Rs." + cpm.toLocaleString() : "--", sub: "cost per 1k views", c: "#F59E0B", bg: "rgba(245, 158, 11, 0.08)", border: "rgba(245, 158, 11, 0.2)" },
          { l: "Locations", v: cities.length, sub: cities.slice(0, 2).join(", ") + (cities.length > 2 ? "..." : ""), c: "#8B5CF6", bg: "rgba(139, 92, 246, 0.08)", border: "rgba(139, 92, 246, 0.2)" }
          ].map(function (s) { return h("div", { key: s.l, style: { background: s.bg, borderRadius: "16px", padding: "16px", border: "1px solid " + s.border, transition: "var(--transition-fast)" } }, h("div", { style: { fontSize: "10px", fontWeight: 800, color: s.c, textTransform: "uppercase", letterSpacing: "0.8px", opacity: 0.9, marginBottom: "8px" } }, s.l), h("div", { style: { fontSize: "26px", fontWeight: 900, color: s.c, letterSpacing: "-1px" } }, s.v), h("div", { style: { fontSize: "11px", color: s.c, opacity: 0.7, marginTop: "4px", fontWeight: 500 } }, s.sub)); })
        ),
        h("div", { style: { background: "var(--bg-main)", borderRadius: "16px", padding: "20px", border: "1px solid var(--border-light)" } },
          h("div", { style: { fontSize: "12px", fontWeight: 800, color: "var(--text-secondary)", marginBottom: "16px", textTransform: "uppercase", letterSpacing: "1px" } }, "Selected Boards"),
          h("div", { style: { display: "flex", flexDirection: "column", gap: "8px" } },
            boards.map(function (b, i) {
              var bt = BOARD_TYPES.find(function (t) { return t.type === b.type; }) || BOARD_TYPES[0];
              return h("div", { key: b.id, style: { display: "flex", alignItems: "center", gap: "10px", padding: "10px", background: "var(--bg-solid)", borderRadius: "10px", border: "1px solid var(--border-light)", boxShadow: "0 2px 4px rgba(0,0,0,0.02)" } },
                h(PremiumIcon, { name: bt.svgName, size: 20, color: "var(--brand-color)" }),
                h("div", { style: { flex: 1, overflow: "hidden" } },
                  h("div", { style: { fontSize: "13px", fontWeight: 700, color: "var(--text-primary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, b.label || bt.label),
                  h("div", { style: { fontSize: "11px", fontWeight: 500, color: "var(--text-tertiary)", marginTop: "2px" } }, b.city)
                ),
                h("div", { style: { fontSize: "13px", fontWeight: 800, color: "#10B981" } }, "Rs." + b.price.toLocaleString()),
                h("button", { onClick: function () { p.onRemove(b.id); }, style: { background: "#FFF1F2", border: "1px solid #FECDD3", borderRadius: "8px", color: "#E11D48", cursor: "pointer", fontSize: "11px", fontWeight: 700, padding: "6px 10px", transition: "var(--transition-fast)" }, onMouseEnter: function (e) { e.currentTarget.style.background = "#FFE4E6"; }, onMouseLeave: function (e) { e.currentTarget.style.background = "#FFF1F2"; } }, "Remove")
              );
            })
          )
        ),
        h("button", { className: "airbnb-btn", onClick: p.onClose, style: { width: "100%", padding: "16px", fontSize: "15px", borderRadius: "12px", background: "var(--text-primary)", boxShadow: "none" } }, "Done & Close")
      )
    )
  );
}

// ─── COMPARISON MODAL ─────────────────────────────────────────────────────────────
function ComparisonModal(p) {
  var boards = p.boards || [];
  return h("div", { style: { position: "fixed", inset: 0, background: "var(--bg-modal)", zIndex: 3000, display: "flex", alignItems: "center", justifyContent: "center", padding: "20px", backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)" }, onClick: p.onClose },
    h("div", { className: "animate-modal glass-panel", style: { borderRadius: "24px", width: "100%", maxWidth: "900px", maxHeight: "85vh", display: "flex", flexDirection: "column", overflow: "hidden", border: "1px solid var(--panel-border)", boxShadow: "var(--shadow-lg)" }, onClick: function (e) { e.stopPropagation(); } },
      h("div", { style: { background: "var(--brand-gradient)", padding: "24px 28px", display: "flex", justifyContent: "space-between", alignItems: "center", color: "#fff" } },
        h("div", { style: { fontSize: "24px", fontWeight: 900 } }, "Compare Boards"),
        h("button", { onClick: p.onClose, style: { background: "transparent", border: "none", color: "#fff", cursor: "pointer", fontSize: "24px" } }, "×")
      ),
      h("div", { style: { padding: "28px", overflowX: "auto", display: "flex", gap: "20px" } },
        boards.map(function (b) {
          var bt = BOARD_TYPES.find(function (t) { return t.type === b.type; }) || BOARD_TYPES[0];
          return h("div", { key: b.id, style: { flex: "0 0 280px", maxWidth: "280px", display: "flex", flexDirection: "column", gap: "16px", background: "var(--bg-solid)", borderRadius: "16px", padding: "16px", border: "1px solid var(--border-light)" } },
            b.ad
              ? h("img", { src: b.ad, style: { width: "100%", height: "140px", objectFit: "cover", borderRadius: "12px" } })
              : h("div", { style: { height: "140px", background: "#f1f5f9", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "12px", fontSize: "32px" } }, h(PremiumIcon, { name: bt.svgName || "mapPin", size: "1em" })),
            h("div", { style: { fontSize: "16px", fontWeight: 800, color: "var(--text-primary)" } }, b.label),
            h("div", { style: { display: "grid", gridTemplateColumns: "80px 1fr", gap: "8px", fontSize: "13px" } },
              h("span", { style: { color: "var(--text-secondary)", fontWeight: 700 } }, "Price:"),
              h("span", { style: { color: "#10B981", fontWeight: 900 } }, "Rs. " + b.price.toLocaleString()),

              h("span", { style: { color: "var(--text-secondary)", fontWeight: 700 } }, "Reach:"),
              h("span", { style: { color: "var(--text-primary)", fontWeight: 600 } }, (b.reach || 0) + "/day"),

              h("span", { style: { color: "var(--text-secondary)", fontWeight: 700 } }, "Type:"),
              h("span", { style: { color: "var(--text-primary)", fontWeight: 600 } }, bt.label),

              h("span", { style: { color: "var(--text-secondary)", fontWeight: 700 } }, "Size:"),
              h("span", { style: { color: "var(--text-primary)", fontWeight: 600 } }, b.width ? b.width + "x" + b.height + " ft" : "--"),

              h("span", { style: { color: "var(--text-secondary)", fontWeight: 700 } }, "City:"),
              h("span", { style: { color: "var(--text-primary)", fontWeight: 600 } }, b.city || "--")
            ),
            h("button", { className: "airbnb-btn", onClick: function () { p.onRemove(b.id); }, style: { marginTop: "auto", background: "transparent", color: "#EF4444", border: "1px solid #EF4444", boxShadow: "none" } }, "Remove")
          );
        })
      )
    )
  );
}

// ─── ENQUIRY FORM ─────────────────────────────────────────────────────────────
function EnquiryModal(p) {
  var [form, setForm] = useState({ 
    name: p.loginUserName || "", 
    company: "", 
    phone: "", 
    email: p.loginUserEmail || "", 
    budget: "", 
    startDate: p.initialStartDate || "", 
    endDate: p.initialEndDate || "", 
    message: "" 
  });
  var [duration, setDuration] = useState(30);

  useEffect(function() {
    if (form.startDate && form.endDate) {
      var s = new Date(form.startDate);
      var e = new Date(form.endDate);
      var diff = Math.round((e - s) / 86400000);
      setDuration(diff > 0 ? diff : 1);
    }
  }, [form.startDate, form.endDate]);
  var [done, setDone] = useState(false);
  var [saving, setSaving] = useState(false);
  var [err, setErr] = useState("");
  function upd(k, v) { setForm(function (d) { return Object.assign({}, d, { [k]: v }); }); }
  async function submit() {
    if (!form.name || !form.phone || !form.email) { setErr("Name, phone and email required"); return; }
    setSaving(true);
    var inq = Object.assign({}, form, {
      id: Date.now(),
      boards: (function () {
        var list = p.boards || [];
        // If single board enquiry, add it to the list
        if (p.board && list.length === 0) list = [p.board];
        return list.map(function (b) {
          return {
            id: b.id || 0, label: b.label || "", type: b.type || "", city: b.city || "",
            price: b.price || 0, reach: b.reach || 0,
            lat: b.lat || 0, lng: b.lng || 0,
            size: (b.width && b.height ? b.width + "x" + b.height + " ft" : ""),
            subtype: b.subtype || "", availability: b.availability || "available"
          };
        });
      })(),
      boardLabel: p.board ? p.board.label : "", boardCity: p.board ? p.board.city : "", boardType: p.board ? p.board.type : "",
      boardPrice: p.board ? p.board.price : "", boardReach: p.board ? p.board.reach : "",
      boardId: p.board ? p.board.id : (p.boards && p.boards.length === 1 ? p.boards[0].id : ""),
      vendorId: p.board ? p.board.vendorId || "" : (p.boards && p.boards.length === 1 ? p.boards[0].vendorId || "" : ""),
      vendorEmail: p.board ? p.board.vendorEmail || "" : (p.boards && p.boards.length === 1 ? p.boards[0].vendorEmail || "" : ""),
      vendorName: p.board ? p.board.vendorName || "" : (p.boards && p.boards.length === 1 ? p.boards[0].vendorName || "" : ""),
      submittedAt: new Date().toISOString(), status: "new",
      submittedByEmail: p.loginUserEmail || "",
      submittedByName: p.loginUserName || ""
    });
    try { await p.onSubmit(inq); setDone(true); } catch (e) { setErr("Failed. Try again."); }
    setSaving(false);
  }
  var inp = { width: "100%", padding: "12px 14px", border: "2px solid #e2e8f0", borderRadius: "10px", fontFamily: "inherit", fontSize: "14px", color: "var(--text-primary)", outline: "none", background: "var(--bg-main)", transition: "var(--transition-fast)" };
  var lbl = { fontSize: "11px", fontWeight: 800, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "6px", display: "block" };

  // Results screen after submission
  if (done) {
    var total = (p.boards || []).reduce(function (s, b) { return s + b.price; }, 0);
    var reach2 = (p.boards || []).reduce(function (s, b) { return s + (b.reach || 0); }, 0);
    return h("div", { style: { position: "fixed", inset: 0, background: "var(--bg-modal)", zIndex: 3000, display: "flex", alignItems: "center", justifyContent: "center", padding: "20px", backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)" } },
      h("div", { className: "animate-modal glass-panel", style: { borderRadius: "24px", padding: "40px 32px", maxWidth: "420px", width: "100%", textAlign: "center", boxShadow: "0 24px 60px rgba(0,0,0,0.4)", border: "1px solid rgba(255,255,255,0.2)" } },
        h("div", { style: { fontSize: "64px", marginBottom: "16px", textShadow: "0 10px 30px rgba(16,185,129,0.3)" } }, h(PremiumIcon, { name: "sparkle" })),
        h("div", { style: { fontSize: "28px", fontWeight: 900, color: "var(--text-primary)", marginBottom: "8px", letterSpacing: "-0.5px" } }, "Enquiry Submitted!"),
        h("div", { style: { fontSize: "15px", color: "var(--text-secondary)", marginBottom: "28px" } }, "We'll be in touch within 24 hours to discuss your campaign."),
        (p.boards || []).length > 0 && h("div", { style: { background: "var(--bg-main)", borderRadius: "16px", padding: "20px", marginBottom: "24px", border: "1px solid var(--border-light)", textAlign: "left" } },
          h("div", { style: { fontSize: "11px", fontWeight: 800, color: "var(--text-tertiary)", textTransform: "uppercase", marginBottom: "16px", letterSpacing: "1px" } }, "Campaign Summary"),
          h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" } },
            [{ l: "Boards", v: (p.boards || []).length }, { l: "Total/mo", v: "Rs." + (total > 0 ? total.toLocaleString() : "TBD") }, { l: "Reach/day", v: reach2 >= 1000 ? Math.round(reach2 / 1000) + "K" : (reach2 || "--") }, { l: "Dates", v: (form.startDate && form.endDate) ? (new Date(form.startDate).toLocaleDateString() + " - " + new Date(form.endDate).toLocaleDateString()) : (form.duration + " days") }].map(function (s) {
              return h("div", { key: s.l, style: { background: "var(--bg-solid)", borderRadius: "12px", padding: "12px", border: "1px solid var(--border-light)", textAlign: "center", boxShadow: "0 2px 4px rgba(0,0,0,0.02)" } },
                h("div", { style: { fontSize: "16px", fontWeight: 900, color: "var(--text-primary)" } }, s.v),
                h("div", { style: { fontSize: "10px", color: "var(--text-secondary)", fontWeight: 700, textTransform: "uppercase", marginTop: "4px", letterSpacing: "0.5px" } }, s.l)
              );
            })
          )
        ),
        h("button", { className: "airbnb-btn", onClick: p.onClose, style: { padding: "14px 32px", fontSize: "15px", width: "100%", borderRadius: "12px", background: "var(--brand-gradient)", color: "#fff" } }, "OK")
      )
    );
  }

  return h("div", { style: { position: "fixed", inset: 0, background: "var(--bg-modal)", zIndex: 3000, display: "flex", alignItems: "center", justifyContent: "center", padding: "20px", backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)" }, onClick: p.onClose },
    h("div", { className: "animate-modal glass-panel", style: { borderRadius: "24px", width: "100%", maxWidth: "480px", maxHeight: "90vh", overflowY: "auto", boxShadow: "0 24px 60px rgba(0,0,0,0.4)", border: "1px solid rgba(255,255,255,0.2)" }, onClick: function (e) { e.stopPropagation(); } },
      h("div", { style: { background: "var(--brand-gradient)", padding: "24px 28px", display: "flex", alignItems: "center", justifyContent: "space-between" } },
        h("div", null,
          h("div", { style: { fontSize: "24px", fontWeight: 900, color: "#fff", letterSpacing: "-0.5px" } }, "Send Enquiry"),
          h("div", { style: { fontSize: "13px", color: "rgba(255,255,255,0.8)", marginTop: "4px", fontWeight: 500 } }, p.board ? ("For: " + p.board.label) : (p.boards && p.boards.length ? p.boards.length + " boards selected" : "General"))
        ),
        h("button", { onClick: p.onClose, style: { background: "rgba(255,255,255,0.15)", border: "none", color: "#fff", borderRadius: "50%", width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", fontSize: "20px", transition: "var(--transition-fast)" }, onMouseEnter: function (e) { e.currentTarget.style.background = "rgba(255,255,255,0.25)"; }, onMouseLeave: function (e) { e.currentTarget.style.background = "rgba(255,255,255,0.15)"; } }, "×")
      ),
      h("div", { style: { padding: "28px" } },
        err && h("div", { style: { background: "#FFF1F2", border: "1px solid #FECDD3", borderRadius: "12px", padding: "12px 16px", fontSize: "13px", color: "#E11D48", fontWeight: 700, marginBottom: "20px", display: "flex", alignItems: "center", gap: "8px" } }, "⚠️ " + err),
        h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "16px" } },
          h("div", null, h("label", { style: lbl }, "Name *"), h("input", { style: inp, placeholder: "Your name", value: form.name, onChange: function (ev) { upd("name", ev.target.value); setErr(""); } })),
          h("div", null, h("label", { style: lbl }, "Company"), h("input", { style: inp, placeholder: "Company", value: form.company, onChange: function (ev) { upd("company", ev.target.value); } }))
        ),
        h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "16px" } },
          h("div", null, h("label", { style: lbl }, "Phone *"), h("input", { style: inp, placeholder: "+91 xxxxxxxxxx", value: form.phone, onChange: function (ev) { upd("phone", ev.target.value); setErr(""); } })),
          h("div", null, h("label", { style: lbl }, "Email *"), h("input", { style: inp, type: "email", placeholder: "you@example.com", value: form.email, onChange: function (ev) { upd("email", ev.target.value); setErr(""); } }))
        ),
        h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "16px" } },
          h("div", null, h("label", { style: lbl }, "Est. Budget (Rs.)"), h("input", { style: inp, type: "number", placeholder: "100000", value: form.budget, onChange: function (ev) { upd("budget", ev.target.value); } })),
          h("div", null,
            h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" } },
              h("div", null, h("label", { style: lbl }, "Start Date"), h("input", { type: "date", style: Object.assign({}, inp, { padding: "10px", fontSize: "14px" }), value: form.startDate || "", onChange: function (ev) { upd("startDate", ev.target.value); } })),
              h("div", null, h("label", { style: lbl }, "End Date"), h("input", { type: "date", style: Object.assign({}, inp, { padding: "10px", fontSize: "14px" }), value: form.endDate || "", onChange: function (ev) { upd("endDate", ev.target.value); } }))
            )
          )
        ),
        h("div", { style: { marginBottom: "24px" } },
          h("label", { style: lbl }, "Additional Message"),
          h("textarea", { style: Object.assign({}, inp, { resize: "vertical", minHeight: "100px" }), placeholder: "Any specific areas, target audience, or requirements...", value: form.message, onChange: function (ev) { upd("message", ev.target.value); } })
        ),
        h("button", { className: "airbnb-btn", onClick: submit, disabled: saving, style: { width: "100%", padding: "16px", fontSize: "16px", background: "var(--brand-gradient)", opacity: saving ? 0.7 : 1, cursor: saving ? "not-allowed" : "pointer" } }, saving ? "Submitting..." : "Send Enquiry")
      )
    )
  );
}

// ─── VENDOR: ADD/EDIT BOARD FORM ──────────────────────────────────────────────
function VendorBoardForm(p) {
  var m = p.board;
  var isEdit = !!m;
  var [draft, setDraft] = useState({
    label: m ? m.label : "", city: m ? m.city : "", type: m ? m.type : "billboard", subtype: m ? m.subtype || "" : "",
    width: m ? m.width : "", height: m ? m.height : "", price: m ? m.price : "", reach: m ? m.reach : "", dailyViews: m ? m.dailyViews || "" : "",
    availability: m ? m.availability || "available" : "available", ad: m ? m.ad : (p.defaultAd || null), lat: p.defaultLat || 16.9, lng: p.defaultLng || 81.8
  });
  var [err, setErr] = useState(""); var [saving, setSaving] = useState(false); var [reachLoading, setReachLoading] = useState(!isEdit);
  function upd(k, v) { setDraft(function (d) { return Object.assign({}, d, { [k]: v }); }); }
  var currentBT = BOARD_TYPES.find(function (bt) { return bt.type === draft.type; }) || BOARD_TYPES[0];
  useEffect(function () {
    if (isEdit) return;
    revGeocode(p.defaultLat, p.defaultLng).then(function (loc) { upd("label", loc.street || ""); upd("city", loc.city || ""); });
    setReachLoading(true);
    fetchRoadReach(p.defaultLat, p.defaultLng).then(function (res) { if (res) upd("reach", res.reach); setReachLoading(false); });
  }, []);
  async function save() {
    if (!draft.label) { setErr("Board name required"); return; }
    if (!draft.width || !draft.height) { setErr("Size required"); return; }
    setSaving(true);
    await p.onSave(draft);
    setSaving(false);
  }
  var inp = { width: "100%", padding: "8px 11px", border: "1.5px solid #e2e8f0", borderRadius: "8px", fontFamily: "inherit", fontSize: "12px", color: "#0f172a", background: "#fff", outline: "none", marginBottom: "8px" };
  var lbl = { fontSize: "9px", fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.8px", display: "block", marginBottom: "3px" };
  return h("div", { style: { padding: "14px 16px", display: "flex", flexDirection: "column" } },
    h("div", { style: { fontSize: "14px", fontWeight: 800, color: "#0f172a", marginBottom: "14px" } }, (isEdit ? "Edit" : "Add New") + " Board"),
    err && h("div", { style: { background: "#fff1f2", border: "1px solid #fecdd3", borderRadius: "8px", padding: "8px 12px", fontSize: "11px", color: "#dc2626", fontWeight: 600, marginBottom: "8px" } }, err),
    h("label", { style: lbl }, "Board Name *"), h("input", { style: inp, value: draft.label, placeholder: "e.g. MG Road Billboard", onChange: function (ev) { upd("label", ev.target.value); setErr(""); } }),
    h("label", { style: lbl }, "City"), h("input", { style: inp, value: draft.city, placeholder: "City", onChange: function (ev) { upd("city", ev.target.value); } }),
    h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" } },
      h("div", null, h("label", { style: lbl }, "Type"), h("select", { style: Object.assign({}, inp, { cursor: "pointer" }), value: draft.type, onChange: function (ev) { upd("type", ev.target.value); upd("subtype", ""); } }, BOARD_TYPES.map(function (bt) { return h("option", { key: bt.type, value: bt.type }, bt.label); }))),
      h("div", null, h("label", { style: lbl }, "Sub Type"), h("select", { style: Object.assign({}, inp, { cursor: "pointer" }), value: draft.subtype || "", onChange: function (ev) { upd("subtype", ev.target.value); } }, h("option", { value: "" }, "Select..."), currentBT.subtypes.map(function (st) { return h("option", { key: st, value: st }, st); })))
    ),
    h("label", { style: lbl }, "Size (ft) *"),
    h("div", { style: { display: "flex", gap: "8px", marginBottom: "8px" } },
      h("input", { style: Object.assign({}, inp, { marginBottom: 0 }), placeholder: "Width", type: "number", value: draft.width, onChange: function (ev) { upd("width", ev.target.value); } }),
      h("span", { style: { color: "#94a3b8", fontWeight: 700, alignSelf: "center" } }, "×"),
      h("input", { style: Object.assign({}, inp, { marginBottom: 0 }), placeholder: "Height", type: "number", value: draft.height, onChange: function (ev) { upd("height", ev.target.value); } })
    ),
    h("label", { style: lbl }, "Monthly Price (Rs.)"), h("input", { style: inp, placeholder: "25000", type: "number", value: draft.price, onChange: function (ev) { upd("price", ev.target.value); } }),
    h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginBottom: "8px" } },
      h("div", null, h("label", { style: lbl }, reachLoading ? "Auto Reach (…)" : "Auto Reach"), h("input", { style: Object.assign({}, inp, { background: "#f0fdf4", border: "1.5px solid #86efac", marginBottom: 0 }), type: "number", value: draft.reach, placeholder: "Auto-fill", onChange: function (ev) { upd("reach", ev.target.value); } })),
      h("div", null, h("label", { style: lbl }, "Est. Daily Views"), h("input", { style: Object.assign({}, inp, { background: "#fff", border: "1.5px solid #e2e8f0", marginBottom: 0 }), type: "number", value: draft.dailyViews || "", placeholder: "e.g. 50000", onChange: function (ev) { upd("dailyViews", ev.target.value ? Number(ev.target.value) : ""); } }))
    ),
    isEdit && h("div", null,
      h("label", { style: lbl }, "Availability"),
      h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "4px", marginBottom: "8px" } },
        Object.entries(AVAILABILITY).map(function (kv) {
          var k = kv[0], av = kv[1]; var active = draft.availability === k;
          return h("button", { key: k, onClick: function () { upd("availability", k); }, style: { padding: "6px 4px", borderRadius: "7px", border: "1.5px solid " + (active ? av.border : "#e2e8f0"), background: active ? av.bg : "#fff", color: active ? av.color : "#94a3b8", fontFamily: "inherit", fontSize: "10px", fontWeight: active ? 800 : 600, cursor: "pointer", textAlign: "center" } },
            h("div", { style: { width: 7, height: 7, borderRadius: "50%", background: active ? av.dot : "#e2e8f0", margin: "0 auto 3px" } }), av.label);
        })
      )
    ),
    h("label", { style: lbl }, "Board Image"),
    draft.ad
      ? h("div", { style: { marginBottom: "8px", position: "relative" } }, h("img", { src: draft.ad, style: { width: "100%", maxHeight: "80px", objectFit: "cover", borderRadius: "8px" } }), h("button", { onClick: function () { upd("ad", null); }, style: { position: "absolute", top: 4, right: 4, background: "rgba(0,0,0,0.5)", color: "#fff", border: "none", borderRadius: "50%", width: 20, height: 20, cursor: "pointer", fontSize: "11px", fontWeight: 700 } }, "×"))
      : h("label", { style: { display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", background: "#f8fafc", border: "1.5px dashed #cbd5e1", borderRadius: "8px", padding: "10px", cursor: "pointer", fontSize: "11px", color: "#94a3b8", fontWeight: 600, marginBottom: "8px" } },
        "Upload Image", h("input", { type: "file", accept: "image/*", style: { display: "none" }, onChange: function (ev) { var f = ev.target.files[0]; if (!f) return; compressImage(f, 800, 600, 0.7).then(function (d) { upd("ad", d); }); } })),
    h("button", { onClick: save, disabled: saving, style: { width: "100%", padding: "12px", borderRadius: "10px", border: "none", background: "#2563eb", color: "#fff", fontFamily: "inherit", fontSize: "13px", fontWeight: 700, cursor: saving ? "not-allowed" : "pointer", opacity: saving ? 0.8 : 1 } }, saving ? "Saving..." : isEdit ? "Save Changes" : "Submit for Approval")
  );
}

// ─── VENDOR: MY BOARDS PANEL ──────────────────────────────────────────────────
function VendorBoardsPanel(p) {
  var boards = p.boards || [];
  var pendingBoards = p.pendingBoards || [];
  var [editId, setEditId] = useState(null);
  var totalVal = boards.reduce(function (s, b) { return s + b.price; }, 0);
  var avail = boards.filter(function (b) { return (b.availability || "available") === "available"; }).length;
  return h("div", { style: { display: "flex", flexDirection: "column", gap: "10px", padding: "12px 14px" } },
    h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "8px" } },
      [{ l: "My Boards", v: boards.length, c: "#2563eb", bg: "#eff6ff", border: "#bfdbfe" },
      { l: "Available", v: avail, c: "#059669", bg: "#ecfdf5", border: "#a7f3d0" },
      { l: "Value/mo", v: totalVal >= 1000 ? "Rs." + Math.round(totalVal / 1000) + "K" : "Rs." + totalVal, c: "#7c3aed", bg: "#f5f3ff", border: "#ddd6fe" }
      ].map(function (s) { return h("div", { key: s.l, style: { background: s.bg, borderRadius: "12px", padding: "11px 8px", textAlign: "center", border: "1px solid " + s.border } }, h("div", { style: { fontSize: "18px", fontWeight: 900, color: s.c } }, s.v), h("div", { style: { fontSize: "9px", color: s.c, opacity: 0.7, textTransform: "uppercase", letterSpacing: "0.5px", marginTop: "3px" } }, s.l)); })
    ),
    h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "6px" } },
      h("button", { onClick: function () { p.onExportExcel(); }, style: { padding: "9px", borderRadius: "9px", border: "none", background: "#10b981", color: "#fff", fontFamily: "inherit", fontSize: "11px", fontWeight: 700, cursor: "pointer" } }, "Excel"),
      h("button", { onClick: function () { p.onExportPDF(); }, style: { padding: "9px", borderRadius: "9px", border: "none", background: "#dc2626", color: "#fff", fontFamily: "inherit", fontSize: "11px", fontWeight: 700, cursor: "pointer" } }, "PDF"),
      h("button", { onClick: function () { p.onExport(); }, style: { padding: "9px", borderRadius: "9px", border: "1px solid #e2e8f0", background: "#f8fafc", color: "#475569", fontFamily: "inherit", fontSize: "11px", fontWeight: 600, cursor: "pointer" } }, "CSV")
    ),
    boards.length === 0
      ? h("div", { style: { textAlign: "center", padding: "30px 20px", color: "#94a3b8", fontSize: "12px" } }, "No boards yet. Click on the map to add one.")
      : boards.map(function (b) {
        var bt = BOARD_TYPES.find(function (t) { return t.type === b.type; }) || BOARD_TYPES[0];
        var av = AVAILABILITY[b.availability || "available"];
        return h("div", { key: b.id, style: { background: "#fff", borderRadius: "12px", border: "1.5px solid #f1f5f9", overflow: "hidden", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" } },
          b.ad && h("img", { src: b.ad, style: { width: "100%", height: "70px", objectFit: "cover" } }),
          h("div", { style: { padding: "10px 12px" } },
            h("div", { style: { display: "flex", gap: "8px", alignItems: "flex-start", marginBottom: "6px" } },
              h("div", { style: { width: 28, height: 28, borderRadius: "7px", background: bt.color + "18", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "13px", flexShrink: 0 } }, h(PremiumIcon, { name: bt.svgName || "mapPin", size: "1em" })),
              h("div", { style: { flex: 1, minWidth: 0 } },
                h("div", { style: { fontSize: "12px", fontWeight: 700, color: "#0f172a", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, b.label || bt.label),
                h("div", { style: { fontSize: "10px", color: "#64748b" } }, b.city || "")),
              h("div", { style: { display: "flex", alignItems: "center", gap: "4px", padding: "2px 8px", borderRadius: "99px", background: av.bg, border: "1px solid " + av.border, flexShrink: 0 } },
                h("div", { style: { width: 5, height: 5, borderRadius: "50%", background: av.dot } }),
                h("span", { style: { fontSize: "9px", fontWeight: 700, color: av.color } }, av.label))
            ),
            h("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px" } },
              h("div", null, b.price > 0 ? h("div", { style: { fontSize: "13px", fontWeight: 800, color: "#059669" } }, "Rs." + b.price.toLocaleString(), h("span", { style: { fontSize: "9px", color: "#94a3b8", fontWeight: 400 } }, "/mo")) : h("div", { style: { fontSize: "11px", color: "#94a3b8", fontStyle: "italic" } }, "No price set"), (b.reach || 0) > 0 && h("div", { style: { fontSize: "10px", color: "#2563eb", fontWeight: 600 } }, ((b.reach || 0) >= 1000 ? Math.round((b.reach || 0) / 1000) + "K" : (b.reach || 0)) + "/day")),
              b.width && b.height && h("div", { style: { fontSize: "10px", color: "#94a3b8" } }, b.width + "×" + b.height + " ft")
            ),
            h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "5px" } },
              h("button", { onClick: function () { p.onFly(b); }, style: { padding: "6px", borderRadius: "7px", border: "1px solid #e2e8f0", background: "#f8fafc", color: "#475569", fontFamily: "inherit", fontSize: "10px", fontWeight: 600, cursor: "pointer" } }, "Map"),
              h("button", { onClick: function () { p.onEdit(b); }, style: { padding: "6px", borderRadius: "7px", border: "1px solid #bfdbfe", background: "#eff6ff", color: "#2563eb", fontFamily: "inherit", fontSize: "10px", fontWeight: 700, cursor: "pointer" } }, "Edit"),
              (function () {
                var isDel = pendingBoards.some(function (pb) { return pb.id === b.id && pb.pendingAction === "delete"; });
                return h("button", { onClick: function () { if (!isDel) p.onDelete(b.id); }, style: { padding: "6px", borderRadius: "7px", border: "1px solid #fecdd3", background: "#fff1f2", color: "#dc2626", fontFamily: "inherit", fontSize: "10px", fontWeight: 700, cursor: isDel ? "not-allowed" : "pointer", opacity: isDel ? 0.5 : 1 } }, isDel ? "Del. Pending" : "Delete");
              })()
            )
          )
        );
      })
  );
}

// ─── ADMIN: REPORTS PANEL ─────────────────────────────────────────────────────
function AdminReportsPanel(p) {
  var { role, markers, bookings, inquiries, pendingBoards, onExportExcel, onExportCSV, onExportBoardsCSV, onExportPDF, onFlyTo } = p;
  var [expandedType, setExpandedType] = useState(null);
  var totalVal = markers.reduce(function (s, b) { return s + b.price; }, 0);
  var totalBooked = markers.filter(function (b) { return b.availability === "booked"; }).length;
  var confirmedBookings = bookings.filter(function (b) { return b.status === "confirmed"; });
  var revenue = confirmedBookings.reduce(function (s, b) { return s + b.totalCost; }, 0);
  var newInq = inquiries.filter(function (i) { return i.status === "new" || !i.status; }).length;
  return h("div", { style: { display: "flex", flexDirection: "column", gap: "10px", padding: "12px 14px" } },
    h("div", { style: { fontSize: "13px", fontWeight: 800, color: "#0f172a", marginBottom: "4px" } }, "Reports & Analytics"),
    h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" } },
      [{ l: "Total Boards", v: markers.length, c: "#2563eb", bg: "#eff6ff", border: "#bfdbfe" },
      { l: "Booked", v: totalBooked, c: "#dc2626", bg: "#fff1f2", border: "#fecdd3" },
      { l: "Confirmed Revenue", v: revenue >= 1000 ? "Rs." + Math.round(revenue / 1000) + "K" : "Rs." + revenue, c: "#059669", bg: "#ecfdf5", border: "#a7f3d0" },
      { l: "New Enquiries", v: newInq, c: "#7c3aed", bg: "#f5f3ff", border: "#ddd6fe" },
      { l: "Pending Approval", v: pendingBoards.length, c: "#d97706", bg: "#fffbeb", border: "#fde68a" },
      { l: "Total Bookings", v: bookings.length, c: "#0284c7", bg: "#f0f9ff", border: "#bae6fd" }
      ].map(function (s) { return h("div", { key: s.l, style: { background: s.bg, borderRadius: "12px", padding: "12px 10px", textAlign: "center", border: "1px solid " + s.border } }, h("div", { style: { fontSize: "20px", fontWeight: 900, color: s.c } }, s.v), h("div", { style: { fontSize: "9px", color: s.c, opacity: 0.7, textTransform: "uppercase", letterSpacing: "0.5px", marginTop: "3px" } }, s.l)); })
    ),
    h("div", { style: { background: "#fff", borderRadius: "12px", border: "1px solid #e2e8f0", padding: "14px" } },
      h("div", { style: { fontSize: "12px", fontWeight: 700, color: "#0f172a", marginBottom: "10px" } }, "Inventory by Type"),
      BOARD_TYPES.map(function (bt) {
        var typeBoards = markers.filter(function (m) { return m.type === bt.type; });
        var count = typeBoards.length;
        var pct = markers.length ? Math.round(count / markers.length * 100) : 0;
        return h("div", { key: bt.type, style: { marginBottom: "10px", background: "#f8fafc", borderRadius: "10px", border: "1px solid #e2e8f0", overflow: "hidden" } },
          h("div", {
            style: { display: "flex", alignItems: "center", padding: "10px", cursor: count > 0 ? "pointer" : "default", transition: "background 0.2s" },
            onClick: function () { if (count > 0) setExpandedType(expandedType === bt.type ? null : bt.type); },
            onMouseEnter: function (e) { if (count > 0) e.currentTarget.style.background = "#f1f5f9"; },
            onMouseLeave: function (e) { if (count > 0) e.currentTarget.style.background = "transparent"; }
          },
            h("div", { style: { width: "32px", height: "32px", borderRadius: "8px", background: bt.color + "15", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px", marginRight: "12px" } }, h(PremiumIcon, { name: bt.svgName || "mapPin", size: "1em" })),
            h("div", { style: { flex: 1 } },
              h("div", { style: { fontSize: "12px", fontWeight: 700, color: "#0f172a" } }, bt.label),
              h("div", { style: { height: "4px", background: "#e2e8f0", borderRadius: "99px", marginTop: "4px", maxWidth: "80%" } },
                h("div", { style: { height: "100%", width: pct + "%", background: bt.color, borderRadius: "99px", transition: "width 0.4s ease" } })
              )
            ),
            h("div", { style: { display: "flex", alignItems: "center", gap: "8px", marginLeft: "12px" } },
              h("span", { style: { fontSize: "14px", fontWeight: 800, color: bt.color } }, count),
              count > 0 && h("span", { style: { display: "inline-block", fontSize: "10px", color: "#94a3b8", transform: expandedType === bt.type ? "rotate(180deg)" : "none", transition: "transform 0.2s" } }, "▼")
            )
          ),
          expandedType === bt.type && count > 0 && h("div", { style: { background: "#fff", borderTop: "1px solid #e2e8f0", padding: "8px", display: "flex", flexDirection: "column", gap: "4px" } },
            typeBoards.map(function (b) {
              return h("div", {
                key: b.id,
                style: { display: "flex", alignItems: "center", gap: "8px", fontSize: "11px", color: "#334155", padding: "8px 10px", background: "#fff", border: "1px solid #f1f5f9", borderRadius: "8px", cursor: "pointer", transition: "all 0.15s" },
                onClick: function () { if (onFlyTo) onFlyTo(b); },
                onMouseEnter: function (e) { e.currentTarget.style.background = "#eff6ff"; e.currentTarget.style.borderColor = "#bfdbfe"; e.currentTarget.style.transform = "translateX(2px)"; },
                onMouseLeave: function (e) { e.currentTarget.style.background = "#fff"; e.currentTarget.style.borderColor = "#f1f5f9"; e.currentTarget.style.transform = "none"; }
              },
                h("span", { style: { fontSize: "12px" } }, h(PremiumIcon, { name: "mapPin" })),
                h("div", { style: { flex: 1, minWidth: 0 } },
                  h("div", { style: { fontWeight: "700", color: "#1e293b", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, b.label || bt.label),
                  b.city && h("div", { style: { fontSize: "9px", color: "#64748b", marginTop: "1px" } }, b.city)
                ),
                role === "admin" && b.price > 0 && h("div", { style: { color: "#059669", fontWeight: "800", background: "#ecfdf5", padding: "3px 6px", borderRadius: "6px", fontSize: "10px", border: "1px solid #a7f3d0" } }, "Rs." + b.price.toLocaleString())
              );
            })
          )
        );
      })
    ),
    h("div", { style: { background: "#fff", borderRadius: "12px", border: "1px solid #e2e8f0", padding: "14px" } },
      h("div", { style: { fontSize: "12px", fontWeight: 700, color: "#0f172a", marginBottom: "10px" } }, "Export Reports"),
      h("div", { style: { display: "flex", flexDirection: "column", gap: "6px" } },
        h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px" } },
          h("button", { onClick: onExportExcel, style: { padding: "10px", borderRadius: "9px", border: "none", background: "linear-gradient(135deg,#059669,#10b981)", color: "#fff", fontFamily: "inherit", fontSize: "12px", fontWeight: 700, cursor: "pointer" } }, role === "vendor" ? "Excel (My Boards)" : "Excel (All Data)"),
          h("button", { onClick: onExportPDF, style: { padding: "10px", borderRadius: "9px", border: "none", background: "linear-gradient(135deg,#dc2626,#ef4444)", color: "#fff", fontFamily: "inherit", fontSize: "12px", fontWeight: 700, cursor: "pointer" } }, "PDF Inventory")
        ),
        role === "admin" && h("button", { onClick: onExportCSV, style: { width: "100%", padding: "10px", borderRadius: "9px", border: "1px solid #e2e8f0", background: "#f8fafc", color: "#475569", fontFamily: "inherit", fontSize: "12px", fontWeight: 600, cursor: "pointer" } }, "Campaigns + Enquiries CSV"),
        role === "admin" && h("button", { onClick: onExportBoardsCSV, style: { width: "100%", padding: "10px", borderRadius: "9px", border: "1px solid #e2e8f0", background: "#f8fafc", color: "#475569", fontFamily: "inherit", fontSize: "12px", fontWeight: 600, cursor: "pointer" } }, "Board Inventory CSV"),
        role === "vendor" && h("button", { onClick: onExportBoardsCSV, style: { width: "100%", padding: "10px", borderRadius: "9px", border: "1px solid #e2e8f0", background: "#f8fafc", color: "#475569", fontFamily: "inherit", fontSize: "12px", fontWeight: 600, cursor: "pointer" } }, "CSV (My Boards)")
      )
    )
  );
}

// ─── VENDOR: LEFT STATS PANEL ─────────────────────────────────────────────────
function VendorStatsView(p) {
  var { myVendorBoards, pendingBoards, onFlyTo } = p;
  var [expandedStatus, setExpandedStatus] = useState(null);
  var stats = [
    { id: "available", l: "Available", c: "#059669", bg: "#ecfdf5", border: "#a7f3d0" },
    { id: "maintenance", l: "On Hold", c: "#d97706", bg: "#fffbeb", border: "#fde68a" },
    { id: "booked", l: "Booked", c: "#dc2626", bg: "#fff1f2", border: "#fecdd3" }
  ];
  return h("div", { style: { display: "flex", flexDirection: "column", gap: "10px", marginBottom: "10px" } },
    h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "8px" } },
      h("div", { style: { background: "#f5f3ff", borderRadius: "12px", padding: "11px 8px", textAlign: "center", border: "1px solid #ddd6fe", gridColumn: "1 / -1" } },
        h("div", { style: { fontSize: "20px", fontWeight: 900, color: "#7c3aed" } }, myVendorBoards.length),
        h("div", { style: { fontSize: "9px", color: "#7c3aed", opacity: 0.7, textTransform: "uppercase", letterSpacing: "0.5px", marginTop: "3px" } }, "My Boards")
      ),
      stats.map(function (s) {
        var list = myVendorBoards.filter(function (m) { return (m.availability || "available") === s.id; });
        return h("div", {
          key: s.id,
          style: { background: s.bg, borderRadius: "12px", padding: "11px 8px", textAlign: "center", border: "1px solid " + s.border, cursor: list.length > 0 ? "pointer" : "default", boxShadow: expandedStatus === s.id ? "0 0 0 2px " + s.c : "none", transition: "all 0.2s" },
          onClick: function () { if (list.length > 0) setExpandedStatus(expandedStatus === s.id ? null : s.id); }
        },
          h("div", { style: { fontSize: "16px", fontWeight: 900, color: s.c } }, list.length),
          h("div", { style: { fontSize: "9px", color: s.c, opacity: 0.7, textTransform: "uppercase", letterSpacing: "0.5px", marginTop: "3px" } }, s.l + (list.length > 0 ? (expandedStatus === s.id ? " ▲" : " ▼") : ""))
        );
      })
    ),
    expandedStatus && h("div", { style: { background: "#fff", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "8px", display: "flex", flexDirection: "column", gap: "4px", maxHeight: "250px", overflowY: "auto" } },
      myVendorBoards.filter(function (m) { return (m.availability || "available") === expandedStatus; }).map(function (b) {
        return h("div", {
          key: b.id,
          style: { display: "flex", alignItems: "center", gap: "8px", fontSize: "11px", color: "#334155", padding: "8px 10px", background: "#f8fafc", border: "1px solid #f1f5f9", borderRadius: "8px", cursor: "pointer", transition: "all 0.15s" },
          onClick: function () { onFlyTo(b); },
          onMouseEnter: function (e) { e.currentTarget.style.background = "#f5f3ff"; e.currentTarget.style.borderColor = "#ddd6fe"; e.currentTarget.style.transform = "translateX(2px)"; },
          onMouseLeave: function (e) { e.currentTarget.style.background = "#f8fafc"; e.currentTarget.style.borderColor = "#f1f5f9"; e.currentTarget.style.transform = "none"; }
        },
          h("span", { style: { fontSize: "12px" } }, h(PremiumIcon, { name: "mapPin" })),
          h("div", { style: { flex: 1, minWidth: 0 } },
            h("div", { style: { fontWeight: "700", color: "#1e293b", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, b.label || (BOARD_TYPES.find(function (x) { return x.type === b.type; }) || BOARD_TYPES[0]).label),
            (b.city || "Unknown City") && h("div", { style: { fontSize: "9px", color: "#64748b", marginTop: "1px" } }, b.city || "Unknown City")
          )
        );
      })
    ),
    h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" } },
      (function () {
        var revenue = myVendorBoards.reduce(function (s, b) { return s + b.price; }, 0);
        var revStr = revenue >= 1000 ? Math.round(revenue / 1000) + "K" : revenue;
        return [
          { l: "Pending", v: pendingBoards.length, c: "#d97706", bg: "#fffbeb", border: "#fde68a" },
          { l: "Rev / mo", v: "Rs." + revStr, c: "#2563eb", bg: "#eff6ff", border: "#bfdbfe" }
        ].map(function (s) { return h("div", { key: s.l, style: { background: s.bg, borderRadius: "12px", padding: "11px 8px", textAlign: "center", border: "1px solid " + s.border } }, h("div", { style: { fontSize: "16px", fontWeight: 900, color: s.c } }, s.v), h("div", { style: { fontSize: "9px", color: s.c, opacity: 0.7, textTransform: "uppercase", letterSpacing: "0.5px", marginTop: "3px" } }, s.l)); });
      })()
    )
  );
}

// ─── ADMIN: LEFT STATS PANEL ──────────────────────────────────────────────────
function AdminStatsView(p) {
  var { markers, selBoards, pendingBoards, onFlyTo } = p;
  var [expandedStatus, setExpandedStatus] = useState(null);
  var stats = [
    { id: "available", l: "Available", c: "#059669", bg: "#ecfdf5", border: "#a7f3d0" },
    { id: "maintenance", l: "On Hold", c: "#9f7443ff", bg: "#fffbeb", border: "#fde68a" },
    { id: "booked", l: "Booked", c: "#dc2626", bg: "#fff1f2", border: "#fecdd3" }
  ];
  return h("div", { style: { display: "flex", flexDirection: "column", gap: "10px" } },
    h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "8px" } },
      h("div", { style: { background: "#eff6ff", borderRadius: "12px", padding: "11px 8px", textAlign: "center", border: "1px solid #bfdbfe", gridColumn: "1 / -1" } },
        h("div", { style: { fontSize: "20px", fontWeight: 900, color: "#2563eb" } }, markers.length),
        h("div", { style: { fontSize: "9px", color: "#2563eb", opacity: 0.7, textTransform: "uppercase", letterSpacing: "0.5px", marginTop: "3px" } }, "Total Boards")
      ),
      stats.map(function (s) {
        var list = markers.filter(function (m) { return (m.availability || "available") === s.id; });
        return h("div", {
          key: s.id,
          style: { background: s.bg, borderRadius: "12px", padding: "11px 8px", textAlign: "center", border: "1px solid " + s.border, cursor: list.length > 0 ? "pointer" : "default", boxShadow: expandedStatus === s.id ? "0 0 0 2px " + s.c : "none", transition: "all 0.2s" },
          onClick: function () { if (list.length > 0) setExpandedStatus(expandedStatus === s.id ? null : s.id); }
        },
          h("div", { style: { fontSize: "20px", fontWeight: 900, color: s.c } }, list.length),
          h("div", { style: { fontSize: "9px", color: s.c, opacity: 0.7, textTransform: "uppercase", letterSpacing: "0.5px", marginTop: "3px" } }, s.l + (list.length > 0 ? (expandedStatus === s.id ? " ▲" : " ▼") : ""))
        );
      })
    ),
    expandedStatus && h("div", { style: { background: "#fff", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "8px", display: "flex", flexDirection: "column", gap: "4px", maxHeight: "250px", overflowY: "auto" } },
      markers.filter(function (m) { return (m.availability || "available") === expandedStatus; }).map(function (b) {
        return h("div", {
          key: b.id,
          style: { display: "flex", alignItems: "center", gap: "8px", fontSize: "11px", color: "#334155", padding: "8px 10px", background: "#f8fafc", border: "1px solid #f1f5f9", borderRadius: "8px", cursor: "pointer", transition: "all 0.15s" },
          onClick: function () { onFlyTo(b); },
          onMouseEnter: function (e) { e.currentTarget.style.background = "#eff6ff"; e.currentTarget.style.borderColor = "#bfdbfe"; e.currentTarget.style.transform = "translateX(2px)"; },
          onMouseLeave: function (e) { e.currentTarget.style.background = "#f8fafc"; e.currentTarget.style.borderColor = "#f1f5f9"; e.currentTarget.style.transform = "none"; }
        },
          h("span", { style: { fontSize: "12px" } }, h(PremiumIcon, { name: "mapPin" })),
          h("div", { style: { flex: 1, minWidth: 0 } },
            h("div", { style: { fontWeight: "700", color: "#1e293b", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, b.label || (BOARD_TYPES.find(function (x) { return x.type === b.type; }) || BOARD_TYPES[0]).label),
            (b.city || "Unknown City") && h("div", { style: { fontSize: "9px", color: "#64748b", marginTop: "1px" } }, b.city || "Unknown City")
          )
        );
      })
    ),
    h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" } },
      [{ l: "Selected", v: selBoards.length, c: "#7c3aed", bg: "#f5f3ff", border: "#ddd6fe" },
      { l: "Pending", v: pendingBoards.length, c: "#d97706", bg: "#fffbeb", border: "#fde68a" }
      ].map(function (s) { return h("div", { key: s.l, style: { background: s.bg, borderRadius: "12px", padding: "11px 8px", textAlign: "center", border: "1px solid " + s.border } }, h("div", { style: { fontSize: "20px", fontWeight: 900, color: s.c } }, s.v), h("div", { style: { fontSize: "9px", color: s.c, opacity: 0.7, textTransform: "uppercase", letterSpacing: "0.5px", marginTop: "3px" } }, s.l)); })
    )
  );
}

// ─── ADMIN: GENERATE INVOICE PROTOYPE ─────────────────────────────────────────
function InvoiceModal(p) {
  var bk = p.booking;
  if (!bk) return null;
  return h("div", { style: { position: "fixed", inset: 0, zIndex: 4000, display: "flex", alignItems: "center", justifyContent: "center", background: "var(--bg-modal)", backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)" }, onClick: p.onClose },
    h("div", { className: "animate-modal glass-panel", style: { width: "100%", maxWidth: "680px", borderRadius: "24px", padding: "40px", position: "relative", boxShadow: "0 24px 60px rgba(0,0,0,0.4)", border: "1px solid rgba(255,255,255,0.2)" }, onClick: function (e) { e.stopPropagation(); } },
      h("button", { onClick: p.onClose, style: { position: "absolute", top: "24px", right: "24px", background: "var(--bg-main)", border: "1px solid var(--border-light)", color: "var(--text-secondary)", borderRadius: "50%", width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", fontSize: "20px", transition: "var(--transition-fast)" }, onMouseEnter: function (e) { e.currentTarget.style.color = "var(--text-primary)"; e.currentTarget.style.borderColor = "var(--border-active)"; }, onMouseLeave: function (e) { e.currentTarget.style.color = "var(--text-secondary)"; e.currentTarget.style.borderColor = "var(--border-light)" } }, "×"),

      h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "40px", borderBottom: "2px solid var(--border-light)", paddingBottom: "24px" } },
        h("div", null,
          h("h2", { style: { margin: "0 0 4px 0", color: "var(--text-primary)", fontSize: "32px", fontWeight: "900", letterSpacing: "-1px", backgroundImage: "var(--brand-gradient)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" } }, "INVOICE"),
          h("div", { style: { color: "var(--text-secondary)", fontSize: "14px", fontWeight: 800, letterSpacing: "1px" } }, "INV-" + String(bk.id).slice(-6).toUpperCase()),
          h("div", { style: { color: "var(--text-secondary)", fontSize: "13px", marginTop: "8px", fontWeight: 600 } }, "Date: " + new Date().toLocaleDateString("en-IN", { day: 'numeric', month: 'short', year: 'numeric' }))
        ),
        h("div", { style: { textAlign: "right", background: "var(--bg-main)", padding: "16px", borderRadius: "16px", border: "1px solid var(--border-light)", boxShadow: "0 2px 8px rgba(0,0,0,0.02)" } },
          h("div", { style: { fontSize: "20px", fontWeight: 900, color: "var(--brand-color)", letterSpacing: "-0.5px", marginBottom: "4px" } }, "MINSL Media Labs"),
          h("div", { style: { fontSize: "12px", color: "var(--text-secondary)", fontWeight: 600 } }, "123 Ad Avenue, Media City"),
          h("div", { style: { fontSize: "12px", color: "var(--text-secondary)", fontWeight: 600 } }, "admin@minsl.com | +91 99999 88888")
        )
      ),

      h("div", { style: { display: "flex", justifyContent: "space-between", marginBottom: "40px", background: "var(--bg-solid)", borderRadius: "16px", padding: "20px", border: "1px solid var(--border-light)" } },
        h("div", null,
          h("div", { style: { fontSize: "11px", fontWeight: 800, color: "var(--text-tertiary)", textTransform: "uppercase", marginBottom: "8px", letterSpacing: "1px" } }, "Billed To"),
          h("div", { style: { fontSize: "16px", fontWeight: 900, color: "var(--text-primary)", marginBottom: "2px" } }, bk.customerName),
          h("div", { style: { fontSize: "13px", color: "var(--text-secondary)", fontWeight: 600 } }, bk.customerEmail)
        ),
        h("div", { style: { textAlign: "right", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "flex-end" } },
          h("div", { style: { fontSize: "11px", fontWeight: 800, color: "var(--text-tertiary)", textTransform: "uppercase", marginBottom: "8px", letterSpacing: "1px" } }, "Payment Status"),
          h("div", { style: { display: "inline-flex", alignItems: "center", gap: "6px", background: "rgba(16, 185, 129, 0.1)", color: "#10B981", fontWeight: 900, fontSize: "14px", padding: "8px 16px", borderRadius: "8px", border: "1px solid rgba(16, 185, 129, 0.2)" } },
            h("div", { style: { width: "8px", height: "8px", borderRadius: "50%", background: "#10B981", boxShadow: "0 0 8px rgba(16, 185, 129, 0.6)" } }),
            "PAID"
          )
        )
      ),

      h("div", { style: { borderRadius: "16px", border: "1px solid var(--border-light)", overflow: "hidden", marginBottom: "40px" } },
        h("table", { style: { width: "100%", borderCollapse: "collapse", background: "var(--bg-solid)" } },
          h("thead", { style: { background: "var(--bg-main)", borderBottom: "2px solid var(--border-light)" } },
            h("tr", null,
              h("th", { style: { padding: "16px 20px", textAlign: "left", fontSize: "11px", color: "var(--text-tertiary)", textTransform: "uppercase", fontWeight: 800, letterSpacing: "1px" } }, "Description"),
              h("th", { style: { padding: "16px 20px", textAlign: "right", fontSize: "11px", color: "var(--text-tertiary)", textTransform: "uppercase", fontWeight: 800, letterSpacing: "1px" } }, "Duration"),
              h("th", { style: { padding: "16px 20px", textAlign: "right", fontSize: "11px", color: "var(--text-tertiary)", textTransform: "uppercase", fontWeight: 800, letterSpacing: "1px" } }, "Amount")
            )
          ),
          h("tbody", null,
            (bk.boards || []).map(function (b, i) {
              return h("tr", { key: i, style: { borderBottom: i < (bk.boards || []).length - 1 ? "1px solid var(--border-light)" : "none" } },
                h("td", { style: { padding: "16px 20px", fontSize: "14px", color: "var(--text-primary)", fontWeight: "800" } },
                  b.label,
                  h("div", { style: { fontSize: "12px", color: "var(--text-secondary)", marginTop: "4px", fontWeight: 600, display: "flex", alignItems: "center", gap: "4px" } }, h(PremiumIcon, { name: "mapPin", size: 16 }), (b.city || "Various"))
                ),
                h("td", { style: { padding: "16px 20px", textAlign: "right", fontSize: "14px", color: "var(--text-secondary)", fontWeight: 700 } }, (bk.days || 30) + " Days"),
                h("td", { style: { padding: "16px 20px", textAlign: "right", fontSize: "14px", color: "var(--text-primary)", fontWeight: "800" } }, "Rs. " + (b.price || 0).toLocaleString())
              );
            })
          )
        )
      ),

      h("div", { style: { display: "flex", justifyContent: "space-between", marginBottom: "40px" } },
        // QR Scanner Box
        (p.globalSettings || {}).paymentQR ? h("div", { style: { width: "160px", background: "var(--bg-solid)", borderRadius: "16px", padding: "16px", border: "1px dashed var(--border-active)", display: "flex", flexDirection: "column", alignItems: "center", gap: "10px" } },
          h("div", { style: { fontSize: "12px", fontWeight: 800, color: "var(--brand-color)", textTransform: "uppercase", letterSpacing: "1px", textAlign: "center" } }, "Scan To Pay"),
          h("img", { src: p.globalSettings.paymentQR, style: { width: "100%", height: "auto", borderRadius: "8px", objectFit: "contain" } })
        ) : h("div", null),

        h("div", { style: { width: "300px", background: "var(--bg-main)", borderRadius: "16px", padding: "24px", border: "1px solid var(--border-light)" } },
          h("div", { style: { display: "flex", justifyContent: "space-between", marginBottom: "12px", fontSize: "14px", color: "var(--text-secondary)", fontWeight: 700 } },
            h("span", null, "Subtotal"),
            h("span", { style: { color: "var(--text-primary)" } }, "Rs. " + (bk.totalCost || 0).toLocaleString())
          ),
          h("div", { style: { display: "flex", justifyContent: "space-between", marginBottom: "20px", paddingBottom: "20px", borderBottom: "2px dashed var(--border-light)", fontSize: "14px", color: "var(--text-secondary)", fontWeight: 700 } },
            h("span", null, "GST (18%)"),
            h("span", { style: { color: "var(--text-primary)" } }, "Rs. " + Math.round((bk.totalCost || 0) * 0.18).toLocaleString())
          ),
          h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" } },
            h("span", { style: { fontSize: "13px", fontWeight: 800, color: "var(--text-tertiary)", textTransform: "uppercase", letterSpacing: "1px" } }, "Total"),
            h("span", { style: { fontSize: "24px", fontWeight: "900", color: "var(--brand-color)", letterSpacing: "-1px" } }, "Rs. " + Math.round((bk.totalCost || 0) * 1.18).toLocaleString())
          )
        )
      ),

      h("div", { className: "no-print", style: { display: "flex", justifyContent: "flex-end", gap: "12px" } },
        h("button", { onClick: function () { window.print(); }, className: "airbnb-btn", style: { padding: "14px 24px", background: "var(--bg-solid)", border: "2px solid var(--border-light)", color: "var(--text-primary)", fontSize: "14px", fontWeight: "800", display: "flex", alignItems: "center", gap: "8px" } }, h("div", { style: { display: "flex", alignItems: "center", gap: "6px" } }, h(PremiumIcon, { name: "print", size: 18 }), "Print Invoice")),
        h("button", { onClick: p.onClose, className: "airbnb-btn", style: { padding: "14px 32px", fontSize: "14px", width: "160px" } }, "Done")
      )
    )
  );
}

// ─── CUSTOMER: PAYMENT MODAL ─────────────────────────────────────────────────
function CustomerPaymentModal(p) {
  var inq = p.inquiry;
  var [method, setMethod] = useState("qr");
  var [done, setDone] = useState(false);
  var amountDue = inq.quotedPrice || 0;
  
  if (done) {
    return h("div", { style: { position: "fixed", inset: 0, zIndex: 4000, display: "flex", alignItems: "center", justifyContent: "center", background: "var(--bg-modal)", backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)" } },
      h("div", { className: "animate-modal glass-panel", style: { borderRadius: "24px", padding: "40px 32px", maxWidth: "420px", width: "100%", textAlign: "center", boxShadow: "var(--shadow-lg)", border: "1px solid var(--border-light)" } },
        h("div", { style: { fontSize: "64px", marginBottom: "16px" } }, "✅"),
        h("div", { style: { fontSize: "24px", fontWeight: 900, color: "var(--text-primary)", marginBottom: "8px", letterSpacing: "-0.5px" } }, "Payment Notified!"),
        h("div", { style: { fontSize: "14px", color: "var(--text-secondary)", marginBottom: "28px", lineHeight: "1.5" } }, "Admin has been notified of your payment. Your boards will be fully booked once the admin confirms the receipt."),
        h("button", { onClick: p.onClose, className: "airbnb-btn", style: { padding: "14px 32px", fontSize: "15px", width: "100%" } }, "Done")
      )
    );
  }

  return h("div", { style: { position: "fixed", inset: 0, zIndex: 4000, display: "flex", alignItems: "center", justifyContent: "center", background: "var(--bg-modal)", backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)" }, onClick: p.onClose },
    h("div", { className: "animate-modal glass-panel", style: { width: "100%", maxWidth: "500px", borderRadius: "24px", display: "flex", flexDirection: "column", overflow: "hidden", border: "1px solid var(--border-light)", boxShadow: "0 24px 60px rgba(0,0,0,0.4)" }, onClick: function (e) { e.stopPropagation(); } },
      h("div", { style: { background: "var(--brand-gradient)", padding: "24px 28px", display: "flex", justifyContent: "space-between", alignItems: "center", color: "#fff" } },
        h("div", { style: { fontSize: "22px", fontWeight: 900, letterSpacing: "-0.5px" } }, "Payment Gateway"),
        h("button", { onClick: p.onClose, style: { background: "transparent", border: "none", color: "#fff", cursor: "pointer", fontSize: "28px", lineHeight: "1", opacity: 0.8 } }, "×")
      ),
      h("div", { style: { padding: "28px" } },
        h("div", { style: { display: "flex", justifyContent: "space-between", marginBottom: "24px", paddingBottom: "16px", borderBottom: "2px dashed var(--border-light)" } },
          h("div", { style: { fontSize: "14px", color: "var(--text-secondary)", fontWeight: 700 } }, "Amount Due"),
          h("div", { style: { fontSize: "24px", color: "var(--brand-color)", fontWeight: 900, letterSpacing: "-0.5px" } }, "Rs." + amountDue.toLocaleString())
        ),
        
        h("div", { style: { fontSize: "11px", fontWeight: 800, color: "var(--text-secondary)", textTransform: "uppercase", marginBottom: "12px", letterSpacing: "1px" } }, "Select Payment Method"),
        h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "10px", marginBottom: "24px" } },
          [{ id: "qr", label: "Any UPI / QR" }, { id: "phonepe", label: "PhonePe" }, { id: "cod", label: "Offline/Cash" }].map(function (m) {
            var active = method === m.id;
            return h("button", { key: m.id, onClick: function() { setMethod(m.id); }, style: { padding: "12px", borderRadius: "12px", border: "2px solid " + (active ? "var(--brand-color)" : "var(--border-light)"), background: active ? "var(--bg-solid)" : "var(--bg-main)", color: active ? "var(--brand-color)" : "var(--text-secondary)", fontWeight: 800, fontSize: "12px", cursor: "pointer", transition: "var(--transition-fast)" } }, m.label);
          })
        ),
        
        method === "qr" && h("div", { style: { background: "var(--bg-main)", borderRadius: "16px", padding: "24px", display: "flex", flexDirection: "column", alignItems: "center", gap: "12px", border: "1px solid var(--border-light)", marginBottom: "24px" } },
          (p.globalSettings && p.globalSettings.paymentQR) ? h("img", { src: p.globalSettings.paymentQR, style: { width: "160px", height: "auto", borderRadius: "8px" } }) : h("div", { style: { width: 160, height: 160, background: "#e2e8f0", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", color: "#64748b", fontSize: "12px", fontWeight: 700 } }, "No QR Set"),
          h("div", { style: { fontSize: "13px", color: "var(--text-secondary)", fontWeight: 600, textAlign: "center" } }, "Scan with any UPI App (GPay, Paytm, etc.)")
        ),
        
        method === "phonepe" && h("div", { style: { background: "var(--bg-main)", borderRadius: "16px", padding: "24px", display: "flex", flexDirection: "column", alignItems: "center", gap: "16px", border: "1px solid var(--border-light)", marginBottom: "24px" } },
          h("div", { style: { width: 64, height: 64, borderRadius: "16px", background: "#5f259f", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "28px", fontWeight: 900 } }, "पे"),
          h("div", { style: { fontSize: "14px", color: "var(--text-primary)", fontWeight: 800, textAlign: "center" } }, "Send request to PhonePe..."),
          h("input", { placeholder: "Enter PhonePe Mobile Number", style: { width: "100%", padding: "12px", borderRadius: "8px", border: "2px solid #e2e8f0", fontSize: "14px", fontFamily: "inherit", fontWeight: 600, outline: "none", textAlign: "center" } })
        ),
        
        method === "cod" && h("div", { style: { background: "var(--bg-main)", borderRadius: "16px", padding: "24px", display: "flex", flexDirection: "column", alignItems: "center", gap: "12px", border: "1px solid var(--border-light)", marginBottom: "24px", textAlign: "center" } },
          h("div", { style: { fontSize: "40px", marginBottom: "8px", textShadow: "0 4px 12px rgba(0,0,0,0.1)" } }, "🤝"),
          h("div", { style: { fontSize: "16px", color: "var(--text-primary)", fontWeight: 800 } }, "Offline / Cheque Payment"),
          h("div", { style: { fontSize: "13px", color: "var(--text-secondary)", fontWeight: 500, lineHeight: "1.5" } }, "Pay via cash/cheque at our office. Admin will confirm the booking upon receipt.")
        ),
        
        h("button", { 
          className: "airbnb-btn", 
          onClick: async function() { 
            try {
              if (p.loginUser) {
                var uid = p.loginUser.uid || p.loginUser.id;
                if (uid) {
                  await updateDoc(doc(db, "users", uid), { paymentStatus: "Paid" });
                }
              }
            } catch (err) {
              console.error("Failed to update user payment status", err);
            }
            setDone(true); 
          }, 
          style: { width: "100%", padding: "16px", fontSize: "16px" } 
        }, method === "phonepe" ? "Send Payment Request" : "I have completed the payment")
      )
    )
  );
}

// ─── ADMIN: USER MANAGEMENT ───────────────────────────────────────────────────
function AdminUsersPanel(p) {
  var { markers, bookings, inquiries, onFlyTo, onGenerateInvoice, users } = p;
  var vendors = (users || []).filter(function (u) { return (u.role === "vendor" || u.role === "pending_vendor") && u.status !== "deleted"; });
  var trashedVendors = (users || []).filter(function (u) { return (u.role === "vendor" || u.role === "pending_vendor") && u.status === "deleted"; });
  var customers = (users || []).filter(function (u) { return u.role === "customer"; });
  var [expandedVendor, setExpandedVendor] = useState(null);
  var [expandedBoard, setExpandedBoard] = useState(null);
  var [expandedCustomer, setExpandedCustomer] = useState(null);
  var [uTab, setUTab] = useState("vendors"); // vendors | customers | relations

  // ── Vendor → Board → Inquiry relational view ──
  function RelationsView() {
    var [relSearch, setRelSearch] = useState("");
    var [relFilter, setRelFilter] = useState("all");
    // All inquiries filtered
    var filteredInqs = inquiries.filter(function (inq) {
      if (relFilter !== "all" && (inq.status || "new") !== relFilter) return false;
      if (!relSearch) return true;
      var q = relSearch.toLowerCase();
      return (inq.name || "").toLowerCase().includes(q) ||
        (inq.boardLabel || "").toLowerCase().includes(q) ||
        (inq.vendorName || "").toLowerCase().includes(q) ||
        (inq.company || "").toLowerCase().includes(q);
    });
    return h("div", { style: { padding: "10px 14px", display: "flex", flexDirection: "column", gap: "10px" } },
      // Summary cards
      h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "8px" } },
        [{ l: "Vendors", v: vendors.length, c: "#7c3aed", bg: "#f5f3ff", border: "#ddd6fe" },
        { l: "Boards", v: markers.length, c: "#2563eb", bg: "#eff6ff", border: "#bfdbfe" },
        { l: "Inquiries", v: inquiries.length, c: "#d97706", bg: "#fffbeb", border: "#fde68a" }
        ].map(function (s) {
          return h("div", { key: s.l, style: { background: s.bg, borderRadius: "10px", padding: "10px", textAlign: "center", border: "1px solid " + s.border } },
            h("div", { style: { fontSize: "20px", fontWeight: 900, color: s.c } }),
            h("div", { style: { fontSize: "20px", fontWeight: 900, color: s.c } }, s.v),
            h("div", { style: { fontSize: "9px", color: s.c, opacity: 0.7, textTransform: "uppercase", letterSpacing: "0.5px", marginTop: "2px" } }, s.l));
        })
      ),
      // Chain diagram: Vendor → Board → Inquiry
      h("div", { style: { background: "linear-gradient(135deg,#0f172a,#1e293b)", borderRadius: "12px", padding: "12px 14px" } },
        h("div", { style: { fontSize: "10px", fontWeight: 800, color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: "0.8px", marginBottom: "10px" } }, "Vendor → Board → Inquiry Chain"),
        vendors.map(function (vendor) {
          var vBoards = markers.filter(function (m) { return m.vendorId === vendor.id; });
          var vInqs = inquiries.filter(function (inq) { return vBoards.some(function (b) { return b.id === inq.boardId || inq.vendorEmail === vendor.email; }); });
          var vc = vendor.vendorId === "v1" ? "#3b82f6" : vendor.vendorId === "v2" ? "#a855f7" : "#10b981";
          return h("div", { key: vendor.email, style: { marginBottom: "8px" } },
            h("div", { style: { display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" } },
              h("div", { style: { width: 28, height: 28, borderRadius: "50%", background: "linear-gradient(135deg," + vc + "," + vc + "99)", display: "flex", overflow: "hidden", alignItems: "center", justifyContent: "center", fontSize: "12px", fontWeight: 900, color: "#fff", flexShrink: 0, boxShadow: "0 2px 4px rgba(0,0,0,0.15)" } }, vendor.avatar ? h("img", { src: vendor.avatar, style: { width: "100%", height: "100%", objectFit: "cover" } }) : (vendor.name ? vendor.name.charAt(0).toUpperCase() : vendor.email.charAt(0).toUpperCase())),
              h("div", { style: { flex: 1 } },
                h("div", { style: { fontSize: "12px", fontWeight: 700, color: "#f8fafc" } }, vendor.name),
                h("div", { style: { fontSize: "10px", color: "#64748b" } }, vendor.email)
              ),
              h("div", { style: { display: "flex", gap: "6px" } },
                [{ l: "Boards", v: vBoards.length }, { l: "Inquiries", v: vInqs.length }].map(function (s) {
                  return h("div", { key: s.l, style: { background: "rgba(255,255,255,0.08)", borderRadius: "6px", padding: "3px 8px", textAlign: "center" } },
                    h("div", { style: { fontSize: "12px", fontWeight: 800, color: "#fff" } }, s.v),
                    h("div", { style: { fontSize: "8px", color: "rgba(255,255,255,0.4)", textTransform: "uppercase" } }, s.l));
                })
              )
            ),
            // Board list under vendor
            vBoards.length > 0 && h("div", { style: { marginLeft: "18px", borderLeft: "2px solid rgba(255,255,255,0.08)", paddingLeft: "12px" } },
              vBoards.map(function (board) {
                var bInqs = inquiries.filter(function (inq) { return inq.boardId === board.id; });
                var bt = BOARD_TYPES.find(function (t) { return t.type === board.type; }) || BOARD_TYPES[0];
                var av = AVAILABILITY[board.availability || "available"];
                return h("div", { key: board.id, style: { marginBottom: "6px" } },
                  h("div", {
                    style: { display: "flex", alignItems: "center", gap: "7px", padding: "6px 8px", background: "rgba(255,255,255,0.04)", borderRadius: "8px", cursor: "pointer" },
                    onClick: function () { onFlyTo && onFlyTo(board); }
                  },
                    h("div", { style: { width: 22, height: 22, borderRadius: "6px", background: bt.color + "30", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "10px", fontWeight: 800, color: bt.color, flexShrink: 0 } }, h(PremiumIcon, { name: bt.svgName || "mapPin", size: "1em" })),
                    h("div", { style: { flex: 1, minWidth: 0 } },
                      h("div", { style: { fontSize: "11px", fontWeight: 600, color: "#e2e8f0", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, board.label || bt.label),
                      h("div", { style: { fontSize: "9px", color: "#475569" } }, board.city || "", board.width && board.height ? " · " + board.width + "×" + board.height + " ft" : "")
                    ),
                    h("div", { style: { display: "flex", gap: "4px", alignItems: "center", flexShrink: 0 } },
                      h("div", { style: { width: 6, height: 6, borderRadius: "50%", background: av.dot } }),
                      bInqs.length > 0 && h("div", { style: { background: "#f59e0b", color: "#fff", borderRadius: "99px", padding: "1px 6px", fontSize: "9px", fontWeight: 800 } }, bInqs.length + " inq"),
                      h("div", { style: { fontSize: "9px", color: "#475569" } }, "→ Map")
                    )
                  ),
                  // Inquiries under board
                  bInqs.length > 0 && h("div", { style: { marginLeft: "14px", borderLeft: "2px solid rgba(245,158,11,0.2)", paddingLeft: "10px", marginTop: "3px" } },
                    bInqs.map(function (inq) {
                      return h("div", { key: inq._firestoreId || inq.id, style: { display: "flex", alignItems: "center", gap: "7px", padding: "5px 7px", background: "rgba(245,158,11,0.06)", borderRadius: "7px", marginBottom: "3px" } },
                        h("div", { style: { width: 20, height: 20, borderRadius: "50%", background: "linear-gradient(135deg,#7c3aed,#a855f7)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "9px", fontWeight: 900, color: "#fff", flexShrink: 0 } },
                          (inq.name || "?").charAt(0).toUpperCase()),
                        h("div", { style: { flex: 1, minWidth: 0 } },
                          h("div", { style: { fontSize: "10px", fontWeight: 700, color: "#e2e8f0" } }, inq.name || "Customer"),
                          h("div", { style: { fontSize: "9px", color: "#475569" } }, inq.company || inq.email || "")
                        ),
                        h("div", { style: { flexShrink: 0 } },
                          h("span", { style: { fontSize: "8px", fontWeight: 800, color: "#fff", background: (inq.status || "new") === "responded" ? "rgba(16,185,129,0.5)" : "rgba(245,158,11,0.5)", padding: "1px 6px", borderRadius: "99px" } },
                            (inq.status || "new") === "responded" ? "✓" : "●")
                        )
                      );
                    })
                  )
                );
              })
            )
          );
        })
      ),
      // Inquiry search table
      h("div", { style: { background: "#fff", borderRadius: "12px", border: "1px solid #e2e8f0", overflow: "hidden" } },
        h("div", { style: { padding: "10px 12px", borderBottom: "1px solid #f1f5f9", display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" } },
          h("div", { style: { fontSize: "11px", fontWeight: 800, color: "#0f172a" } }, "All Inquiries"),
          h("div", { style: { display: "flex", background: "#f1f5f9", borderRadius: "99px", padding: "2px", marginLeft: "4px" } },
            [["all", "All"], ["new", "New"], ["responded", "Done"]].map(function (v) {
              var active = relFilter === v[0];
              return h("button", { key: v[0], onClick: function () { setRelFilter(v[0]); }, style: { padding: "4px 10px", borderRadius: "99px", border: "none", background: active ? "#fff" : "transparent", color: active ? "#0f172a" : "#94a3b8", fontFamily: "inherit", fontSize: "10px", fontWeight: active ? 700 : 500, cursor: "pointer" } }, v[1]);
            })
          ),
          h("input", { value: relSearch, onChange: function (ev) { setRelSearch(ev.target.value); }, placeholder: "Search…", style: { flex: 1, padding: "5px 10px", border: "1.5px solid #e2e8f0", borderRadius: "8px", fontFamily: "inherit", fontSize: "11px", outline: "none" } }),
          h("span", { style: { fontSize: "10px", color: "#94a3b8", fontWeight: 600 } }, filteredInqs.length + " results")
        ),
        filteredInqs.length === 0
          ? h("div", { style: { padding: "24px", textAlign: "center", color: "#94a3b8", fontSize: "12px" } }, "No inquiries match")
          : filteredInqs.map(function (inq, idx) {
            var board = markers.find(function (m) { return m.id === inq.boardId; });
            var bt = board ? BOARD_TYPES.find(function (t) { return t.type === board.type; }) || BOARD_TYPES[0] : BOARD_TYPES[0];
            var vendorUser = (users || []).find(function (u) { return u.email === inq.vendorEmail; });
            var isNew = (inq.status || "new") === "new";
            return h("div", {
              key: inq._firestoreId || inq.id, style: { padding: "9px 12px", borderTop: idx > 0 ? "1px solid #f8fafc" : "none", display: "flex", gap: "10px", alignItems: "flex-start", background: isNew ? "#fafbff" : "#fff", cursor: "pointer" },
              onClick: function () { if (board) onFlyTo && onFlyTo(board); }
            },
              // Customer
              h("div", { style: { width: 28, height: 28, borderRadius: "50%", background: "linear-gradient(135deg,#7c3aed,#a855f7)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px", fontWeight: 900, color: "#fff", flexShrink: 0 } },
                (inq.name || "?").charAt(0).toUpperCase()),
              h("div", { style: { flex: 1, minWidth: 0 } },
                h("div", { style: { display: "flex", gap: "6px", alignItems: "center", marginBottom: "2px", flexWrap: "wrap" } },
                  h("span", { style: { fontSize: "12px", fontWeight: 700, color: "#0f172a" } }, inq.name || "Customer"),
                  inq.company && h("span", { style: { fontSize: "10px", color: "#64748b" } }, "· " + inq.company)
                ),
                // Board → Vendor chain
                h("div", { style: { display: "flex", gap: "5px", alignItems: "center", flexWrap: "wrap" } },
                  h("div", { style: { display: "inline-flex", alignItems: "center", gap: "4px", background: bt.color + "15", borderRadius: "6px", padding: "2px 6px" } },
                    h("span", { style: { fontSize: "9px", fontWeight: 800, color: bt.color } }, h(PremiumIcon, { name: bt.svgName || "mapPin", size: "1em" })),
                    h("span", { style: { fontSize: "10px", fontWeight: 600, color: "#0f172a", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "120px" } }, board ? board.label || bt.label : "Unknown Board")
                  ),
                  h("span", { style: { fontSize: "10px", color: "#94a3b8" } }, "→"),
                  h("div", { style: { display: "inline-flex", alignItems: "center", gap: "4px", background: "#f0f9ff", borderRadius: "6px", padding: "2px 6px" } },
                    h("span", { style: { fontSize: "9px", fontWeight: 700, color: "#0284c7" } }, "V"),
                    h("span", { style: { fontSize: "10px", fontWeight: 600, color: "#0f172a" } }, inq.vendorName || vendorUser && vendorUser.name || "Unknown Vendor")
                  )
                )
              ),
              h("div", { style: { flexShrink: 0, textAlign: "right" } },
                h("div", { style: { fontSize: "11px", fontWeight: 700, color: "#059669", marginBottom: "3px" } }, inq.budget ? "Rs." + Number(inq.budget).toLocaleString() : "--"),
                h("span", { style: { fontSize: "8px", fontWeight: 800, padding: "2px 7px", borderRadius: "99px", background: isNew ? "#eff6ff" : "#ecfdf5", color: isNew ? "#2563eb" : "#059669", border: "1px solid " + (isNew ? "#bfdbfe" : "#a7f3d0") } }, isNew ? "New" : "Done")
              )
            );
          })
      )
    );
  }

  var sectionHdr = function (t) { return h("div", { style: { fontSize: "11px", fontWeight: 800, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.8px", margin: "10px 0 8px", display: "flex", alignItems: "center", gap: "6px" } }, h("div", { style: { width: 3, height: 12, background: "#2563eb", borderRadius: "99px" } }), t); };

  return h("div", { style: { display: "flex", flexDirection: "column" } },
    // Sub-tab bar
    h("div", { style: { display: "flex", background: "#f1f5f9", borderRadius: "10px", padding: "3px", margin: "10px 14px" } },
      [["vendors", "Vendors"], ["customers", "Customers"], ["trash", "Trash"]].map(function (v) {
        var active = uTab === v[0];
        return h("button", { key: v[0], onClick: function () { setUTab(v[0]); }, style: { flex: 1, padding: "7px 4px", borderRadius: "8px", border: "none", background: active ? "#fff" : "transparent", color: active ? "#0f172a" : "#94a3b8", fontFamily: "inherit", fontSize: "10px", fontWeight: active ? 700 : 500, cursor: "pointer", boxShadow: active ? "0 1px 3px rgba(0,0,0,0.08)" : "none" } }, v[1]);
      })
    ),
    uTab === "vendors" && h("div", { style: { padding: "0 14px 12px" }, className: "anim" },
      sectionHdr("Vendors (" + vendors.length + ")"),
      vendors.map(function (u) {
        var vBoards = markers.filter(function (m) { return m.vendorId === u.vendorId; });
        var vInqs = inquiries.filter(function (inq) { return vBoards.some(function (b) { return b.id === inq.boardId; }); });
        var revenue = bookings.filter(function (bk) { return bk.status === "confirmed" && bk.boards.some(function (b) { return vBoards.some(function (m) { return m.id === b.id; }); }); }).reduce(function (s, bk) { return s + bk.totalCost; }, 0);
        var isExp = expandedVendor === u.email;
        return h("div", { key: u.email, style: { background: "#fff", borderRadius: "16px", border: isExp ? "2px solid #7c3aed" : "1px solid rgba(0,0,0,0.06)", boxShadow: isExp ? "0 8px 24px rgba(124,58,237,0.15)" : "0 4px 12px rgba(0,0,0,0.04)", marginBottom: "12px", overflow: "hidden", transition: "all 0.25s cubic-bezier(0.4, 0, 0.2, 1)" } },
          h("div", {
            style: { display: "flex", gap: "10px", alignItems: "center", padding: "12px", cursor: "pointer", background: isExp ? "#f5f3ff" : "transparent" },
            onClick: function () { setExpandedVendor(isExp ? null : u.email); }
          },
            h("div", { style: { width: 36, height: 36, borderRadius: "50%", background: u.role === "pending_vendor" ? "linear-gradient(135deg,#f59e0b,#b45309)" : "linear-gradient(135deg,#10b981,#047857)", display: "flex", overflow: "hidden", alignItems: "center", justifyContent: "center", fontSize: "15px", fontWeight: 900, color: "#fff", flexShrink: 0, boxShadow: "0 4px 8px rgba(0,0,0,0.12)" } }, u.avatar ? h("img", { src: u.avatar, style: { width: "100%", height: "100%", objectFit: "cover" } }) : (u.name ? u.name.charAt(0).toUpperCase() : u.email.charAt(0).toUpperCase())),
            h("div", { style: { flex: 1 } },
              h("div", { style: { fontSize: "13px", fontWeight: 700, color: "#0f172a" } }, u.name),
              h("div", { style: { fontSize: "11px", color: "#64748b" } }, u.email)
            ),
            h("div", { style: { display: "flex", gap: "6px" } },
              [{ l: "Boards", v: vBoards.length, c: "#2563eb", bg: "linear-gradient(135deg,#eff6ff,#dbeafe)" }, { l: "Inquiries", v: vInqs.length, c: "#7c3aed", bg: "linear-gradient(135deg,#f5f3ff,#ede9fe)" }, { l: "Rev", v: revenue > 0 ? "Rs." + Math.round(revenue / 1000) + "K" : "--", c: "#059669", bg: "linear-gradient(135deg,#f0fdf4,#dcfce7)" }].map(function (s) {
                return h("div", { key: s.l, style: { textAlign: "center", background: s.bg, borderRadius: "8px", padding: "6px 10px", border: "1px solid " + s.c + "20", boxShadow: "inset 0 1px 2px rgba(255,255,255,0.8)" } },
                  h("div", { style: { fontSize: "14px", fontWeight: 900, color: s.c, textShadow: "0 1px 1px rgba(255,255,255,0.9)" } }, s.v),
                  h("div", { style: { fontSize: "8px", color: s.c, opacity: 0.8, textTransform: "uppercase", letterSpacing: "0.5px" } }, s.l));
              })
            ),
            h("button", { onClick: async function (e) { e.stopPropagation(); if (window.confirm("Move vendor to trash?")) { try { await updateDoc(doc(db, "users", u._firestoreId || u.id), { status: "deleted" }); } catch (err) { alert("Error: " + err.message); } } }, style: { padding: "4px 8px", borderRadius: "6px", border: "1px solid #fecdd3", background: "#fff1f2", color: "#dc2626", fontSize: "10px", fontWeight: "bold", cursor: "pointer", marginLeft: "6px", zIndex: 10 } }, "Delete"),
            h("span", { style: { fontSize: "12px", color: "#94a3b8", marginLeft: "4px" } }, isExp ? "▲" : "▼")
          ),
          isExp && h("div", { style: { borderTop: "1px solid #f1f5f9" } },
            h("div", { style: { padding: "6px 12px 4px", fontSize: "9px", fontWeight: 800, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.8px" } }, "Boards"),
            vBoards.length === 0
              ? h("div", { style: { padding: "12px", fontSize: "11px", color: "#94a3b8", textAlign: "center" } }, "No boards")
              : vBoards.map(function (board) {
                var bt = BOARD_TYPES.find(function (t) { return t.type === board.type; }) || BOARD_TYPES[0];
                var av = AVAILABILITY[board.availability || "available"];
                var bInqs = inquiries.filter(function (inq) { return inq.boardId === board.id; });
                var isBExp = expandedBoard === board.id;
                return h("div", { key: board.id, style: { borderTop: "1px solid #f8fafc" } },
                  h("div", {
                    style: { display: "flex", alignItems: "center", gap: "8px", padding: "8px 12px", cursor: "pointer", background: isBExp ? "#f8fafc" : "transparent" },
                    onClick: function () { setExpandedBoard(isBExp ? null : board.id); }
                  },
                    h("div", { style: { width: 24, height: 24, borderRadius: "6px", background: bt.color + "18", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "10px", fontWeight: 800, color: bt.color, flexShrink: 0 } }, h(PremiumIcon, { name: bt.svgName || "mapPin", size: "1em" })),
                    h("div", { style: { flex: 1, minWidth: 0 } },
                      h("div", { style: { fontSize: "11px", fontWeight: 700, color: "#0f172a", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, board.label || bt.label),
                      h("div", { style: { fontSize: "10px", color: "#64748b" } }, board.city || "", board.width && board.height ? " · " + board.width + "×" + board.height + " ft" : "")
                    ),
                    h("div", { style: { display: "flex", gap: "5px", alignItems: "center", flexShrink: 0 } },
                      h("div", { style: { display: "inline-flex", alignItems: "center", gap: "3px", padding: "2px 7px", borderRadius: "99px", background: av.bg, border: "1px solid " + av.border } },
                        h("div", { style: { width: 5, height: 5, borderRadius: "50%", background: av.dot } }),
                        h("span", { style: { fontSize: "8px", fontWeight: 700, color: av.color } }, av.label)
                      ),
                      board.price > 0 && h("span", { style: { fontSize: "10px", fontWeight: 700, color: "#059669" } }, "Rs." + board.price.toLocaleString()),
                      bInqs.length > 0 && h("span", { style: { background: "#f59e0b", color: "#fff", borderRadius: "99px", padding: "1px 7px", fontSize: "9px", fontWeight: 800 } }, bInqs.length + " inq"),
                      h("button", { onClick: function (e) { e.stopPropagation(); onFlyTo && onFlyTo(board); }, style: { padding: "3px 8px", borderRadius: "6px", border: "1px solid #bfdbfe", background: "#eff6ff", color: "#2563eb", fontFamily: "inherit", fontSize: "9px", fontWeight: 700, cursor: "pointer" } }, "Map"),
                      h("span", { style: { fontSize: "10px", color: "#94a3b8" } }, isBExp ? "▲" : "▼")
                    )
                  ),
                  // Inquiries under board
                  isBExp && h("div", { style: { background: "#fffbeb", borderTop: "1px solid #fde68a", padding: "8px 12px" } },
                    h("div", { style: { fontSize: "9px", fontWeight: 800, color: "#d97706", textTransform: "uppercase", marginBottom: "6px" } }, "Inquiries (" + bInqs.length + ")"),
                    bInqs.length === 0
                      ? h("div", { style: { fontSize: "11px", color: "#94a3b8", textAlign: "center", padding: "8px" } }, "No inquiries")
                      : bInqs.map(function (inq) {
                        return h("div", { key: inq._firestoreId || inq.id, style: { display: "flex", gap: "8px", alignItems: "center", background: "#fff", borderRadius: "8px", padding: "8px 10px", marginBottom: "5px", border: "1px solid #fde68a" } },
                          h("div", { style: { width: 26, height: 26, borderRadius: "50%", background: "linear-gradient(135deg,#3b82f6,#1d4ed8)", display: "flex", overflow: "hidden", alignItems: "center", justifyContent: "center", fontSize: "12px", fontWeight: 900, color: "#fff", flexShrink: 0, boxShadow: "0 2px 4px rgba(0,0,0,0.15)" } },
                            inq.avatar ? h("img", { src: inq.avatar, style: { width: "100%", height: "100%", objectFit: "cover" } }) : (inq.name || "?").charAt(0).toUpperCase()),
                          h("div", { style: { flex: 1, minWidth: 0 } },
                            h("div", { style: { fontSize: "11px", fontWeight: 700, color: "#0f172a" } }, inq.name || "Customer"),
                            h("div", { style: { fontSize: "10px", color: "#64748b" } }, inq.company || "", inq.phone ? " · " + inq.phone : "")
                          ),
                          h("div", { style: { textAlign: "right", flexShrink: 0 } },
                            inq.budget && h("div", { style: { fontSize: "10px", fontWeight: 700, color: "#059669" } }, "Rs." + Number(inq.budget).toLocaleString()),
                            h("div", { style: { fontSize: "8px", fontWeight: 800, color: (inq.status || "new") === "responded" ? "#059669" : "#d97706" } }, (inq.status || "new") === "responded" ? "✓ Responded" : "● New")
                          ),
                          h("div", { style: { display: "flex", gap: "4px" } },
                            h("button", { onClick: function () { window.open("tel:" + inq.phone); }, style: { padding: "4px 7px", borderRadius: "6px", border: "none", background: "#ecfdf5", color: "#059669", fontFamily: "inherit", fontSize: "9px", fontWeight: 700, cursor: "pointer" } }, "Call"),
                            h("button", { onClick: function () { window.open("mailto:" + inq.email); }, style: { padding: "4px 7px", borderRadius: "6px", border: "none", background: "#eff6ff", color: "#2563eb", fontFamily: "inherit", fontSize: "9px", fontWeight: 700, cursor: "pointer" } }, "Email")
                          )
                        );
                      })
                  )
                );
              })
          )
        );
      })
    ),
    uTab === "customers" && h("div", { style: { padding: "0 14px 12px" }, className: "anim" },
      sectionHdr("Customers (" + (users || []).filter(function (u) { return u.role === "customer"; }).length + ")"),
      (users || []).filter(function (u) { return u.role === "customer"; }).map(function (u) {
        var bks = bookings.filter(function (b) { return b.customerEmail === u.email; });
        var inqs = inquiries.filter(function (i) { return i.email === u.email || i.submittedByEmail === u.email; });
        var isCExp = expandedCustomer === u.email;
        return h("div", { key: u.email, style: { background: "#fff", borderRadius: "16px", border: isCExp ? "2px solid #059669" : "1px solid rgba(0,0,0,0.06)", boxShadow: isCExp ? "0 8px 24px rgba(5,150,105,0.15)" : "0 4px 12px rgba(0,0,0,0.04)", marginBottom: "12px", overflow: "hidden", transition: "all 0.25s cubic-bezier(0.4, 0, 0.2, 1)" } },
          h("div", {
            style: { display: "flex", gap: "10px", alignItems: "center", padding: "12px", cursor: "pointer", background: isCExp ? "#ecfdf5" : "transparent" },
            onClick: function () { setExpandedCustomer(isCExp ? null : u.email); }
          },
            h("div", { style: { width: 36, height: 36, borderRadius: "50%", background: "linear-gradient(135deg,#3b82f6,#1d4ed8)", display: "flex", overflow: "hidden", alignItems: "center", justifyContent: "center", fontSize: "15px", fontWeight: 900, color: "#fff", flexShrink: 0, boxShadow: "0 4px 8px rgba(0,0,0,0.12)" } }, u.avatar ? h("img", { src: u.avatar, style: { width: "100%", height: "100%", objectFit: "cover" } }) : (u.name ? u.name.charAt(0).toUpperCase() : u.email.charAt(0).toUpperCase())),
            h("div", { style: { flex: 1 } }, h("div", { style: { fontSize: "13px", fontWeight: 700, color: "#0f172a" } }, u.name), h("div", { style: { fontSize: "11px", color: "#64748b" } }, u.email)),
            h("div", { style: { display: "flex", gap: "6px" } },
              [{ l: "Bookings", v: bks.length, c: "#2563eb", bg: "linear-gradient(135deg,#eff6ff,#dbeafe)" }, { l: "Enquiries", v: inqs.length, c: "#7c3aed", bg: "linear-gradient(135deg,#f5f3ff,#ede9fe)" }].map(function (s) {
                return h("div", { key: s.l, style: { textAlign: "center", background: s.bg, borderRadius: "8px", padding: "6px 10px", border: "1px solid " + s.c + "20", boxShadow: "inset 0 1px 2px rgba(255,255,255,0.8)" } },
                  h("div", { style: { fontSize: "14px", fontWeight: 900, color: s.c, textShadow: "0 1px 1px rgba(255,255,255,0.9)" } }, s.v),
                  h("div", { style: { fontSize: "8px", color: s.c, opacity: 0.8, textTransform: "uppercase", letterSpacing: "0.5px" } }, s.l));
              })
            ),
            h("span", { style: { fontSize: "12px", color: "#94a3b8", marginLeft: "4px" } }, isCExp ? "▲" : "▼")
          ),
          isCExp && h("div", { style: { borderTop: "1px solid #f1f5f9", background: "linear-gradient(to bottom, #f8fafc, #ffffff)" } },
            h("div", { style: { padding: "10px 14px", display: "flex", justifyContent: "space-between", alignItems: "center" } },
              h("div", { style: { fontSize: "10px", fontWeight: 800, color: "#0f172a", textTransform: "uppercase", letterSpacing: "1px" } }, "Booked Campaigns & Locations (" + bks.reduce(function (s, bk) { return s + (bk.boards || []).length }, 0) + ")")
            ),
            bks.length === 0
              ? h("div", { style: { padding: "12px", fontSize: "11px", color: "#94a3b8", textAlign: "center", fontStyle: "italic" } }, "No active bookings available.")
              : h("div", { style: { maxHeight: "250px", overflowY: "auto" } },
                bks.map(function (bk) {
                  return h("div", { key: bk.id, style: {} },
                    h("div", { style: { padding: "10px 14px", background: "var(--brand-gradient)", fontSize: "11px", fontWeight: 800, color: "#fff", borderTop: "1px solid rgba(0,0,0,0.1)", display: "flex", justifyContent: "space-between", alignItems: "center" } },
                      h("span", { style: { textShadow: "0 1px 2px rgba(0,0,0,0.2)" } }, (bk.campaignName || "Campaign") + " • " + new Date(bk.bookedAt).toLocaleDateString("en-IN")),
                      h("div", { style: { display: "flex", gap: "8px", alignItems: "center" } },
                        (bk.status === "confirmed" || bk.status === "paid") && h("button", { onClick: function (e) { e.stopPropagation(); onGenerateInvoice && onGenerateInvoice(bk); }, style: { padding: "6px 12px", background: "#fff", border: "none", borderRadius: "99px", color: "var(--brand-color)", fontSize: "10px", fontWeight: "900", cursor: "pointer", boxShadow: "0 2px 4px rgba(0,0,0,0.15)", transition: "all 0.15s" }, onMouseEnter: function (e) { e.currentTarget.style.transform = "translateY(-1px)"; e.currentTarget.style.boxShadow = "0 4px 8px rgba(0,0,0,0.2)"; }, onMouseLeave: function (e) { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 2px 4px rgba(0,0,0,0.15)"; } }, h("div", { style: { display: "flex", alignItems: "center", gap: "4px" } }, h(PremiumIcon, { name: "file", size: 14 }), "Invoice")),
                        h("span", { style: { background: bk.status === "confirmed" ? "rgba(255,255,255,0.2)" : (bk.status === "cancelled" ? "#dc2626" : "rgba(255,255,255,0.2)"), padding: "4px 8px", borderRadius: "6px", color: "#fff", textTransform: "uppercase", fontSize: "9px" } }, bk.status)
                      )
                    ),
                    (bk.boards || []).map(function (b, bi) {
                      var liveBd = markers.find(function (m) { return m.id === b.id });
                      var bt = BOARD_TYPES.find(function (t) { return t.type === b.type; }) || BOARD_TYPES[0];
                      return h("div", {
                        key: b.id + "-" + bi,
                        style: { display: "flex", alignItems: "center", gap: "10px", padding: "10px 14px", borderBottom: "1px solid #f1f5f9", cursor: "pointer", transition: "all 0.2s", background: "#fff" },
                        onClick: function () { var target = liveBd || b; if (target.lat && target.lng) onFlyTo && onFlyTo(target); },
                        onMouseEnter: function (e) { e.currentTarget.style.background = "#fafafa"; e.currentTarget.style.paddingLeft = "18px"; },
                        onMouseLeave: function (e) { e.currentTarget.style.background = "#fff"; e.currentTarget.style.paddingLeft = "14px"; }
                      },
                        h("div", { style: { width: 22, height: 22, borderRadius: "5px", background: bt.color + "18", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "10px", color: bt.color, flexShrink: 0 } }, h(PremiumIcon, { name: bt.svgName || "mapPin", size: "1em" })),
                        h("div", { style: { flex: 1, minWidth: 0 } },
                          h("div", { style: { fontSize: "11px", fontWeight: 700, color: "#0f172a", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, b.label || (liveBd && liveBd.label) || bt.label),
                          h("div", { style: { fontSize: "9px", color: "#64748b" } }, b.city || (liveBd && liveBd.city) || "")
                        ),
                        h("div", { style: { fontSize: "10px", fontWeight: 700, color: "#059669" } }, b.price > 0 ? "Rs." + b.price.toLocaleString() : ""),
                        h("button", { style: { padding: "4px 8px", borderRadius: "6px", border: "1px solid #bfdbfe", background: "#eff6ff", color: "#2563eb", fontFamily: "inherit", fontSize: "9px", fontWeight: 700, cursor: "pointer", marginLeft: "4px" } }, "Map")
                      );
                    })
                  );
                })
              )
          )
        );
      })
    ),
    uTab === "trash" && h("div", { style: { padding: "0 14px 12px" }, className: "anim" },
      sectionHdr("Trash (" + trashedVendors.length + ")"),
      trashedVendors.length === 0 ? h("div", { style: { padding: "24px", textAlign: "center", color: "#94a3b8", fontSize: "12px" } }, "Trash is empty") :
        trashedVendors.map(function (u) {
          return h("div", { key: u.email, style: { background: "#fff", borderRadius: "12px", border: "1.5px solid #f1f5f9", marginBottom: "8px", overflow: "hidden", display: "flex", alignItems: "center", padding: "12px", gap: "10px" } },
            h("div", { style: { width: 36, height: 36, borderRadius: "50%", background: "#e2e8f0", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "15px", fontWeight: 900, color: "#94a3b8", flexShrink: 0 } }, (u.name || "?")[0]),
            h("div", { style: { flex: 1 } },
              h("div", { style: { fontSize: "13px", fontWeight: 700, color: "#475569" } }, u.name),
              h("div", { style: { fontSize: "11px", color: "#94a3b8" } }, u.email)
            ),
            h("button", { onClick: async function () { try { await updateDoc(doc(db, "users", u._firestoreId || u.id), { status: "active" }); } catch (err) { alert("Error"); } }, style: { padding: "6px 12px", borderRadius: "8px", border: "1px solid #bfdbfe", background: "#eff6ff", color: "#2563eb", fontSize: "11px", fontWeight: "bold", cursor: "pointer" } }, "Restore"),
            h("button", { onClick: async function () { if (window.confirm("Perm. delete?")) { try { await deleteDoc(doc(db, "users", u._firestoreId || u.id)); } catch (err) { alert("Error"); } } }, style: { padding: "6px 12px", borderRadius: "8px", border: "none", background: "#ef4444", color: "#fff", fontSize: "11px", fontWeight: "bold", cursor: "pointer" } }, "Delete Perm")
          );
        })
    )
  );
}

// ─── ADMIN: ASSIGN CAMPAIGN ───────────────────────────────────────────────────
function AdminAssignPanel(p) {
  var { markers, bookings, inquiries, onUpdateBooking } = p;
  var pending = bookings.filter(function (b) { return b.status === "pending"; });
  var [selBk, setSelBk] = useState(null);
  var [assignedBoards, setAssignedBoards] = useState([]);
  function toggleBoard(b) { setAssignedBoards(function (prev) { return prev.find(function (x) { return x.id === b.id; }) ? prev.filter(function (x) { return x.id !== b.id; }) : prev.concat([b]); }); }
  function confirmAssign() { if (!selBk) return; onUpdateBooking(selBk._firestoreId, "confirmed", assignedBoards.length ? assignedBoards : selBk.boards); setSelBk(null); setAssignedBoards([]); }
  return h("div", { style: { display: "flex", flexDirection: "column", padding: "12px 14px", gap: "10px" } },
    h("div", { style: { fontSize: "13px", fontWeight: 800, color: "#0f172a" } }, "Assign Campaigns"),
    pending.length === 0
      ? h("div", { style: { textAlign: "center", padding: "30px", color: "#94a3b8", fontSize: "12px" } }, "No pending campaigns to assign.")
      : pending.map(function (bk) {
        return h("div", { key: bk.id, style: { background: "#fff", borderRadius: "12px", border: "1.5px solid " + (selBk && selBk.id === bk.id ? "#2563eb" : "#e2e8f0"), padding: "12px", cursor: "pointer" }, onClick: function () { setSelBk(bk); setAssignedBoards(bk.boards || []); } },
          h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "6px" } },
            h("div", null, h("div", { style: { fontSize: "12px", fontWeight: 800, color: "#0f172a" } }, bk.campaignName || "Campaign " + String(bk.id).slice(-4)), h("div", { style: { fontSize: "10px", color: "#64748b" } }, bk.customerName + " | " + bk.boards.length + " boards"), h("div", { style: { fontSize: "10px", color: "#94a3b8" } }, new Date(bk.bookedAt).toLocaleDateString("en-IN"))),
            h("div", { style: { background: "#fffbeb", border: "1px solid #fde68a", borderRadius: "99px", padding: "2px 8px", fontSize: "9px", fontWeight: 700, color: "#d97706" } }, "Pending")
          ),
          h("div", { style: { fontSize: "11px", fontWeight: 700, color: "#059669" } }, "Rs." + bk.totalCost.toLocaleString() + " | " + (bk.days || 30) + " days")
        );
      }),
    selBk && h("div", { style: { background: "#f8fafc", borderRadius: "12px", border: "1px solid #e2e8f0", padding: "12px" } },
      h("div", { style: { fontSize: "12px", fontWeight: 700, color: "#0f172a", marginBottom: "8px" } }, "Assign Boards to: " + selBk.campaignName),
      h("div", { style: { maxHeight: 180, overflowY: "auto", marginBottom: "8px" } },
        markers.filter(function (m) { return (m.availability || "available") === "available"; }).map(function (m) {
          var bt = BOARD_TYPES.find(function (t) { return t.type === m.type; }) || BOARD_TYPES[0];
          var isSel = !!assignedBoards.find(function (b) { return b.id === m.id; });
          return h("div", { key: m.id, onClick: function () { toggleBoard(m); }, style: { display: "flex", gap: "8px", alignItems: "center", padding: "6px 8px", borderRadius: "7px", cursor: "pointer", background: isSel ? bt.color + "12" : "transparent", border: "1px solid " + (isSel ? bt.color + "30" : "transparent"), marginBottom: "3px" } },
            h("div", { style: { width: 20, height: 20, borderRadius: "50%", background: isSel ? bt.color : "#e2e8f0", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "10px", flexShrink: 0 } }, isSel ? "✓" : ""),
            h("div", { style: { fontSize: "11px", fontWeight: 600, color: "#0f172a", flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, m.label || bt.label),
            h("div", { style: { fontSize: "10px", color: "#94a3b8" } }, m.city || "")
          );
        })
      ),
      h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px" } },
        h("button", { onClick: confirmAssign, style: { padding: "9px", borderRadius: "9px", border: "none", background: "#059669", color: "#fff", fontFamily: "inherit", fontSize: "12px", fontWeight: 700, cursor: "pointer" } }, "Confirm & Assign"),
        h("button", { onClick: function () { setSelBk(null); setAssignedBoards([]); }, style: { padding: "9px", borderRadius: "9px", border: "1px solid #e2e8f0", background: "#f8fafc", color: "#64748b", fontFamily: "inherit", fontSize: "12px", fontWeight: 600, cursor: "pointer" } }, "Cancel")
      )
    )
  );
}

// ─── ADMIN: PAYMENTS PANEL ────────────────────────────────────────────────────
function AdminPaymentsPanel(p) {
  var { bookings, globalSettings, onRefreshSettings } = p;
  var confirmed = (bookings || []).filter(function (b) { return b.status === "confirmed" || b.status === "paid"; });
  var totalRevenue = confirmed.reduce(function (sum, b) {
    return sum + (b.boards ? b.boards.reduce(function (s, brd) { return s + (brd.price || 0); }, 0) : 0) * (b.days || 30) / 30;
  }, 0);

  return h("div", { style: { display: "flex", flexDirection: "column", gap: "24px", padding: "24px" }, className: "anim" },
    h("div", null,
      h("div", { style: { fontSize: "20px", fontWeight: 900, color: "var(--text-primary)", letterSpacing: "-0.5px" } }, "Payments & Billing"),
      h("div", { style: { fontSize: "12px", color: "var(--text-secondary)" } }, "Manage your unified company QR code and view collected revenue.")
    ),

    // Revenue Header
    h("div", { className: "glass-panel", style: { padding: "24px", borderRadius: "16px", background: "linear-gradient(135deg, var(--bg-solid), var(--bg-main))", border: "1px solid var(--border-light)", display: "flex", gap: "20px", alignItems: "center" } },
      h("div", { style: { width: "64px", height: "64px", borderRadius: "16px", background: "rgba(16, 185, 129, 0.1)", color: "#10B981", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "32px", boxShadow: "inset 0 2px 4px rgba(255,255,255,0.5)" } }, "₹"),
      h("div", null,
        h("div", { style: { fontSize: "13px", fontWeight: 800, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "4px" } }, "Total Confirmed Revenue"),
        h("div", { style: { fontSize: "32px", fontWeight: 900, color: "var(--text-primary)", letterSpacing: "-1px" } }, "₹" + Math.round(totalRevenue).toLocaleString("en-IN"))
      )
    ),

    // QR Upload Section
    h("div", { style: { background: "var(--bg-solid)", borderRadius: "16px", padding: "24px", border: "1px solid var(--border-light)", boxShadow: "0 12px 32px rgba(0,0,0,0.02)" } },
      h("div", { style: { fontSize: "16px", fontWeight: 800, color: "var(--text-primary)", marginBottom: "8px" } }, "Company Scanner / UPI QR"),
      h("div", { style: { fontSize: "12px", color: "var(--text-secondary)", marginBottom: "20px" } }, "When customers generate an invoice, this QR code will be embedded so they can pay you directly."),
      h("div", { style: { display: "flex", gap: "24px", alignItems: "center" } },
        h("div", { style: { width: "160px", height: "160px", borderRadius: "16px", border: "2px dashed var(--border-active)", background: "var(--bg-muted)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", overflow: "hidden", position: "relative" } },
          (globalSettings || {}).paymentQR ? h("img", { src: (globalSettings || {}).paymentQR, style: { width: "100%", height: "100%", objectFit: "contain" } }) : h(React.Fragment, null,
            h("div", { style: { fontSize: "32px", color: "var(--text-tertiary)", marginBottom: "8px" } }, "📷"),
            h("div", { style: { fontSize: "10px", fontWeight: 700, color: "var(--text-secondary)" } }, "No QR Uploaded")
          )
        ),
        h("div", { style: { flex: 1 } },
          h("input", {
            type: "file", accept: "image/*", id: "qrInput", style: { display: "none" }, onChange: function (e) {
              var file = e.target.files[0];
              if (!file) return;
              var reader = new FileReader();
              reader.onload = async function (ev) {
                var b64 = ev.target.result;
                try {
                  await setDoc(doc(db, "settings", "global"), { paymentQR: b64 }, { merge: true });
                  if (onRefreshSettings) onRefreshSettings(Date.now());
                  alert("Payment QR Code successfully saved to global settings!");
                } catch (err) {
                  console.error(err);
                  alert("Error saving QR code to Firebase.");
                }
              };
              reader.readAsDataURL(file);
            }
          }),
          h("button", { onClick: function () { document.getElementById("qrInput").click(); }, style: { padding: "12px 24px", borderRadius: "8px", background: "var(--brand-gradient)", color: "#fff", border: "none", fontSize: "13px", fontWeight: 800, cursor: "pointer", boxShadow: "0 4px 12px rgba(37,99,235,0.2)" } }, "Upload New QR Image"),
          h("div", { style: { fontSize: "10px", color: "var(--text-tertiary)", marginTop: "12px" } }, "Supported formats: JPG, PNG, SVG. Recommended square ratio.")
        )
      )
    ),

    // Transactions list
    h("div", null,
      h("div", { style: { fontSize: "14px", fontWeight: 800, color: "var(--text-primary)", marginBottom: "16px" } }, "Recent Paid & Confirmed Bookings"),
      confirmed.length === 0 ? h("div", { style: { padding: "32px", textAlign: "center", border: "1px dashed var(--border-light)", borderRadius: "12px", color: "var(--text-secondary)", fontSize: "12px" } }, "No confirmed or paid bookings yet.") :
        h("div", { style: { background: "var(--bg-solid)", borderRadius: "12px", border: "1px solid var(--border-light)", overflow: "hidden" } },
          confirmed.map(function (bk, idx) {
            var cost = (bk.boards ? bk.boards.reduce(function (s, brd) { return s + (brd.price || 0); }, 0) : 0) * (bk.days || 30) / 30;
            var paymentDateObj = bk.paidAt ? new Date(bk.paidAt) : (bk.bookedAt ? new Date(bk.bookedAt) : (bk.createdAt ? new Date(bk.createdAt) : null));
            var paymentDateStr = paymentDateObj ? paymentDateObj.toLocaleDateString("en-IN", { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute:'2-digit' }) : "Unknown Date";
            var boardDetails = bk.boards ? bk.boards.map(function(b) { return b.label || b.type || "Board"; }).join(", ") : "No boards";
            if (boardDetails.length > 50) boardDetails = boardDetails.substring(0, 47) + "...";

            return h("div", { key: bk.id, style: { padding: "16px", borderBottom: idx < confirmed.length - 1 ? "1px solid var(--border-light)" : "none", display: "flex", alignItems: "flex-start", justifyContent: "space-between" } },
              h("div", { style: { flex: 1, paddingRight: "16px" } },
                h("div", { style: { display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" } },
                  h("div", { style: { fontSize: "14px", fontWeight: 800, color: "var(--text-primary)" } }, bk.customerName || bk.customerEmail),
                  h("div", { style: { display: "inline-flex", background: bk.status === "paid" ? "rgba(16, 185, 129, 0.1)" : "rgba(37, 99, 235, 0.1)", color: bk.status === "paid" ? "#10B981" : "#2563eb", fontSize: "9px", fontWeight: 800, padding: "2px 6px", borderRadius: "6px" } }, bk.status === "paid" ? "PAID" : "CONFIRMED")
                ),
                h("div", { style: { fontSize: "12px", color: "var(--text-secondary)", marginBottom: "4px", display: "flex", alignItems: "center", gap: "6px" } }, 
                  h("span", { style: { fontWeight: 700, color: "var(--text-primary)" } }, "Paid On:"), paymentDateStr
                ),
                h("div", { style: { fontSize: "12px", color: "var(--text-secondary)", lineHeight: "1.4" } }, 
                  h("span", { style: { fontWeight: 700, color: "var(--text-primary)" } }, "Details: "), boardDetails + " (" + (bk.boards ? bk.boards.length : 0) + " boards for " + (bk.days || 30) + " days)"
                )
              ),
              h("div", { style: { textAlign: "right", display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "4px" } },
                h("div", { style: { fontSize: "18px", fontWeight: 900, color: "var(--brand-color)", letterSpacing: "-0.5px" } }, "₹" + Math.round(cost).toLocaleString("en-IN"))
              )
            );
          })
        )
    )
  );
}

// ─── STANDALONE ADMIN POPUP ───────────────────────────────────────────────────
const StandaloneAdminPopupInner = React.memo(function(p) {
  var m = p.m;
  var shortId = p.shortId;
  var [draft, setDraft] = React.useState({
    boardNo: m.boardNo || shortId, label: m.label || "", city: m.city || "",
    price: m.price || 0, score: m.score || 0, reach: m.reach || 0,
    type: m.type || "billboard", subtype: m.subtype || "",
    availability: m.availability || "available",
    width: m.width || "", height: m.height || ""
  });
  var [saved, setSaved] = React.useState(false);
  var [fetchingReach, setFetchingReach] = React.useState(false);
  var [roadInfo, setRoadInfo] = React.useState(null);
  var [sizeErr, setSizeErr] = React.useState(false);
  function upd(k, v) { setDraft(function (d) { return Object.assign({}, d, { [k]: v }); }); setSaved(false); setSizeErr(false); }
  async function autoReach() { setFetchingReach(true); setRoadInfo(null); var res = await fetchRoadReach(m.lat, m.lng); if (res) { upd("reach", res.reach); setRoadInfo(res); } setFetchingReach(false); }
  React.useEffect(function () { if (!m.reach || m.reach === 0) autoReach(); }, []);
  function handleSave() { if (!draft.width || !draft.height) { setSizeErr(true); return; } p.savePin(m.id, draft); setSaved(true); setTimeout(function () { setSaved(false); }, 2200); }
  async function handleUpload(file) { if (!file) return; var data = await compressImage(file, 800, 600, 0.7); try { await updateDoc(doc(db, "markers", String(m.id)), { ad: data }); } catch (e) { console.error("Upload error:", e); } }
  var inp = { width: "100%", padding: "6px 9px", border: "1.5px solid #e2e8f0", borderRadius: "7px", fontFamily: "inherit", fontSize: "11px", color: "var(--text-primary)", background: "var(--bg-main)", outline: "none" };
  var lbl = { fontSize: "9px", fontWeight: 700, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.8px", display: "block", marginBottom: "2px" };
  var row = { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "7px", marginBottom: "7px" };
  var currentBT2 = BOARD_TYPES.find(function (bt2) { return bt2.type === draft.type; }) || BOARD_TYPES[0];
  return h("div", { style: { padding: "8px 12px 10px", display: "flex", flexDirection: "column", gap: "0" }, ref: function (el) { if (el) L.DomEvent.disableClickPropagation(el); } },
    // Row 1: Board No + City
    h("div", { style: row },
      h("div", null, h("label", { style: lbl }, "Board No."), h("input", { style: Object.assign({}, inp, { fontFamily: "monospace", fontWeight: 700, letterSpacing: "1px", background: "var(--bg-solid)", borderColor: "var(--border-light)" }), value: draft.boardNo, onChange: function (ev) { upd("boardNo", ev.target.value.toUpperCase()); } })),
      h("div", null, h("label", { style: lbl }, "City"), h("input", { style: inp, value: draft.city, onChange: function (ev) { upd("city", ev.target.value); } }))
    ),
    // Row 2: Name
    h("div", { style: { marginBottom: "7px" } },
      h("label", { style: lbl }, "Board Name / Location"),
      h("input", { style: inp, value: draft.label, placeholder: "e.g. MG Road Billboard", onChange: function (ev) { upd("label", ev.target.value); } })
    ),
    // Row 3: Type + Subtype
    h("div", { style: row },
      h("div", null, h("label", { style: lbl }, "Type"), h("select", { style: Object.assign({}, inp, { cursor: "pointer" }), value: draft.type, onChange: function (ev) { upd("type", ev.target.value); upd("subtype", ""); } }, BOARD_TYPES.map(function (bt2) { return h("option", { key: bt2.type, value: bt2.type }, bt2.label); }))),
      h("div", null, h("label", { style: lbl }, "Sub Type"), h("select", { style: Object.assign({}, inp, { cursor: "pointer" }), value: draft.subtype || "", onChange: function (ev) { upd("subtype", ev.target.value); } }, h("option", { value: "" }, "Select..."), currentBT2.subtypes.map(function (st) { return h("option", { key: st, value: st }, st); })))
    ),
    // Row 4: Price + Score
    h("div", { style: row },
      h("div", null, h("label", { style: lbl }, "Price Rs./mo"), h("input", { style: inp, type: "number", value: draft.price, onChange: function (ev) { upd("price", ev.target.value); } })),
      h("div", null, h("label", { style: lbl }, "Score"), h("input", { style: inp, type: "number", value: draft.score, onChange: function (ev) { upd("score", ev.target.value); } }))
    ),
    // Row 5: Size
    h("div", { style: { marginBottom: "7px" } },
      h("label", { style: Object.assign({}, lbl, { color: sizeErr ? "#fca5a5" : "#64748b" }) }, "Size ft " + (sizeErr ? "— Required!" : "")),
      h("div", { style: { display: "flex", gap: "6px", alignItems: "center" } },
        h("input", { style: Object.assign({}, inp, { borderColor: sizeErr && !draft.width ? "#fca5a5" : "var(--border-light)" }), type: "number", placeholder: "W", value: draft.width, onChange: function (ev) { upd("width", ev.target.value); } }),
        h("span", { style: { color: "var(--text-secondary)", fontWeight: 700, flexShrink: 0 } }, "×"),
        h("input", { style: Object.assign({}, inp, { borderColor: sizeErr && !draft.height ? "#fca5a5" : "var(--border-light)" }), type: "number", placeholder: "H", value: draft.height, onChange: function (ev) { upd("height", ev.target.value); } })
      ),
      draft.width && draft.height && h("div", { style: { fontSize: "9px", color: "var(--brand-color)", marginTop: "3px", fontWeight: 600 } }, draft.width + "×" + draft.height + " ft = " + (draft.width * draft.height) + " sq ft")
    ),
    // Row 6: Reach
    h("div", { style: { marginBottom: "7px" } },
      h("label", { style: lbl }, "Daily Reach"),
      h("div", { style: { display: "flex", gap: "5px" } },
        h("input", { style: Object.assign({}, inp, { flex: 1 }), type: "number", value: draft.reach, placeholder: "e.g. 8000", onChange: function (ev) { upd("reach", ev.target.value); } }),
        h("button", { onClick: autoReach, disabled: fetchingReach, style: { flexShrink: 0, padding: "0 10px", border: "none", borderRadius: "7px", background: "var(--brand-color)", color: "#fff", cursor: "pointer", fontSize: "10px", fontWeight: 700, fontFamily: "inherit" } }, fetchingReach ? "..." : "Auto")
      ),
      roadInfo && h("div", { style: { fontSize: "9px", fontWeight: 700, color: "#10b981", marginTop: "2px" } }, "~" + roadInfo.reach.toLocaleString() + "/day (" + roadInfo.roadType + ")")
    ),
    // Row 7: Availability
    h("div", { style: { marginBottom: "7px" } },
      h("label", { style: lbl }, "Availability"),
      h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "4px" } },
        Object.entries(AVAILABILITY).map(function (kv) {
          var k = kv[0], avItem = kv[1]; var active = draft.availability === k;
          return h("button", { key: k, onClick: function () { upd("availability", k); }, style: { padding: "5px 3px", borderRadius: "7px", border: "1.5px solid " + (active ? avItem.border : "var(--border-light)"), background: active ? avItem.bg : "var(--bg-solid)", color: active ? avItem.color : "var(--text-secondary)", fontFamily: "inherit", fontSize: "9px", fontWeight: active ? 800 : 600, cursor: "pointer", textAlign: "center" } },
            h("div", { style: { width: 6, height: 6, borderRadius: "50%", background: active ? avItem.dot : "var(--border-light)", margin: "0 auto 2px" } }), avItem.label);
        })
      )
    ),
    // Row 8: Image upload (compact)
    h("div", { style: { marginBottom: "7px" } },
      h("label", { style: lbl }, "Board Image"),
      m.ad
        ? h("div", { style: { display: "flex", gap: "6px", alignItems: "center" } },
          h("img", { src: m.ad, style: { width: 52, height: 36, objectFit: "cover", borderRadius: "5px", border: "1px solid var(--border-light)", flexShrink: 0 }, alt: "ad" }),
          h("label", { style: { flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: "5px", background: "var(--bg-main)", border: "1.5px dashed var(--border-light)", borderRadius: "7px", padding: "6px", cursor: "pointer", fontSize: "10px", color: "var(--text-secondary)", fontWeight: 600 } },
            "Change Image", h("input", { type: "file", accept: "image/*", style: { display: "none" }, onChange: function (ev) { handleUpload(ev.target.files[0]); } }))
        )
        : h("label", { style: { display: "flex", alignItems: "center", justifyContent: "center", gap: "5px", background: "var(--bg-main)", border: "1.5px dashed var(--border-light)", borderRadius: "7px", padding: "8px", cursor: "pointer", fontSize: "10px", color: "var(--text-secondary)", fontWeight: 600 } },
          "📷 Upload Image", h("input", { type: "file", accept: "image/*", style: { display: "none" }, onChange: function (ev) { handleUpload(ev.target.files[0]); } })
        )
    ),
    // Row 9: Vendor (compact single line)
    h("div", { style: { display: "flex", alignItems: "center", gap: "7px", padding: "6px 8px", background: m.vendorName ? "var(--bg-muted)" : "var(--bg-solid)", borderRadius: "8px", border: "1px solid " + (m.vendorName ? "var(--border-light)" : "var(--border-light)"), marginBottom: "10px" } },
      h("div", { style: { width: 24, height: 24, borderRadius: "50%", background: m.vendorName ? "var(--brand-gradient)" : "var(--text-secondary)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "10px", fontWeight: 900, color: "#fff", flexShrink: 0 } }, m.vendorName ? m.vendorName.charAt(0).toUpperCase() : "A"),
      h("div", { style: { flex: 1, minWidth: 0 } },
        h("div", { style: { fontSize: "11px", fontWeight: 700, color: "var(--text-primary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, m.vendorName || "Admin (Direct)"),
        m.vendorEmail && h("div", { style: { fontSize: "9px", color: "var(--brand-color)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, m.vendorEmail)
      ),
      m.vendorEmail && h("button", { onClick: function () { window.open("mailto:" + m.vendorEmail); }, style: { padding: "3px 8px", borderRadius: "5px", border: "none", background: "var(--brand-color)", color: "#fff", fontFamily: "inherit", fontSize: "9px", fontWeight: 700, cursor: "pointer", flexShrink: 0 } }, "Email")
    ),
    // Row 10: Action buttons — 2x2 grid
    h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px", paddingBottom: "6px" } },
      h("button", { onClick: handleSave, style: { padding: "9px", borderRadius: "8px", border: "none", background: saved ? "#10b981" : "var(--text-primary)", color: "#fff", fontFamily: "inherit", fontSize: "11px", fontWeight: 700, cursor: "pointer", transition: "background 0.2s" } }, saved ? "✓ Saved!" : "Save Changes"),
      h("button", { onClick: function () { p.toggleSelect(m); }, style: { padding: "9px", borderRadius: "8px", border: "1.5px solid " + (p.isSel ? "var(--brand-color)" : "var(--border-light)"), background: p.isSel ? "var(--brand-color)20" : "var(--bg-main)", color: p.isSel ? "var(--brand-color)" : "var(--text-secondary)", fontFamily: "inherit", fontSize: "11px", fontWeight: 700, cursor: "pointer" } }, p.isSel ? "✓ Selected" : "+ Select"),
      h("button", { onClick: function () { window.open("https://www.google.com/maps?q=" + m.lat + "," + m.lng, "_blank"); }, style: { padding: "9px", borderRadius: "8px", border: "1px solid var(--border-light)", background: "var(--bg-main)", color: "var(--text-secondary)", fontFamily: "inherit", fontSize: "11px", fontWeight: 600, cursor: "pointer" } }, "Open Maps"),
      h("button", { onClick: function () { p.delPin(m.id); }, style: { padding: "9px", borderRadius: "8px", border: "none", background: "#ef4444", color: "#fff", fontFamily: "inherit", fontSize: "11px", fontWeight: 700, cursor: "pointer" } }, "🗑 Delete Pin")
    )
  );
});

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const { currentUser, loading: authLoading } = useAuth();

  // ── Auth ──────────────────────────────────────────────────
  var [isLoggedIn, setIsLoggedIn] = useState(false);
  var [loginUser, setLoginUser] = useState(null);
  var [role, setRole] = useState("admin");
  var [rightTab, setRightTab] = useState("inventory");
  var [lastUpdate, setLastUpdate] = useState(Date.now());
  var [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  var [isDarkMode, setIsDarkMode] = useState(() => localStorage.getItem("theme") === "dark");
  var [globalSettings, setGlobalSettings] = useState({});
  var [payInq, setPayInq] = useState(null);
  var [isProcessingGeo, setIsProcessingGeo] = useState(false);
  var [enquiryDates, setEnquiryDates] = useState({ start: "", end: "" });

  useEffect(function () {
    async function loadSettings() {
      try {
        var { getDoc, doc } = await import("firebase/firestore");
        var snap = await getDoc(doc(db, "settings", "global"));
        if (snap.exists()) setGlobalSettings(snap.data());
      } catch (e) { }
    }
    loadSettings();
  }, [lastUpdate]);

  useEffect(function () {
    var hnd = function () { setIsMobile(window.innerWidth < 768); };
    window.addEventListener("resize", hnd);
    return function () { window.removeEventListener("resize", hnd); };
  }, []);

  useEffect(function () {
    if (isDarkMode) {
      document.documentElement.setAttribute("data-theme", "dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
      localStorage.setItem("theme", "light");
    }
  }, [isDarkMode]);

  useEffect(() => {
    if (!authLoading) {
      if (currentUser) {
        setIsLoggedIn(true);
        setLoginUser(currentUser);
        // Map pending_vendor to vendor for UI so they can access tools while awaiting full admin approval
        const mappedRole = currentUser.role === "pending_vendor" ? "vendor" : currentUser.role;
        setRole(mappedRole);
        if (mappedRole === "vendor") setLeftTab("overview");
      } else {
        setIsLoggedIn(false);
        setLoginUser(null);
      }
    }
  }, [currentUser, authLoading]);

  useEffect(function () {
    var timer = setInterval(function () { setLastUpdate(Date.now()); }, 40000);
    return function () { clearInterval(timer); };
  }, []);

  // ── Data ──────────────────────────────────────────────────
  var [usersList, setUsersList] = useState([]);
  var [rawMarkers, setMarkers] = useState([]);
  var [rawPendingBoards, setPendingBoards] = useState([]);

  var activeVendorEmailsAndIds = useMemo(function () {
    var active = (usersList || []).filter(function (u) { return u.status !== "deleted"; });
    return {
      emails: active.map(function (t) { return t.email; }).filter(Boolean),
      ids: active.map(function (t) { return t.id; }).filter(Boolean)
    };
  }, [usersList]);

  var markers = useMemo(function () {
    return rawMarkers.filter(function (m) {
      if (m.vendorId && m.vendorId !== "admin" && m.vendorId !== "unknown" && m.vendorId !== "null") {
        return activeVendorEmailsAndIds.ids.includes(m.vendorId);
      }
      if (!m.vendorId && m.vendorEmail && m.vendorEmail !== "admin@minsl.com") {
        return activeVendorEmailsAndIds.emails.includes(m.vendorEmail);
      }
      return true;
    });
  }, [rawMarkers, activeVendorEmailsAndIds]);

  var pendingBoards = useMemo(function () {
    return rawPendingBoards.filter(function (b) {
      if (b.vendorId && b.vendorId !== "admin" && b.vendorId !== "unknown" && b.vendorId !== "null") {
        return activeVendorEmailsAndIds.ids.includes(b.vendorId);
      }
      if (!b.vendorId && b.vendorEmail && b.vendorEmail !== "admin@minsl.com") {
        return activeVendorEmailsAndIds.emails.includes(b.vendorEmail);
      }
      return true;
    });
  }, [rawPendingBoards, activeVendorEmailsAndIds]);

  var [bookings, setBookings] = useState([]);
  var [inquiries, setInquiries] = useState([]);
  var [dbLoading, setDbLoading] = useState(true);

  // ── Map state ─────────────────────────────────────────────
  var [flyTarget, setFlyTarget] = useState(null);
  var [flyZoom, setFlyZoom] = useState(13);
  var markerRefs = useRef({});
  var [liveTraffic, setLiveTraffic] = useState({});
  var [weather, setWeather] = useState(WEATHER_LIST[0]);

  // ── Selection & campaign ──────────────────────────────────
  var [selBoards, setSelBoards] = useState([]);
  var [compareBoards, setCompareBoards] = useState([]);
  var [showComparison, setShowComparison] = useState(false);
  var [showSimulator, setShowSimulator] = useState(false);
  var [showEnquiry, setShowEnquiry] = useState(false);
  var [enquiryBoard, setEnquiryBoard] = useState(null);
  var [bookSuccess, setBookSuccess] = useState(false);
  var [showBookModal, setShowBookModal] = useState(false);
  var [invoiceBooking, setInvoiceBooking] = useState(null);

  // ── Search ────────────────────────────────────────────────
  var [cityQuery, setCityQuery] = useState("");
  var [citySugg, setCitySugg] = useState([]);
  var [cityDrop, setCityDrop] = useState(false);
  var [selCity, setSelCity] = useState(null);
  var [cityBoards, setCityBoards] = useState(null);
  var [cityLoading, setCityLoading] = useState(false);
  var cityTimer = useRef(null);

  // ── Route ─────────────────────────────────────────────────
  var [routeMode, setRouteMode] = useState(false);
  var [fromPt, setFromPt] = useState(null);
  var [toPt, setToPt] = useState(null);
  var [routeCoords, setRouteCoords] = useState([]);
  var [routeInfo, setRouteInfo] = useState(null);
  var [routeBoards, setRouteBoards] = useState(null);
  var [routeLoading, setRouteLoading] = useState(false);
  var [routeRadius, setRouteRadius] = useState(0.4);
  var topSearchTimer = useRef(null);
  var [topQ, setTopQ] = useState("");
  var [topSugg, setTopSugg] = useState([]);
  var [listMaximized, setListMaximized] = useState(false);

  // ── UI panels ─────────────────────────────────────────────
  var [rightTab, setRightTab] = useState("inventory"); // admin: inventory|approvals|bookings|inquiries|reports|users|assign
  var [leftTab, setLeftTab] = useState("overview");    // vendor: overview|myboards|addboard
  var [mobileTab, setMobileTab] = useState("map");     // mobile only: map|boards|enquiries|menu
  var [filterTypes, setFilterTypes] = useState([]);
  var [filterAvail, setFilterAvail] = useState("all");

  // Temporary sync to fix historical missing bookings from inquiries
  useEffect(function () {
    if (role !== "admin" || !inquiries || !bookings) return;
    var paidInqs = inquiries.filter(function (i) { return i.status === "paid"; });
    paidInqs.forEach(function (inq) {
      if (!inq.email) return;
      var hasBooking = bookings.find(function (b) { return b.customerEmail === inq.email && (Math.abs(new Date(b.bookedAt).getTime() - new Date(inq.paidAt || Date.now()).getTime()) < 600000 || b.campaignName.includes(inq.company || "X")); });
      if (!hasBooking) {
        var bkId = "sync-" + inq._firestoreId;
        var cleanBoards = (inq.quotedBoards || inq.boards || []).map(function (b) {
          return { id: b.id || 0, label: b.label || "", type: b.type || "billboard", city: b.city || "", price: b.quotedPrice || b.price || 0, reach: b.reach || 0, lat: b.lat || 0, lng: b.lng || 0, subtype: b.subtype || "", availability: "booked" };
        });
        var bk = {
          id: Date.now() + Math.random(),
          customerName: inq.name || "Customer",
          customerEmail: inq.email || "",
          campaignName: inq.company ? (inq.company + " Campaign") : "Campaign " + String(bkId).slice(-4),
          boards: cleanBoards,
          totalCost: inq.quotedPrice || cleanBoards.reduce(function (s, b) { return s + (b.price || 0); }, 0),
          days: inq.duration || 30,
          status: "paid",
          bookedAt: inq.paidAt || new Date().toISOString()
        };
        // Insert asynchronously
        setDoc(doc(db, "bookings", String(bk.id)), bk).catch(function () { });
      }
    });
  }, [inquiries, bookings, role]);
  var [filterMinP, setFilterMinP] = useState("");
  var [toast, setToast] = useState(null);
  function showToast(msg, type = "info") {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }

  var [filterMaxP, setFilterMaxP] = useState("");
  var [filterTraffic, setFilterTraffic] = useState([]);
  var [sortBy, setSortBy] = useState("none");
  var [exType, setExType] = useState(null);
  var [deleteConfirmId, setDeleteConfirmId] = useState(null);
  var [quotingId, setQuotingId] = useState(null);     // firestoreId of inquiry being quoted
  var [quotePrice, setQuotePrice] = useState("");     // legacy single price
  var [boardPrices, setBoardPrices] = useState({});   // per-board prices: {boardId: "price"}
  var [quoteNote, setQuoteNote] = useState("");
  var [activeInquiry, setActiveInquiry] = useState(null); // inquiry whose boards are highlighted on map
  var [leadsTab, setLeadsTab] = useState("active"); // "active", "booked", "trash"
  var [activePendingBoard, setActivePendingBoard] = useState(null); // pending board shown on map
  var [vendorEditBoard, setVendorEditBoard] = useState(null);
  var [vendorDraftCoords, setVendorDraftCoords] = useState(null);
  var [showVendorForm, setShowVendorForm] = useState(false);
  var [pendingPin, setPendingPin] = useState(null); // {lat,lng} waiting for confirmation

  // ── Notifications ─────────────────────────────────────────
  var [notifications, setNotifications] = useState([]);

  useEffect(function () {
    if (loginUser && loginUser.email) {
      var unsub = onSnapshot(collection(db, "notifications"), function (snap) {
        var myNotifs = snap.docs
          .map(function (d) { return Object.assign({}, d.data(), { id: d.id }); })
          .filter(function (n) { return n.email === loginUser.email; })
          .sort(function (a, b) { return a.at - b.at; });
        setNotifications(myNotifs);
      });
      return function () { unsub(); };
    } else {
      setNotifications([]);
    }
  }, [loginUser]);

  async function pushNotif(title, body, targetEmail) {
    try {
      await addDoc(collection(db, "notifications"), {
        email: targetEmail || (loginUser ? loginUser.email : "guest"),
        title: title,
        body: body,
        at: Date.now(),
        read: false
      });
    } catch (e) { console.error(e); }
  }

  async function markRead() {
    try {
      notifications.forEach(function (n) {
        if (!n.read && n.id) {
          updateDoc(doc(db, "notifications", String(n.id)), { read: true });
        }
      });
    } catch (e) { }
  }

  async function clearNotifications() {
    try {
      notifications.forEach(function (n) {
        if (n.id) deleteDoc(doc(db, "notifications", String(n.id)));
      });
    } catch (e) { }
  }

  // ── Image lightbox ────────────────────────────────────────
  var [lightbox, setLightbox] = useState(null);

  // ── Invalid Board Management removed ──────────────────────

  // ── CSS ───────────────────────────────────────────────────
  useEffect(function () {
    var s = document.createElement("style");
    s.textContent = "@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');" +
      "::-webkit-scrollbar{width:3px}::-webkit-scrollbar-thumb{background:#cbd5e1;border-radius:99px}" +
      ".leaflet-popup-content-wrapper{background:#fff!important;border:none!important;border-radius:18px!important;box-shadow:0 16px 48px rgba(0,0,0,0.15)!important;padding:0!important;overflow:visible!important;min-width:260px!important}" +
      ".leaflet-popup-content{margin:0!important;width:auto!important}.leaflet-popup-tip-container{display:none!important}" +
      ".leaflet-popup-close-button{top:10px!important;right:10px!important;color:#94a3b8!important;font-size:16px!important;z-index:10;background:rgba(0,0,0,0.06)!important;border-radius:50%!important;width:22px!important;height:22px!important;display:flex!important;align-items:center!important;justify-content:center!important}" +
      "input[type=number]::-webkit-inner-spin-button{-webkit-appearance:none}input[type=number]{-moz-appearance:textfield}" +
      "@keyframes spin{to{transform:rotate(360deg)}}@keyframes pulse{0%,100%{opacity:0.6;transform:rotate(-45deg) scale(1)}50%{opacity:1;transform:rotate(-45deg) scale(1.15)}}" +
      "@keyframes dashMove{to{stroke-dashoffset:-24}}" +
      ".leaflet-interactive.route-line{animation:dashMove 0.8s linear infinite}" +
      "@keyframes fadeIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}.anim{animation:fadeIn 0.2s ease}";
    document.head.appendChild(s);
  }, []);

  // ── Firebase ──────────────────────────────────────────────
  useEffect(function () {
    var unsubs = [];
    async function init() {
      try {
        var snap = await getDocs(collection(db, "markers"));
        if (snap.empty) {
          var batch = writeBatch(db);
          SEEDS.forEach(function (seed) { batch.set(doc(db, "markers", String(seed.id)), seed); });
          await batch.commit();
        }
      } catch (e) { console.error("Seed error:", e); }
      unsubs.push(onSnapshot(collection(db, "markers"), function (snap) { setMarkers(snap.docs.map(function (d) { return Object.assign({}, d.data(), { _firestoreId: d.id }); }).filter(function (b) { return b.lat && b.lng && !Number.isNaN(Number(b.lat)) && b.lat !== 0; })); setDbLoading(false); }));
      unsubs.push(onSnapshot(collection(db, "pending"), function (snap) {
        var next = snap.docs.map(function (d) { return Object.assign({}, d.data(), { _firestoreId: d.id }); });
        setPendingBoards(next);
      }));
      unsubs.push(onSnapshot(collection(db, "bookings"), function (snap) {
        var next = snap.docs.map(function (d) { return Object.assign({}, d.data(), { _firestoreId: d.id }); });
        setBookings(next);
      }));
      unsubs.push(onSnapshot(collection(db, "inquiries"), function (snap) {
        var next = snap.docs.map(function (d) { return Object.assign({}, d.data(), { _firestoreId: d.id }); });
        setInquiries(next);
      }));
      unsubs.push(onSnapshot(collection(db, "users"), function (snap) {
        var next = snap.docs.map(function (d) { return Object.assign({}, d.data(), { _firestoreId: d.id, id: d.id }); });
        if (next.length > 0) setUsersList(next);
      }));
    }
    init();
    return function () { unsubs.forEach(function (u) { u(); }); };
  }, []);

  // ── Traffic simulation ────────────────────────────────────
  useEffect(function () {
    if (!markers.length) return;
    var init = {}; markers.forEach(function (m) { init[m.id] = TRAFFIC_LEVELS[Math.floor(Math.random() * 2)]; }); setLiveTraffic(init);
    var t = setInterval(function () {
      if (Math.random() > 0.75) setWeather(WEATHER_LIST[Math.floor(Math.random() * WEATHER_LIST.length)]);
      setLiveTraffic(function (prev) { var next = Object.assign({}, prev); var m2 = markers[Math.floor(Math.random() * markers.length)]; if (m2) next[m2.id] = TRAFFIC_LEVELS[Math.floor(Math.random() * TRAFFIC_LEVELS.length)]; return next; });
    }, 4000);
    return function () { clearInterval(t); };
  }, [markers.length]);

  // ── Route fresh ───────────────────────────────────────────
  var [discoveryFilter, setDiscoveryFilter] = useState(null);

  function locateUser() {
    // IMMEDIATE FEEDBACK
    setMobileTab("map");
    setCityQuery("");
    showToast("Finding your position...", "info");

    if (!navigator.geolocation) {
      showToast("Browser Error: GPS not supported", "error");
      pushNotif("Browser Error", "Geolocation is not supported by your browser.", "error");
      return;
    }

    // Check for Secure Context (HTTPS) - Warning only for local testing
    if (!window.isSecureContext && window.location.hostname !== "localhost") {
      showToast("Notice: Location limited on HTTP", "info");
      pushNotif("Notice", "GPS may be blocked by browser on HTTP. Try using HTTPS for best results.");
    }

    navigator.geolocation.getCurrentPosition(
      function(pos) {
        var lat = pos.coords.latitude;
        var lng = pos.coords.longitude;
        var acc = Math.round(pos.coords.accuracy);
        var ll = { lat: lat, lng: lng };
        
        // High accuracy (street level) if under 100m
        var zoom = acc < 100 ? 17 : 15;
        setFlyZoom(zoom);
        setFlyTarget(Object.assign({}, ll, { _ts: Date.now() }));
        
        var msg = "Location found (±" + acc + "m)";
        showToast(msg, acc < 50 ? "success" : "info");
        pushNotif("GPS Sync", "Lat: " + lat.toFixed(5) + ", Lng: " + lng.toFixed(5) + " (±" + acc + "m)");
        
        if (acc > 500) {
          setTimeout(() => showToast("Coarse location. Try standing near a window.", "info"), 2000);
        }
      },
      function(err) {
        var msg = "Could not access location.";
        if (err.code === 1) msg = "Permission Denied. Please enable GPS in settings.";
        else if (err.code === 2) msg = "Position Unavailable. Check your signal.";
        else if (err.code === 3) msg = "Request Timed Out. Please try again.";
        
        showToast(msg, "error");
        pushNotif("Location Error", msg, "error");
        console.error("Geolocation error:", err);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }

  useEffect(function () { if (discoveryFilter) { setMobileTab("boards"); } }, [discoveryFilter]);

  useEffect(function () { if (routeCoords.length > 0) setRouteBoards(boardsAlongRoute(routeCoords, markers, routeRadius)); }, [markers, routeCoords, routeRadius]);

  // ── Selection cleanup ─────────────────────────────────────
  useEffect(function () {
    setSelBoards(function (prev) { return prev.filter(function (b) { var live = markers.find(function (m) { return m.id === b.id; }); return live && (live.availability || "available") === "available"; }); });
  }, [markers]);

  // ─── CRUD ─────────────────────────────────────────────────
  async function addPin(ll) {
    if (role !== "admin") return;
    var id = Date.now();
    var nm = { id: id, lat: ll.lat, lng: ll.lng, ad: null, type: "billboard", subtype: "", label: "", city: "", width: "", height: "", score: 0, price: 0, reach: 0, availability: "available", status: "approved", vendorId: null, boardNo: "MDR" + String(id).slice(-4) };
    await setDoc(doc(db, "markers", String(id)), nm);
    fetchRoadReach(ll.lat, ll.lng).then(async function (res) {
      try { if (res) await updateDoc(doc(db, "markers", String(id)), { reach: res.reach }); } catch (e) { }
    });
    revGeocode(ll.lat, ll.lng).then(async function (loc) {
      try { if (loc.street || loc.city) await updateDoc(doc(db, "markers", String(id)), { label: loc.street || "", city: loc.city || "", boardNo: "MDR" + String(id).slice(-4) }); } catch (e) { }
    });
    return id;
  }

  async function handleGeoUpload(e) {
    var file = e.target.files[0];
    if (!file) return;
    setIsProcessingGeo(true);
    try {
      var gps = await exifr.gps(file);
      var base64 = await compressImage(file, 800, 600, 0.7);
      var ll = null;
      if (gps && gps.latitude && gps.longitude) {
        ll = { lat: gps.latitude, lng: gps.longitude };
      } else {
        pushNotif("Scanning Image", "Hidden GPS missing. Running AI text scan...");
        var result = await Tesseract.recognize(file, 'eng');
        var textMatch = result.data.text.match(/Lat.*?(-?\d+\.\d+).*?Long.*?(-?\d+\.\d+)/is);
        if (textMatch && textMatch.length >= 3) {
          ll = { lat: parseFloat(textMatch[1]), lng: parseFloat(textMatch[2]) };
          pushNotif("Scan Successful", "Extracted coordinates from image text!");
        }
      }

      if (ll && ll.lat && ll.lng) {
        if (role === "admin") {
          var newId = await addPin(ll);
          if (newId) {
            await updateDoc(doc(db, "markers", String(newId)), { ad: base64 });
            setFlyZoom(16);
            setFlyTarget({ lat: ll.lat, lng: ll.lng, _ts: Date.now() });
            setTimeout(function() { if (markerRefs.current[newId]) markerRefs.current[newId].openPopup(); }, 1400);
          }
        } else if (role === "vendor") {
          setVendorDraftCoords({ lat: ll.lat, lng: ll.lng, ad: base64 });
          setLeftTab("addboard");
          setFlyZoom(16);
          setFlyTarget({ lat: ll.lat, lng: ll.lng, _ts: Date.now() });
        }
      } else {
        alert("No GPS data found in metadata, and no coordinate text could be read from the image. Please enter location manually.");
      }
    } catch (err) {
      console.error(err);
      alert("Could not process image GPS data. Error: " + err.message);
    } finally {
      setIsProcessingGeo(false);
    }
  }

  async function savePin(id, draft) {
    var data = { boardNo: draft.boardNo || ("MDR" + String(id).slice(-4)), price: Number(draft.price) || 0, score: Number(draft.score) || 0, reach: Number(draft.reach) || 0, type: draft.type || "billboard", subtype: draft.subtype || "", availability: draft.availability || "available", width: draft.width || "", height: draft.height || "", label: draft.label || "", city: draft.city || "" };
    Object.keys(data).forEach(function (k) { if (data[k] === undefined) data[k] = ""; });
    try { await updateDoc(doc(db, "markers", String(id)), data); }
    catch (e) {
      console.error("savePin error (marker may not exist):", e);
    }
  }

  async function delPin(id) { delete markerRefs.current[id]; await deleteDoc(doc(db, "markers", String(id))); setSelBoards(function (p) { return p.filter(function (b) { return b.id !== id; }); }); }

  async function vendorSubmitBoard(draft) {
    var id = Date.now();
    var nb = { id: id, lat: draft.lat || 0, lng: draft.lng || 0, type: draft.type || "billboard", subtype: draft.subtype || "", label: draft.label || "", city: draft.city || "", width: draft.width || "", height: draft.height || "", price: Number(draft.price) || 0, score: 0, reach: Number(draft.reach) || 0, availability: "available", ad: draft.ad || null, status: "pending", vendorId: (loginUser && loginUser.vendorId) || "unknown", vendorEmail: (loginUser && loginUser.email) || "", vendorName: (loginUser && loginUser.name) || "", submittedAt: new Date().toISOString(), boardNo: "MDR" + String(id).slice(-4) };
    await setDoc(doc(db, "pending", String(id)), nb);
  }

  async function vendorEditSave(id, draft) {
    try { await updateDoc(doc(db, "markers", String(id)), { type: draft.type || "billboard", subtype: draft.subtype || "", label: draft.label || "", city: draft.city || "", width: draft.width || "", height: draft.height || "", price: Number(draft.price) || 0, reach: Number(draft.reach) || 0, availability: draft.availability || "available", ad: draft.ad || null }); }
    catch (e) { console.error("vendorEditSave error:", e); }
    setVendorEditBoard(null); setShowVendorForm(false);
    pushNotif("Board Updated", draft.label + " has been updated.");
  }

  async function vendorDeleteBoard(id) {
    var board = markers.find(function (m) { return m.id === id; });
    if (!board) return;
    var nb = Object.assign({}, board, { pendingAction: "delete", submittedAt: new Date().toISOString() });
    delete nb._firestoreId;
    await setDoc(doc(db, "pending", String(id)), nb);
    pushNotif("Deletion Requested", "Request sent to admin for approval.");
  }

  async function approveBoard(id) {
    var board = pendingBoards.find(function (b) { return b.id === id; }); if (!board) return;
    if (board.pendingAction === "delete") {
      await deleteDoc(doc(db, "markers", String(id)));
      await deleteDoc(doc(db, "pending", String(id)));
      pushNotif("Board Deleted", "Deletion request approved.");
      return;
    }
    var approved = Object.assign({}, board, { status: "approved" }); delete approved._firestoreId; delete approved.pendingAction;
    await setDoc(doc(db, "markers", String(id)), approved);
    await deleteDoc(doc(db, "pending", String(id)));
    pushNotif("Board Approved", "Board '" + board.label + "' is now live.");
  }

  async function rejectBoard(id) { await deleteDoc(doc(db, "pending", String(id))); }

  async function addEnquiry(inq) {
    var clean = Object.assign({}, inq);
    if (clean.boards) clean.boards = clean.boards.map(function (b) { return { id: b.id || 0, label: b.label || "", type: b.type || "", city: b.city || "", price: b.price || 0, reach: b.reach || 0, lat: b.lat || 0, lng: b.lng || 0, subtype: b.subtype || "", size: b.size || "", availability: b.availability || "available" }; });
    // Sanitize all fields — Firestore rejects undefined
    Object.keys(clean).forEach(function (k) { if (clean[k] === undefined || clean[k] === null) clean[k] = ""; });
    // Ensure required fields exist
    clean.status = clean.status || "new";
    clean.submittedAt = clean.submittedAt || new Date().toISOString();
    clean.name = clean.name || "";
    clean.email = clean.email || "";
    clean.phone = clean.phone || "";
    var ref = await addDoc(collection(db, "inquiries"), clean);
    console.log("Enquiry saved:", ref.id);

    // Generate cross-role notification using Firebase
    pushNotif("New Enquiry Received", "New lead from " + (clean.name || "Customer"), "admin@minsl.com");
    if (clean.vendorEmail) {
      pushNotif("New Board Enquiry", "New lead on your board from " + (clean.name || "Customer"), clean.vendorEmail);
    }
    return ref;
  }

  async function updateInquiryStatus(fid, status, extra) {
    if (!fid) return;
    var upd = Object.assign({ status: status, reviewedAt: new Date().toISOString() }, extra || {});
    await updateDoc(doc(db, "inquiries", fid), upd);
  }
  async function sendQuote(fid, quotedPrice, quotedNote, boards, perBoardPrices) {
    if (!fid) return;
    // Build clean quoted boards array with per-board prices
    var quotedBoards = (boards || []).map(function (b) {
      var bp = Number(perBoardPrices && perBoardPrices[b.id]) || Number(b.price) || 0;
      return Object.assign({}, b, { quotedPrice: bp });
    });
    var total = quotedBoards.reduce(function (s, b) { return s + (b.quotedPrice || 0); }, 0);
    await updateDoc(doc(db, "inquiries", fid), {
      status: "quoted",
      quotedPrice: total,
      quotedBoards: quotedBoards,
      quotedNote: quotedNote || "",
      quotedAt: new Date().toISOString(),
      quotedBy: "Admin"
    });
    if (boards && boards.length) {
      for (var i = 0; i < boards.length; i++) {
        try { await updateDoc(doc(db, "markers", String(boards[i].id)), { availability: "maintenance" }); } catch (e) { }
      }
    }
    pushNotif("Quote Sent", "Price quote sent to customer. Boards are on hold.");
  }
  async function confirmInquiry(fid, boards) {
    if (!fid) return;
    await updateDoc(doc(db, "inquiries", fid), { status: "confirmed", confirmedAt: new Date().toISOString() });
    // Keep boards as "maintenance" (on hold) until payment received
    if (boards && boards.length) {
      for (var i = 0; i < boards.length; i++) {
        try { await updateDoc(doc(db, "markers", String(boards[i].id)), { availability: "maintenance" }); } catch (e) { }
      }
    }
    pushNotif("Booking Confirmed", "Boards are on hold. Mark payment received to fully book.");
  }
  async function releaseBoards(boards) {
    if (!boards || !boards.length) return;
    for (var i = 0; i < boards.length; i++) {
      try { await updateDoc(doc(db, "markers", String(boards[i].id)), { availability: "available" }); } catch (e) { }
    }
  }
  async function markPaymentReceived(fid, boards) {
    if (!fid) return;

    // Find the original inquiry to copy data over
    var inq = inquiries.find(function (i) { return i._firestoreId === fid; });
    var bkId = Date.now();
    var cleanBoards = (inq && inq.quotedBoards ? inq.quotedBoards : boards).map(function (b) {
      return {
        id: b.id || 0, label: b.label || "", type: b.type || "billboard",
        city: b.city || "", price: b.quotedPrice || b.price || 0, reach: b.reach || 0,
        lat: b.lat || 0, lng: b.lng || 0, subtype: b.subtype || "", availability: "booked"
      };
    });

    try {
      if (inq) {
        var booking = {
          id: bkId,
          customerName: inq.name || "Customer",
          customerEmail: inq.email || "",
          campaignName: inq.company ? (inq.company + " Campaign") : "Campaign " + String(bkId).slice(-4),
          boards: cleanBoards,
          totalCost: inq.quotedPrice || cleanBoards.reduce(function (s, b) { return s + (b.price || 0); }, 0),
          days: inq.duration || 30,
          status: "paid", // Instantly push as paid
          bookedAt: new Date().toISOString()
        };
        await setDoc(doc(db, "bookings", String(bkId)), booking);
      }

      await updateDoc(doc(db, "inquiries", fid), {
        status: "paid",
        paidAt: new Date().toISOString(),
        paidBy: "Admin"
      });

      // NOW mark boards as fully booked on the map
      if (boards && boards.length) {
        for (var i = 0; i < boards.length; i++) {
          try { await updateDoc(doc(db, "markers", String(boards[i].id)), { availability: "booked", availableAfter: (inq && inq.endDate) ? inq.endDate : "" }); } catch (e) { }
        }
      }
      pushNotif("Payment Received", "Booking created. Boards are marked as Booked.");
    } catch (e) {
      console.error(e);
      pushNotif("Error", "Failed to mark payment received.");
    }
  }
  async function deleteInquiry(fid) { if (!fid) return; await updateDoc(doc(db, "inquiries", fid), { status: "deleted" }); setDeleteConfirmId(null); }
  async function permanentlyDeleteInquiry(fid) { if (!fid) return; await deleteDoc(doc(db, "inquiries", fid)); setDeleteConfirmId(null); }
  async function restoreInquiry(fid) { if (!fid) return; await updateDoc(doc(db, "inquiries", fid), { status: "new" }); setDeleteConfirmId(null); }

  async function bookCampaign(name, days) {
    var id = Date.now();
    // Sanitize each board — Firestore rejects undefined values
    var cleanBoards = selBoards.map(function (b) {
      return {
        id: b.id || 0, label: b.label || "", type: b.type || "billboard",
        city: b.city || "", price: b.price || 0, reach: b.reach || 0,
        lat: b.lat || 0, lng: b.lng || 0,
        subtype: b.subtype || "", availability: b.availability || "available"
      };
    });
    var booking = {
      id: id,
      customerName: (loginUser && loginUser.name) || "Customer",
      customerEmail: (loginUser && loginUser.email) || "",
      campaignName: name || ("Campaign " + new Date().toLocaleDateString()),
      boards: cleanBoards,
      totalCost: cleanBoards.reduce(function (s, b) { return s + (b.price || 0); }, 0),
      totalReach: cleanBoards.reduce(function (s, b) { return s + (b.reach || 0); }, 0),
      days: days || 30,
      status: "pending",
      bookedAt: new Date().toISOString()
    };
    // Final safety pass — replace any remaining undefined with empty string
    Object.keys(booking).forEach(function (k) { if (booking[k] === undefined) booking[k] = ""; });
    try {
      await addDoc(collection(db, "bookings"), booking);
      setSelBoards([]); setBookSuccess(true);
      pushNotif("Campaign Submitted", "Your campaign has been submitted for approval.");
      setTimeout(function () { setBookSuccess(false); }, 2800);
    } catch (e) { console.error("Booking error:", e); alert("Booking failed: " + e.message); }
  }

  async function updateBookingStatus(fid, status, boards) {
    if (!fid) return;
    await updateDoc(doc(db, "bookings", fid), { status: status, reviewedAt: new Date().toISOString() });
    if (status === "confirmed" && boards && boards.length) { for (var i = 0; i < boards.length; i++) { try { await updateDoc(doc(db, "markers", String(boards[i].id)), { availability: "booked" }); } catch (e) { } } }
    if (status === "cancelled" && boards && boards.length) { for (var i = 0; i < boards.length; i++) { try { await updateDoc(doc(db, "markers", String(boards[i].id)), { availability: "available" }); } catch (e) { } } }
    pushNotif("Booking " + status, "Campaign has been " + status + ".");
  }

  // ─── Export ───────────────────────────────────────────────
  function doExportExcel() {
    function run() {
      var XLSX = window.XLSX; var wb = XLSX.utils.book_new();
      var bkRows = [["Campaign ID", "Customer", "Email", "Campaign", "Boards", "Cost", "Reach", "Days", "Status", "Date"]];
      bookings.forEach(function (bk) { bkRows.push(["BK" + bk.id, bk.customerName, bk.customerEmail || "", bk.campaignName || "", bk.boards.length, bk.totalCost, bk.totalReach, bk.days, bk.status || "pending", new Date(bk.bookedAt).toLocaleDateString("en-IN")]); });
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(bkRows), "Campaigns");
      var inqRows = [["ID", "Name", "Company", "Phone", "Email", "Budget", "Duration", "Board", "City", "Status", "Date"]];
      inquiries.forEach(function (inq) { inqRows.push(["INQ" + inq.id, inq.name, inq.company || "", inq.phone, inq.email, inq.budget || "", inq.duration, inq.boardLabel || "Multiple", inq.boardCity || "", inq.status || "new", new Date(inq.submittedAt).toLocaleDateString("en-IN")]); });
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(inqRows), "Enquiries");
      var invRows = [["Board ID", "Name", "City", "Type", "Subtype", "W", "H", "Price", "Reach", "Avail", "Vendor", "Lat", "Lng"]];
      markers.forEach(function (m) { invRows.push([m.boardNo || ("MDR" + String(m.id).slice(-4)), m.label || "", m.city || "", m.type || "", m.subtype || "", m.width || "", m.height || "", m.price || 0, m.reach || 0, m.availability || "available", m.vendorName || "", m.lat, m.lng]); });
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(invRows), "Inventory");
      XLSX.writeFile(wb, "MINSL_Report_" + new Date().toISOString().slice(0, 10) + ".xlsx");
    }
    if (window.XLSX) { run(); return; }
    var s = document.createElement("script"); s.src = "https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js"; s.onload = run; document.head.appendChild(s);
  }

  function doExportCSV() {
    var rows = [["ID", "Customer", "Email", "Campaign", "Boards", "Cost", "Days", "Status", "Date"]];
    bookings.forEach(function (bk) { rows.push(["BK" + bk.id, bk.customerName, bk.customerEmail || "", bk.campaignName || "", bk.boards.length, bk.totalCost, bk.days, bk.status || "pending", new Date(bk.bookedAt).toLocaleDateString()]); });
    inquiries.forEach(function (inq) { rows.push(["INQ" + inq.id, inq.name, inq.email, inq.phone, inq.company || "", inq.budget || "", inq.duration, (inq.boards ? inq.boards.length : 1), "", inq.status || "enquiry", new Date(inq.submittedAt).toLocaleDateString()]); });
    var csv = rows.map(function (r) { return r.map(function (v) { return '"' + (v + "").replace(/"/g, '""') + '"'; }).join(","); }).join("\n");
    var blob = new Blob([csv], { type: "text/csv" }); var url = URL.createObjectURL(blob); var a = document.createElement("a"); a.href = url; a.download = "MINSL_Campaigns.csv"; a.click(); URL.revokeObjectURL(url);
  }

  function doExportBoardsCSV() {
    var rows = [["ID", "Name", "City", "Type", "Subtype", "Width", "Height", "Price", "Reach", "Avail", "Vendor", "Lat", "Lng"]];
    markers.forEach(function (m) { rows.push([m.boardNo || ("MDR" + String(m.id).slice(-4)), m.label || "", m.city || "", m.type || "", m.subtype || "", m.width || "", m.height || "", m.price || 0, m.reach || 0, m.availability || "available", m.vendorName || "", m.lat, m.lng]); });
    var csv = rows.map(function (r) { return r.map(function (v) { return '"' + (v + "").replace(/"/g, '""') + '"'; }).join(","); }).join("\n");
    var blob = new Blob([csv], { type: "text/csv" }); var url = URL.createObjectURL(blob); var a = document.createElement("a"); a.href = url; a.download = "MINSL_Inventory.csv"; a.click(); URL.revokeObjectURL(url);
  }

  function doExportVendorAssets() {
    var myBoards = markers.filter(function (m) { return m.vendorId === loginUser.vendorId; });
    var rows = [["ID", "Name", "City", "Type", "W", "H", "Price", "Reach", "Avail", "Lat", "Lng"]];
    myBoards.forEach(function (m) { rows.push([m.boardNo || ("MDR" + String(m.id).slice(-4)), m.label || "", m.city || "", m.type || "", m.width || "", m.height || "", m.price || 0, m.reach || 0, m.availability || "available", m.lat, m.lng]); });
    var csv = rows.map(function (r) { return r.map(function (v) { return '"' + (v + "").replace(/"/g, '""') + '"'; }).join(","); }).join("\n");
    var blob = new Blob([csv], { type: "text/csv" }); var url = URL.createObjectURL(blob); var a = document.createElement("a"); a.href = url; a.download = "MyBoards_" + (loginUser ? loginUser.name : "") + ".csv"; a.click(); URL.revokeObjectURL(url);
  }

  function doExportVendorExcel() {
    function run() {
      var XLSX = window.XLSX; var wb = XLSX.utils.book_new();
      var myBoards = markers.filter(function (m) { return m.vendorId === loginUser.vendorId; });
      var invRows = [["Board ID", "Name", "City", "Type", "W", "H", "Price", "Reach", "Avail", "Lat", "Lng"]];
      myBoards.forEach(function (m) { invRows.push([m.boardNo || ("MDR" + String(m.id).slice(-4)), m.label || "", m.city || "", m.type || "", m.width || "", m.height || "", m.price || 0, m.reach || 0, m.availability || "available", m.lat, m.lng]); });
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(invRows), "My Boards");
      XLSX.writeFile(wb, "MyBoards_" + (loginUser ? loginUser.name : "") + "_" + new Date().toISOString().slice(0, 10) + ".xlsx");
    }
    if (window.XLSX) { run(); return; }
    var s = document.createElement("script"); s.src = "https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js"; s.onload = run; document.head.appendChild(s);
  }

  function doExportPDF(type) {
    async function run() {
      pushNotif("Exporting PDF", "Downloading images, please wait...");
      var doc = new window.jspdf.jsPDF();
      var bds = (type === "vendor") ? markers.filter(function (m) { return m.vendorId === loginUser.vendorId; }) : markers;

      // Pre-download images
      var imgs = await Promise.all(bds.map(async function (m) {
        if (!m.ad) return null;
        try {
          var r = await fetch(m.ad); var bl = await r.blob();
          return await new Promise(function (res) {
            var rd = new FileReader(); rd.onloadend = function () { res(rd.result); }; rd.readAsDataURL(bl);
          });
        } catch (e) { return null; }
      }));

      if (type === "vendor") {
        var rows = bds.map(function (m) { return ["", m.boardNo || ("MDR" + String(m.id).slice(-4)), m.label || "", m.city || "", m.price || 0, m.availability || "available"]; });
        doc.text("My Boards - " + (loginUser ? loginUser.name : ""), 14, 15);
        doc.autoTable({
          startY: 22, head: [["Image", "ID", "Name", "City", "Price Rs.", "Status"]], body: rows,
          bodyStyles: { minCellHeight: 28 },
          columnStyles: { 0: { cellWidth: 36 } },
          didDrawCell: function (data) {
            if (data.section === "body" && data.column.index === 0) {
              var img = imgs[data.row.index];
              if (img) doc.addImage(img, 'JPEG', data.cell.x + 2, data.cell.y + 2, 32, 24);
            }
          }
        });
        doc.save("MyBoards_" + (loginUser ? loginUser.name : "") + ".pdf");
      } else {
        var rows = bds.map(function (m) { return ["", m.boardNo || ("MDR" + String(m.id).slice(-4)), m.label || "", m.city || "", m.vendorName || "", m.price || 0]; });
        doc.text("MINSL Board Inventory", 14, 15);
        doc.autoTable({
          startY: 22, head: [["Image", "ID", "Name", "City", "Vendor", "Price Rs."]], body: rows,
          bodyStyles: { minCellHeight: 28 },
          columnStyles: { 0: { cellWidth: 36 } },
          didDrawCell: function (data) {
            if (data.section === "body" && data.column.index === 0) {
              var img = imgs[data.row.index];
              if (img) doc.addImage(img, 'JPEG', data.cell.x + 2, data.cell.y + 2, 32, 24);
            }
          }
        });
        doc.save("MINSL_Inventory.pdf");
      }
      pushNotif("PDF Exported", "Your PDF report is ready.");
    }
    if (window.jspdf && window.jspdf.jsPDF && window.jspdf.jsPDF.API.autoTable) { run(); return; }
    var s = document.createElement("script"); s.src = "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js";
    s.onload = function () {
      var s2 = document.createElement("script"); s2.src = "https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.5.25/jspdf.plugin.autotable.min.js";
      s2.onload = run; document.head.appendChild(s2);
    };
    document.head.appendChild(s);
  }

  // ─── Map actions ──────────────────────────────────────────
  function flyTo(m) { if (!m || m.lat === undefined || m.lng === undefined || isNaN(m.lat) || isNaN(m.lng)) return; setFlyZoom(15); setFlyTarget(Object.assign({}, m, { _ts: Date.now() })); setTimeout(function () { if (markerRefs.current && markerRefs.current[m.id]) markerRefs.current[m.id].openPopup(); }, 1400); }

  function toggleCompare(m) {
    setCompareBoards(function (p) {
      if (p.find(function (b) { return b.id === m.id; })) return p.filter(function (b) { return b.id !== m.id; });
      if (p.length >= 3) { alert("You can only compare up to 3 boards at a time."); return p; }
      return p.concat([m]);
    });
  }

  function toggleSelect(m) {
    var av = m.availability || "available"; if (av === "booked" || av === "maintenance") return;
    var ex = selBoards.find(function (b) { return b.id === m.id; });
    setSelBoards(ex ? selBoards.filter(function (b) { return b.id !== m.id; }) : selBoards.concat([m]));
  }

  function onRouteClick(ll) {
    if (!fromPt) { setFromPt({ lat: ll.lat, lng: ll.lng }); }
    else if (!toPt) { var tp = { lat: ll.lat, lng: ll.lng }; setToPt(tp); doRoute(fromPt, tp); }
  }

  async function doRoute(fp, tp) {
    setRouteLoading(true); setRouteCoords([]); setRouteBoards(null); setRouteInfo(null);
    var res = await fetchRoute(fp, tp);
    if (res) { setRouteCoords(res.coords); setRouteInfo({ dist: res.dist, dur: res.dur }); setRouteBoards(boardsAlongRoute(res.coords, markers, routeRadius)); var mid = res.coords[Math.floor(res.coords.length / 2)]; setFlyZoom(11); setFlyTarget({ lat: mid[0], lng: mid[1], _ts: Date.now() }); }
    setRouteLoading(false);
  }

  function clearRoute() { setFromPt(null); setToPt(null); setRouteCoords([]); setRouteBoards(null); setRouteInfo(null); }

  function selectCity(c) {
    setSelCity(c); setCityQuery(c.name); setCitySugg([]); setCityDrop(false);
    setCityBoards(markers.filter(function (m) { return dkm(c.lat, c.lng, m.lat, m.lng) <= 25; }));
    setFlyZoom(c.isCoord ? 18 : 11); setFlyTarget({ lat: c.lat, lng: c.lng, _ts: Date.now() });
  }

  // ─── Derived data ─────────────────────────────────────────
  var myVendorBoards = useMemo(function () {
    if (!loginUser || role !== "vendor") return [];
    return markers.filter(function (m) { return ((loginUser.vendorId && m.vendorId === loginUser.vendorId) || (loginUser.email && m.vendorEmail === loginUser.email)) && m.lat && m.lng && !isNaN(m.lat) && !isNaN(m.lng); });
  }, [markers, loginUser, role]);

  // activeBase is now always ALL markers, so filtering (types/prices) applies globally for the map.
  var activeBase = markers; 

  function boardPrice(m) { return Number(String(m.price || 0).replace(/[^0-9.]/g, "")) || 0; }

  var filteredForMap = useMemo(function () {
    var b = activeBase.filter(function (m) { return (m.status || "approved") === "approved" && m.lat && m.lng && !isNaN(m.lat) && !isNaN(m.lng); });
    if (role === "vendor") return b.filter(function (m) { return (loginUser.vendorId && m.vendorId === loginUser.vendorId) || (loginUser.email && m.vendorEmail === loginUser.email); });
    if (role === "customer") {
      if (filterTypes.length) b = b.filter(function (m) { return filterTypes.includes(m.type); });
      if (filterAvail === "available") b = b.filter(function (m) { return (m.availability || "available") === "available"; });
      if (filterAvail === "booked") b = b.filter(function (m) { return m.availability === "booked"; });
      if (filterAvail === "hold" || filterAvail === "maintenance") b = b.filter(function (m) { return m.availability === "maintenance"; });
      if (filterMinP !== "") b = b.filter(function (m) { var p = boardPrice(m); return p > 0 && p >= Number(filterMinP); });
      if (filterMaxP !== "") b = b.filter(function (m) { var p = boardPrice(m); return p > 0 && p <= Number(filterMaxP); });
      if (filterTraffic.length > 0) b = b.filter(function (m) { return filterTraffic.includes(liveTraffic[m.id] || "Medium"); });
      if (sortBy === "price_asc") b = b.slice().sort(function (a, x) { return boardPrice(a) - boardPrice(x); });
      if (sortBy === "price_desc") b = b.slice().sort(function (a, x) { return boardPrice(x) - boardPrice(a); });
      if (sortBy === "reach_desc") b = b.slice().sort(function (a, x) { return (x.reach || 0) - (a.reach || 0); });
    }
    return b;
  }, [activeBase, role, loginUser, filterTypes, filterAvail, filterMinP, filterMaxP, filterTraffic, liveTraffic, sortBy]);

  var filteredRouteBoards = useMemo(function () {
    if (!routeBoards) return null;
    var b = routeBoards;
    if (role === "customer") {
      if (filterTypes.length) b = b.filter(function (m) { return filterTypes.includes(m.type); });
      if (filterAvail === "available") b = b.filter(function (m) { return (m.availability || "available") === "available"; });
      if (filterAvail === "booked") b = b.filter(function (m) { return m.availability === "booked"; });
      if (filterAvail === "hold" || filterAvail === "maintenance") b = b.filter(function (m) { return m.availability === "maintenance"; });
      if (filterMinP !== "") b = b.filter(function (m) { var p = boardPrice(m); return p > 0 && p >= Number(filterMinP); });
      if (filterMaxP !== "") b = b.filter(function (m) { var p = boardPrice(m); return p > 0 && p <= Number(filterMaxP); });
      if (filterTraffic.length > 0) b = b.filter(function (m) { return filterTraffic.includes(liveTraffic[m.id] || "Medium"); });
      if (sortBy === "price_asc") b = b.slice().sort(function (a, x) { return boardPrice(a) - boardPrice(x); });
      if (sortBy === "price_desc") b = b.slice().sort(function (a, x) { return boardPrice(x) - boardPrice(a); });
      if (sortBy === "reach_desc") b = b.slice().sort(function (a, x) { return (x.reach || 0) - (a.reach || 0); });
    }
    return b;
  }, [routeBoards, role, filterTypes, filterAvail, filterMinP, filterMaxP, filterTraffic, liveTraffic, sortBy]);

  var totalCost = selBoards.reduce(function (s, b) { return s + boardPrice(b); }, 0);
  var totalReach = selBoards.reduce(function (s, b) { return s + (b.reach || 0); }, 0);
  var adjReach = Math.round(totalReach * (weather.impact || 1));

  // ─── INLINE POPUP CONTENT ─────────────────────────────────
  function makePopupContent(m) {
    var bt = BOARD_TYPES.find(function (x) { return x.type === m.type; }) || BOARD_TYPES[0];
    var av = AVAILABILITY[m.availability || "available"];
    var isSel = !!selBoards.find(function (b) { return b.id === m.id; });
    var isOwner = role === "admin" || (loginUser && m.vendorId && m.vendorId === loginUser.vendorId);
    var tc = liveTraffic[m.id] || "Medium";
    var shortId = m.boardNo || ("MDR" + String(m.id).slice(-4));

    // ── Shared header (all roles) ──
    var Header = h("div", { style: { fontFamily: "'Inter',system-ui,sans-serif" } },
      h("div", { style: { height: "4px", background: "linear-gradient(90deg," + bt.color + "," + bt.color + "66" } }),
      // Board image — clickable lightbox for ALL roles
      m.ad
        ? h("div", {
          style: { position: "relative", cursor: "zoom-in" },
          ref: function (el) { if (el) { L.DomEvent.on(el, "click", function (e) { L.DomEvent.stopPropagation(e); setLightbox(m); }); } },
        },
          h("img", { src: m.ad, style: { width: "100%", height: "150px", objectFit: "cover", display: "block", pointerEvents: "none" }, alt: "board" }),
          h("div", { style: { position: "absolute", bottom: 6, left: 8, background: "rgba(0,0,0,0.55)", borderRadius: "6px", padding: "3px 8px", fontSize: "10px", fontWeight: 700, color: "#fff", backdropFilter: "blur(2px)", pointerEvents: "none", display: "flex", alignItems: "center", gap: "4px" } }, h(PremiumIcon, { name: bt.svgName, size: 14 }), bt.label),
          h("div", { style: { position: "absolute", top: 8, right: 8, background: "rgba(0,0,0,0.5)", borderRadius: "6px", padding: "3px 8px", fontSize: "10px", fontWeight: 700, color: "#fff", display: "flex", alignItems: "center", gap: "4px", pointerEvents: "none" } }, h("div", { style: { display: "flex", alignItems: "center", gap: "6px" } }, h(PremiumIcon, { name: "search", size: 16 }), "View"))
        )
        : h("div", { style: { height: "70px", background: "linear-gradient(135deg," + bt.color + "22," + bt.color + "08)", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", borderBottom: "1px solid " + bt.color + "20" } },
          h("div", { style: { fontSize: "22px" } }, h(PremiumIcon, { name: bt.svgName || "mapPin", size: "1em" })),
          h("div", { style: { fontSize: "13px", fontWeight: 700, color: bt.color } }, bt.label)
        ),
      h("div", { style: { padding: "10px 13px 6px", display: "flex", gap: "8px", alignItems: "flex-start" } },
        h("div", { style: { flex: 1, minWidth: 0 } },
          h("div", { style: { display: "flex", alignItems: "center", gap: "6px", marginBottom: "2px" } },
            h("div", { style: { fontSize: "9px", fontWeight: 900, color: bt.color, background: bt.color + "15", border: "1.5px solid " + bt.color + "40", borderRadius: "5px", padding: "2px 7px", fontFamily: "monospace", letterSpacing: "1px" } }, shortId),
            h("div", { style: { display: "inline-flex", alignItems: "center", gap: "3px", padding: "2px 7px", borderRadius: "99px", background: av.bg, border: "1px solid " + av.border } },
              h("div", { style: { width: 5, height: 5, borderRadius: "50%", background: av.dot } }),
              h("span", { style: { fontSize: "9px", fontWeight: 700, color: av.color } }, av.label)
            )
          ),
          h("div", { style: { fontSize: "13px", fontWeight: 800, color: "#0f172a", lineHeight: 1.2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, m.label || bt.label),
          h("div", { style: { fontSize: "10px", color: "#64748b", marginTop: "2px" } }, [(m.city || ""), (m.width && m.height ? m.width + "×" + m.height + " ft" : "")].filter(Boolean).join(" · "))
        )
      ),
      h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "5px", margin: "0 13px 10px" } },
        [{ l: "Price", v: m.price > 0 ? "Rs." + m.price.toLocaleString() : "TBD", c: "#059669", bg: "#ecfdf5" },
        { l: "Reach/day", v: (m.reach || 0) >= 1000 ? Math.round((m.reach || 0) / 1000) + "K" : (m.reach || 0) || "--", c: "#2563eb", bg: "#eff6ff" },
        { l: "Traffic", v: tc, c: "#d97706", bg: "#fffbeb" }
        ].map(function (s) { return h("div", { key: s.l, style: { background: s.bg, borderRadius: "8px", padding: "7px 5px", textAlign: "center" } }, h("div", { style: { fontSize: "11px", fontWeight: 800, color: s.c } }, s.v), h("div", { style: { fontSize: "8px", color: s.c, opacity: 0.7, textTransform: "uppercase", marginTop: "2px" } }, s.l)); })
      )
    );

    // ── CUSTOMER popup ──
    if (role === "customer") {
      return h("div", { style: { fontFamily: "'Inter',system-ui,sans-serif", minWidth: "260px" } },
        Header,
        h("div", { style: { padding: "0 13px 12px", display: "flex", flexDirection: "column", gap: "6px" } },
          (m.availability || "available") === "available"
            ? h("button", { onClick: function () { toggleSelect(m); }, style: { width: "100%", padding: "10px", borderRadius: "9px", border: "none", background: isSel ? bt.color : "#0f172a", color: "#fff", fontFamily: "inherit", fontSize: "12px", fontWeight: 700, cursor: "pointer" } }, isSel ? "✓ In Campaign — Remove" : "+ Add to Campaign")
            : h("div", { style: { padding: "9px", borderRadius: "9px", textAlign: "center", fontSize: "11px", fontWeight: 700, color: av.color, background: av.bg, border: "1px solid " + av.border } }, av.label),
          h("button", { onClick: function () { setEnquiryBoard(m); setShowEnquiry(true); }, style: { width: "100%", padding: "9px", borderRadius: "9px", border: "1.5px solid #bfdbfe", background: "#eff6ff", color: "#2563eb", fontFamily: "inherit", fontSize: "12px", fontWeight: 700, cursor: "pointer" } }, "Send Enquiry"),
          h("button", { onClick: function () { window.open("https://www.google.com/maps?q=" + m.lat + "," + m.lng, "_blank"); }, style: { width: "100%", padding: "8px", borderRadius: "9px", border: "1px solid #e2e8f0", background: "#f8fafc", color: "#475569", fontFamily: "inherit", fontSize: "11px", fontWeight: 600, cursor: "pointer" } }, "Get Directions")
        )
      );
    }

    // ── VENDOR popup ──
    if (role === "vendor") {
      return h("div", { style: { fontFamily: "'Inter',system-ui,sans-serif", minWidth: "260px" } },
        Header,
        h("div", { style: { padding: "0 13px 12px", display: "flex", flexDirection: "column", gap: "6px" } },
          h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px" } },
            h("button", { onClick: function () { toggleSelect(m); }, style: { padding: "9px", borderRadius: "9px", border: "1.5px solid " + (isSel ? "#bfdbfe" : "#e2e8f0"), background: isSel ? "#eff6ff" : "#f8fafc", color: isSel ? "#2563eb" : "#475569", fontFamily: "inherit", fontSize: "11px", fontWeight: 700, cursor: "pointer" } }, isSel ? "Selected ✓" : "+ Select"),
            h("button", { onClick: function () { window.open("https://www.google.com/maps?q=" + m.lat + "," + m.lng, "_blank"); }, style: { padding: "9px", borderRadius: "9px", border: "1px solid #e2e8f0", background: "#f8fafc", color: "#475569", fontFamily: "inherit", fontSize: "11px", fontWeight: 600, cursor: "pointer" } }, "Maps")
          ),
          isOwner && h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px" } },
            h("button", { onClick: function () { setVendorEditBoard(m); setShowVendorForm(true); setLeftTab("addboard"); }, style: { padding: "9px", borderRadius: "9px", border: "1px solid #bfdbfe", background: "#eff6ff", color: "#2563eb", fontFamily: "inherit", fontSize: "11px", fontWeight: 700, cursor: "pointer" } }, "Edit Board"),
            (function () {
              var isDel = pendingBoards.some(function (pb) { return pb.id === m.id && pb.pendingAction === "delete"; });
              return h("button", { onClick: function () { if (!isDel) vendorDeleteBoard(m.id); }, style: { padding: "9px", borderRadius: "9px", border: "1px solid #fecdd3", background: "#fff1f2", color: "#dc2626", fontFamily: "inherit", fontSize: "11px", fontWeight: 700, cursor: isDel ? "not-allowed" : "pointer", opacity: isDel ? 0.5 : 1 } }, isDel ? "Del. Pending" : "Delete");
            })()
          )
        )
      );
    }

    // ── ADMIN popup — FULL EDIT FORM ──
    // Wrapper: scrollable container with close button
    return h("div", { style: { fontFamily: "'Inter',system-ui,sans-serif", width: "300px", maxHeight: "80vh", overflowY: "auto", overflowX: "hidden", borderRadius: "18px", display: "flex", flexDirection: "column" } },
      // Sticky header with close button
      h("div", { style: { position: "sticky", top: 0, zIndex: 20, flexShrink: 0 } },
        Header,
        h("button", {
          onClick: function () { if (markerRefs.current[m.id]) markerRefs.current[m.id].closePopup(); },
          style: { position: "absolute", top: 8, right: 8, width: 28, height: 28, borderRadius: "50%", background: "rgba(0,0,0,0.55)", border: "2px solid rgba(255,255,255,0.5)", color: "#fff", fontSize: "16px", fontWeight: 900, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 30, lineHeight: 1 }
        }, "×")
      ),
      // Form body — grows and scrolls
      h("div", { style: { flex: 1 } },
        h(StandaloneAdminPopupInner, { m: m, shortId: shortId, savePin: savePin, delPin: delPin, toggleSelect: toggleSelect, isSel: isSel })
      )
    );
  }

  // ─── EARLY RETURNS ────────────────────────────────────────
  // ── Reset all transient UI state on login/logout ─────────
  function resetUIState() {
    setSelBoards([]);
    setFromPt(null); setToPt(null); setRouteCoords([]); setRouteBoards(null); setRouteInfo(null); setRouteMode(false);
    setActiveInquiry(null); setActivePendingBoard(null); setLightbox(null);
    setShowEnquiry(false); setEnquiryBoard(null); setShowSimulator(false); setShowBookModal(false);
    setSelCity(null); setCityBoards(null); setCityQuery(""); setTopQ(""); setTopSugg([]);
    setFilterTypes([]); setFilterAvail("all"); setFilterMinP(""); setFilterMaxP(""); setFilterTraffic([]); setSortBy("none");
    setRightTab("inventory"); setLeftTab("overview"); setVendorDraftCoords(null); setShowVendorForm(false); setVendorEditBoard(null);
    setDeleteConfirmId(null); setPendingPin(null);
    setListMaximized(false);
    setFlyTarget(null);
    setNotifications([]);
  }

  if (authLoading) return h("div", { style: { height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg,#f0f4f8,#e8f4fd)", fontFamily: "'Inter',system-ui,sans-serif" } }, h("div", { style: { textAlign: "center" } }, h("div", { style: { width: 48, height: 48, border: "4px solid #e2e8f0", borderTop: "4px solid #4F46E5", borderRadius: "50%", margin: "0 auto 16px", animation: "spin 0.8s linear infinite" } }), h("div", { style: { fontSize: "14px", fontWeight: 600, color: "#64748b" } }, "Authenticating...")));

  if (!currentUser) {
    if (window.location.pathname !== "/") {
      window.location.replace("/");
    }
    return null;
  }

  if (dbLoading) return h("div", { style: { height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg,#f0f4f8,#e8f4fd)", fontFamily: "'Inter',system-ui,sans-serif" } }, h("div", { style: { textAlign: "center" } }, h("div", { style: { width: 48, height: 48, border: "4px solid #e2e8f0", borderTop: "4px solid #2563eb", borderRadius: "50%", margin: "0 auto 16px", animation: "spin 0.8s linear infinite" } }), h("div", { style: { fontSize: "14px", fontWeight: 600, color: "#64748b" } }, "Loading MINSL...")));

  // ─── LEFT SIDEBAR CONTENT ─────────────────────────────────
  var LeftContent = null;

  if (role === "admin") {
    LeftContent = h("div", { style: { display: "flex", flexDirection: "column", gap: "10px", padding: "12px 14px" }, className: "anim" },
      // Interactive Admin Stats Component
      h(AdminStatsView, {
        markers: markers,
        selBoards: selBoards,
        pendingBoards: pendingBoards,
        onFlyTo: function (board) {
          if (!board || board.lat === undefined || board.lng === undefined || Number.isNaN(Number(board.lat)) || Number.isNaN(Number(board.lng))) { alert("This board has invalid coordinates and cannot be shown on the map."); return; } setFlyTarget(null); // Force re-render
          setTimeout(function () {
            setFlyZoom(16);
            setFlyTarget({ lat: board.lat, lng: board.lng, _ts: Date.now() });
            setTimeout(function () { if (markerRefs.current[board.id]) markerRefs.current[board.id].openPopup(); }, 1000);
          }, 50);
        }
      }),

      // Campaign budget
      selBoards.length > 0 && h("div", { style: { background: "linear-gradient(135deg,#0f172a,#1e293b)", borderRadius: "14px", padding: "16px" } },
        h("div", { style: { fontSize: "10px", color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: "0.8px", marginBottom: "6px" } }, "Campaign Budget"),
        h("div", { style: { fontSize: "26px", fontWeight: 900, color: "#fff", letterSpacing: "-1px" } }, "Rs." + totalCost.toLocaleString()),
        h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginTop: "12px" } },
          h("div", null, h("div", { style: { fontSize: "9px", color: "rgba(255,255,255,0.4)" } }, "Adj. Reach"), h("div", { style: { fontSize: "15px", fontWeight: 800, color: "#60a5fa" } }, adjReach >= 1000 ? Math.round(adjReach / 1000) + "K" : (adjReach || "0") + "/day")),
          h("div", { style: { textAlign: "right" } }, h("div", { style: { fontSize: "9px", color: "rgba(255,255,255,0.4)" } }, "Boards"), h("div", { style: { fontSize: "15px", fontWeight: 800, color: "#34d399" } }, selBoards.length))
        ),
        h("div", { style: { display: "flex", flexDirection: "column", gap: "6px", marginTop: "10px" } },
          h("button", { onClick: function () { setShowSimulator(true); }, style: { width: "100%", padding: "8px", borderRadius: "9px", border: "1px solid rgba(255,255,255,0.2)", background: "rgba(255,255,255,0.1)", color: "#fff", fontFamily: "inherit", fontSize: "11px", fontWeight: 600, cursor: "pointer" } }, "Simulate"),
          h("button", { onClick: function () { setShowEnquiry(true); setEnquiryBoard(null); }, style: { width: "100%", padding: "9px", borderRadius: "9px", border: "none", background: "rgba(255,255,255,0.95)", color: "#2563eb", fontFamily: "inherit", fontSize: "12px", fontWeight: 700, cursor: "pointer" } }, h("div", { style: { display: "flex", alignItems: "center", gap: "6px" } }, h(PremiumIcon, { name: "mail", size: 18 }), "Send Enquiry (" + selBoards.length + " boards)"))
        )
      ),
      // Hint + Geo Upload
      h("div", { style: { background: "#f0f9ff", borderRadius: "10px", padding: "10px 12px", border: "1px solid #bae6fd", fontSize: "11px", color: "#0369a1", fontWeight: 500, display: "flex", flexDirection: "column", gap: "8px" } }, 
        "💡 Click on the map to drop a new pin. Click any pin to edit.",
        h("div", { style: { borderTop: "1px solid #bae6fd", paddingTop: "8px" } },
          h("input", { type: "file", id: "geoUploadAdmin", accept: "image/*", style: { display: "none" }, onChange: function(e) { handleGeoUpload(e); e.target.value = ""; } }),
          h("button", { onClick: function() { document.getElementById("geoUploadAdmin").click(); }, style: { width: "100%", padding: "8px 12px", borderRadius: "8px", background: "linear-gradient(135deg, #0284c7, #0ea5e9)", color: "#fff", border: "none", fontSize: "12px", fontWeight: 800, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", boxShadow: "0 2px 4px rgba(2,132,199,0.25)" } }, "📸 Upload Geo-Tagged Photo to Auto-Pin")
        )
      )
    );
  }

  if (role === "vendor") {
    LeftContent = h("div", { style: { display: "flex", flexDirection: "column" }, className: "anim" },
      h("div", { style: { display: "flex", background: "#f1f5f9", borderRadius: "10px", padding: "3px", margin: "10px 14px" } },
        [["overview", "Overview"], ["myboards", "My Boards"], ["addboard", "Add Board"]].map(function (v) {
          var active = leftTab === v[0];
          return h("button", { key: v[0], onClick: function () { setLeftTab(v[0]); if (v[0] === "addboard") { setVendorEditBoard(null); setShowVendorForm(false); } }, style: { flex: 1, padding: "7px 4px", borderRadius: "8px", border: "none", background: active ? "#fff" : "transparent", color: active ? "#0f172a" : "#94a3b8", fontFamily: "inherit", fontSize: "10px", fontWeight: active ? 700 : 500, cursor: "pointer", boxShadow: active ? "0 1px 3px rgba(0,0,0,0.08)" : "none" } }, v[1]);
        })
      ),
      leftTab === "overview" && h("div", { style: { padding: "0 14px 12px" }, className: "anim" },
        h(VendorStatsView, {
          myVendorBoards: myVendorBoards,
          pendingBoards: pendingBoards.filter(function (b) { return (loginUser.vendorId && b.vendorId === loginUser.vendorId) || (loginUser.email && b.vendorEmail === loginUser.email); }),
          onFlyTo: function (board) { if (!board || board.lat === undefined || board.lng === undefined || Number.isNaN(Number(board.lat)) || Number.isNaN(Number(board.lng))) { alert("This board has invalid coordinates and cannot be shown on the map."); return; } setFlyTarget(null); setTimeout(function () { setFlyZoom(16); setFlyTarget({ lat: board.lat, lng: board.lng, _ts: Date.now() }); setTimeout(function () { if (markerRefs.current[board.id]) markerRefs.current[board.id].openPopup(); }, 1000); }, 50); }
        }),
        h("div", { style: { background: "#f0f9ff", borderRadius: "10px", padding: "10px 12px", border: "1px solid #bae6fd", fontSize: "11px", color: "#0369a1", fontWeight: 500, display: "flex", flexDirection: "column", gap: "8px" } }, 
          "💡 Click on map to add a board. Only your boards are editable.",
          h("div", { style: { borderTop: "1px solid #bae6fd", paddingTop: "8px" } },
            h("input", { type: "file", id: "geoUploadVendor", accept: "image/*", style: { display: "none" }, onChange: function(e) { handleGeoUpload(e); e.target.value = ""; } }),
            h("button", { onClick: function() { document.getElementById("geoUploadVendor").click(); }, style: { width: "100%", padding: "8px 12px", borderRadius: "8px", background: "linear-gradient(135deg, #0284c7, #0ea5e9)", color: "#fff", border: "none", fontSize: "12px", fontWeight: 800, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", boxShadow: "0 2px 4px rgba(2,132,199,0.25)" } }, "📸 Upload Geo-Tagged Photo to Auto-Pin")
          )
        )
      ),
      leftTab === "myboards" && h(VendorBoardsPanel, { boards: myVendorBoards, pendingBoards: pendingBoards.filter(function (b) { return (loginUser.vendorId && b.vendorId === loginUser.vendorId) || (loginUser.email && b.vendorEmail === loginUser.email); }), onFly: flyTo, onEdit: function (b) { setVendorEditBoard(b); setShowVendorForm(true); setLeftTab("addboard"); }, onDelete: vendorDeleteBoard, onExport: doExportVendorAssets, onExportExcel: doExportVendorExcel, onExportPDF: function () { doExportPDF("vendor"); } }),
      leftTab === "addboard" && h("div", { style: { overflowY: "auto" }, className: "anim" },
        showVendorForm && vendorEditBoard
          ? h(VendorBoardForm, { board: vendorEditBoard, onSave: function (draft) { vendorEditSave(vendorEditBoard.id, draft); } })
          : vendorDraftCoords
            ? h(VendorBoardForm, { defaultLat: vendorDraftCoords.lat, defaultLng: vendorDraftCoords.lng, defaultAd: vendorDraftCoords.ad, onSave: async function (draft) { await vendorSubmitBoard(draft); setVendorDraftCoords(null); setLeftTab("overview"); pushNotif("Board Submitted", "Your board is pending admin approval."); } })
            : h("div", { style: { padding: "20px", textAlign: "center", color: "#94a3b8", fontSize: "12px" } }, "Click on the map to place your board pin, then fill in the details here.")
      )
    );
  }

  if (role === "customer") {
      var baseBoards = filteredForMap;
      if (selCity) {
          // If a city is active, show only that city's boards in the list view
          baseBoards = filteredForMap.filter(function(m) { 
              return m.city === selCity.name || dkm(selCity.lat, selCity.lng, m.lat, m.lng) <= 25; 
          });
      }
      
      // Apply discovery filters
      var boards = baseBoards;
      if (discoveryFilter === "Recommended") {
        boards = baseBoards.filter(function(b) { return (b.reach || 0) > 80000; }).slice(0, 10);
      } else if (discoveryFilter === "Super+") {
        boards = baseBoards.filter(function(b) { return (b.price || 0) > 50000; });
      } else if (discoveryFilter === "Saved") {
        boards = selBoards;
      } else if (discoveryFilter === "Past Ads") {
        boards = baseBoards.slice(0, 5).reverse(); // Dummy set for now
      }

      var FALLBACK_CITIES = {
        "delhi": { name: "Delhi", lat: 28.6139, lng: 77.2090 },
        "gurgaon": { name: "Gurgaon", lat: 28.4595, lng: 77.0266 },
        "mumbai": { name: "Mumbai", lat: 19.0760, lng: 72.8777 },
        "bangalore": { name: "Bangalore", lat: 12.9716, lng: 77.5946 },
        "hyderabad": { name: "Hyderabad", lat: 17.3850, lng: 78.4867 },
        "goa": { name: "Goa", lat: 15.2993, lng: 74.1240 }
      };

      var cityMap = {};
      baseBoards.forEach(function(b) {
        if (b.city) {
          var key = b.city.toLowerCase();
          if (!cityMap[key]) {
            cityMap[key] = { name: b.city, lat: b.lat, lng: b.lng };
          }
        }
      });
      
      var cities = Object.values(cityMap).slice(0, 8);
      if (cities.length === 0) {
        cities = Object.values(FALLBACK_CITIES).slice(0, 6);
      }

      LeftContent = h("div", { className: "mobile-discovery-feed anim" }, 
        h("div", { className: "discovery-search", onClick: function () { setLeftTab("search"); } },
          h(PremiumIcon, { name: "search", size: 18, color: "#64748b" }),
          h("span", null, "Search your preference")
        ),
        h("div", { className: "discovery-h-carousel", style: { marginBottom: "8px" } },
          h("div", { className: "discovery-city-item", onClick: function(e) { e.preventDefault(); e.stopPropagation(); setCityQuery(""); setDiscoveryFilter(null); locateUser(); } },
            h("div", { style: { width: "60px", height: "60px", borderRadius: "50%", background: "linear-gradient(135deg, #4338CA, #6366F1)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", boxShadow: "0 4px 10px rgba(0,0,0,0.1)", border: "2px solid #fff" } }, h(PremiumIcon, { name: "navigation", size: 24 })),
            h("span", { className: "discovery-city-name" }, "Nearby")
          ),
          cities.map(function(cityObj) {
            return h("div", { key: cityObj.name, className: "discovery-city-item", onClick: function() { selectCity(cityObj); setDiscoveryFilter(null); setMobileTab("map"); } },
              h("img", { src: "https://images.unsplash.com/photo-1596422846543-75c6fc197f07?w=100&q=80", className: "discovery-city-img" }),
              h("span", { className: "discovery-city-name" }, cityObj.name)
            );
          })
        ),
        h("div", { className: "discovery-section-title" }, "Quick picks for you"),
        h("div", { className: "discovery-h-carousel" },
          ["Recommended", "Past Ads", "Super+", "Saved"].map(function(pill) {
            var active = discoveryFilter === pill;
            return h("button", { 
              key: pill, 
              className: "discovery-pill " + (active ? "active" : ""), 
              onClick: function(e) { e.preventDefault(); setDiscoveryFilter(active ? null : pill); },
              style: active ? { background: "var(--brand-gradient)", color: "#fff", borderColor: "transparent" } : {}
            }, pill);
          })
        ),
        h("div", { className: "discovery-section-title" }, discoveryFilter ? discoveryFilter + " Results" : "Continue your search"),
        h("div", { className: "discovery-h-carousel" },
          cities.slice(0, 3).map(function(cityObj) {
            return h("button", { key: cityObj.name, className: "discovery-pill", onClick: function(e) { e.preventDefault(); selectCity(cityObj); setDiscoveryFilter(null); setMobileTab("map"); }, style: { color: "#475569", borderColor: "#cbd5e1" } }, cityObj.name);
          })
        ),
        h("div", { style: { marginTop: "24px", display: "flex", flexDirection: "column", gap: "16px", paddingBottom: "32px" } },
          boards.length === 0 ? h(MobileEmptyState, { title: "No boards found", message: "Try adjusting your filters or search query.", icon: "search" }) :
          boards.map(function(b) {
            return h("div", { key: b.id, className: "discovery-card", style: { flexShrink: 0 } },
              h("img", { src: b.ad || b.imageUrl || "https://images.unsplash.com/photo-1542204165-65bf26472b9b?w=800&q=80", className: "dc-image", style: { flexShrink: 0 } }),
              h("div", { className: "dc-content", style: { flexShrink: 0 } },
                h("div", { className: "dc-title" }, b.adName || b.label || "Premium Billboard " + (b.city || "")),
                h("div", { className: "dc-location" }, h(PremiumIcon, { name: "mapPin", size: 14 }), (b.city || "Unknown") + " • " + (b.locationStr || "Main Highway")),
                h("div", { className: "dc-price" }, "₹" + ((b.price || 44000).toLocaleString()) + " ", h("span", { className: "dc-price-span" }, "/month")),
                h("div", { className: "dc-meta" }, "Printing ₹3000 • Mounting ₹3000 • Includes GST"),
                h("div", { className: "dc-actions", style: { display: "flex", gap: "8px", marginTop: "12px" } },
                  h("button", { 
                    className: "dc-btn", 
                    style: { flex: 1, padding: "10px", height: "40px", background: "var(--brand-gradient)" }, 
                    onClick: function(ev) { ev.stopPropagation(); setEnquiryBoard(b); setShowEnquiry(true); } 
                  }, "Book Now"),
                  h("button", { 
                    className: "dc-btn-secondary", 
                    style: { flex: 1, padding: "10px", height: "40px", borderRadius: "12px", border: "1px solid #e2e8f0", background: "#f8fafc", color: "#475569", fontWeight: 700, fontSize: "12px", cursor: "pointer" }, 
                    onClick: function(ev) { ev.stopPropagation(); flyTo(b); setMobileTab("map"); } 
                  }, "View on Map")
                )
              )
            );
          })
        ),
        h("div", { style: { height: "120px", flexShrink: 0, width: "100%" } })
      );
    } else {
      LeftContent = h("div", { style: { display: "flex", flexDirection: "column", gap: "16px", padding: "20px" }, className: "anim" },
      // Stats
      h("div", { className: "bento-grid", style: { gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "16px" } },
        [{ l: "Available", v: filteredForMap.filter(function (b) { return (b.availability || "available") === "available"; }).length, c: "#10b981" },
         { l: "On Hold", v: filteredForMap.filter(function (b) { return b.availability === "hold" || b.availability === "maintenance"; }).length, c: "#f59e0b" },
         { l: "Booked", v: filteredForMap.filter(function (b) { return b.availability === "booked"; }).length, c: "#ef4444" }
        ].map(function (s) { 
          return h("div", { key: s.l, className: "bento-item bento-stat", style: { padding: "16px", borderRadius: "20px", border: "1px solid var(--glass-border)", gridColumn: s.l === "Booked" ? "span 2" : "auto" } }, 
            h("div", { className: "bento-label", style: { color: s.c, fontSize: "9px" } }, s.l), 
            h("div", { className: "bento-value", style: { fontSize: "28px" } }, s.v)
          ); 
        })
      ),

      // Filters
      h("div", { className: "bento-item glass-v3", style: { padding: "0", background: "rgba(255,255,255,0.03)", borderRadius: "24px", marginBottom: "16px" } },
        h("div", { className: "outfit", style: { padding: "16px 20px", borderBottom: "1px solid var(--border-thin)", fontSize: "15px", fontWeight: 800, color: "var(--text-primary)", display: "flex", alignItems: "center", gap: "10px" } }, "Refine Portfolio"),
        h("div", { style: { padding: "24px 20px", display: "flex", flexDirection: "column", gap: "20px" } },
          h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "10px" } },
            BOARD_TYPES.map(function (bt) { 
              var active = filterTypes.includes(bt.type); 
              return h("button", { key: bt.type, onClick: function () { setFilterTypes(function (p) { return active ? p.filter(function (t) { return t !== bt.type; }) : p.concat([bt.type]); }); }, style: { padding: "14px 4px", borderRadius: "16px", border: "1.5px solid " + (active ? "var(--brand-accent)" : "var(--border-thin)"), background: active ? "var(--brand-accent-glow)" : "transparent", color: active ? "var(--brand-accent)" : "var(--text-secondary)", transition: "0.2s", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" } }, 
                h("div", { style: { fontSize: "20px" } }, h(PremiumIcon, { name: bt.svgName || "mapPin", size: "1em", color: active ? "var(--brand-accent)" : "currentcolor" })), 
                h("span", { style: { fontSize: "10px", fontWeight: "800", letterSpacing: "0.02em" } }, bt.label.split(" ")[0])
              ); 
            })
          ),
          h("div", { style: { display: "flex", background: "var(--bg-muted)", borderRadius: "99px", padding: "6px", gap: "4px", border: "1px solid var(--border-thin)" } },
            [["all", "All"], ["available", "Live"], ["booked", "Booked"], ["hold", "Hold"]].map(function (v) { 
              var active = filterAvail === v[0]; 
              return h("button", { key: v[0], onClick: function () { setFilterAvail(v[0]); }, style: { flex: 1, padding: "10px 8px", borderRadius: "99px", border: "none", background: active ? "var(--bg-main)" : "transparent", color: active ? "var(--brand-accent)" : "var(--text-tertiary)", fontWeight: 800, fontSize: "11px", cursor: "pointer", boxShadow: active ? "var(--shadow-sm)" : "none", transition: "0.25s" } }, v[1]); 
            })
          ),
          h("div", { style: { display: "flex", gap: "12px", alignItems: "center" } },
            h("input", { type: "number", placeholder: "Min Price", className: "airbnb-input", style: { flex: 1, padding: "12px", fontSize: "13px" }, value: filterMinP, onChange: function (ev) { setFilterMinP(ev.target.value); } }),
            h("div", { style: { width: "8px", height: "1px", background: "var(--border-thin)" } }),
            h("input", { type: "number", placeholder: "Max Price", className: "airbnb-input", style: { flex: 1, padding: "12px", fontSize: "13px" }, value: filterMaxP, onChange: function (ev) { setFilterMaxP(ev.target.value); } })
          ),
          (filterTypes.length || filterAvail !== "all" || filterMinP || filterMaxP) && h("button", { onClick: function () { setFilterTypes([]); setFilterAvail("all"); setFilterMinP(""); setFilterMaxP(""); setFilterTraffic([]); setSortBy("none"); }, className: "airbnb-btn", style: { background: "rgba(239, 68, 68, 0.1)", color: "#EF4444", border: "1px solid rgba(239, 68, 68, 0.2)", height: "48px" } }, "Clear Nexus Filters")
        )
      ),
      // Best Value Recommendations
      (function () {
        var bestValueBoards = markers.filter(function (b) { return (b.availability || "available") === "available" && b.price > 0 && b.reach > 0 }).sort(function (a, b) { return (b.reach / b.price) - (a.reach / a.price) }).slice(0, 3);
        if (bestValueBoards.length === 0) return null;
        return h("div", { className: "airbnb-card", style: { padding: "16px", border: "1px solid var(--border-light)" } },
          h("div", { style: { fontSize: "12px", fontWeight: 800, color: "var(--text-primary)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "12px", display: "flex", alignItems: "center", gap: "6px" } }, "⭐ Best Value Boards"),
          bestValueBoards.map(function (b) {
            var ratio = Math.round((b.reach / b.price) * 100);
            return h("div", { key: b.id, style: { background: "var(--bg-main)", borderRadius: "var(--border-radius-xs)", padding: "10px 12px", marginBottom: "8px", display: "flex", alignItems: "center", gap: "12px", border: "1px solid var(--border-light)" } },
              h("div", { style: { flex: 1, minWidth: 0 } },
                h("div", { style: { fontSize: "13px", fontWeight: 800, color: "var(--text-primary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, b.label),
                h("div", { style: { fontSize: "10px", color: "var(--text-secondary)" } }, "Reach: " + b.reach + " / Rs." + b.price)
              ),
              h("div", { style: { display: "flex", flexDirection: "column", alignItems: "flex-end" } },
                h("div", { style: { fontSize: "10px", color: "var(--text-secondary)", fontWeight: 600 } }, "SCORE"),
                h("div", { style: { fontSize: "14px", fontWeight: 900, color: "var(--brand-color)" } }, ratio)
              ),
              h("button", { className: "airbnb-btn", onClick: function () { setFlyZoom(16); setFlyTarget({ lat: b.lat, lng: b.lng, _ts: Date.now() }); }, style: { padding: "6px 12px", fontSize: "11px", marginLeft: "4px" } }, "Map")
            )
          })
        );
      })(),
      // Board scroll list
      selBoards.length > 0 && h("div", null,
        h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" } },
          h("div", { style: { fontSize: "11px", fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px" } }, "Selected (" + selBoards.length + ")"),
          h("button", { onClick: function () { setSelBoards([]); }, style: { fontSize: "10px", color: "#dc2626", background: "#fff1f2", border: "1px solid #fecdd3", borderRadius: "99px", padding: "2px 8px", cursor: "pointer", fontFamily: "inherit", fontWeight: 700 } }, "Clear")
        ),
        selBoards.map(function (b) {
          var bt = BOARD_TYPES.find(function (x) { return x.type === b.type; }) || BOARD_TYPES[0];
          return h("div", { key: b.id, style: { display: "flex", alignItems: "center", background: "#fff", borderRadius: "10px", padding: "8px 10px", border: "1.5px solid " + bt.color + "30", gap: "8px", marginBottom: "5px" } },
            h("div", { style: { fontSize: "16px", flexShrink: 0 } }, h(PremiumIcon, { name: bt.svgName || "mapPin", size: "1em" })),
            h("div", { style: { flex: 1, minWidth: 0 } }, h("div", { style: { fontSize: "11px", fontWeight: 700, color: "#0f172a", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, b.label || bt.label), h("div", { style: { fontSize: "10px", color: "#94a3b8" } }, b.city || "")),
            b.price > 0 && h("span", { style: { fontSize: "11px", fontWeight: 800, color: "#059669" } }, "Rs." + b.price.toLocaleString()),
            h("button", { onClick: function () { setSelBoards(function (p) { return p.filter(function (x) { return x.id !== b.id; }); }); }, style: { width: 20, height: 20, borderRadius: "50%", border: "none", background: "#f1f5f9", color: "#94a3b8", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "11px", fontWeight: 800, flexShrink: 0 } }, "×")
          );
        })
      )
    );
    }

  // ─── RIGHT SIDEBAR ────────────────────────────────────────
  var newLeadsCountAdmin = inquiries.filter(function (i) { return i.status === 'new'; }).length;
  var adminRightTabs = [["inventory", "Boards"], ["approvals", "Approve" + (pendingBoards.length > 0 ? " (" + pendingBoards.length + ")" : "")], ["inquiries", "Leads" + (newLeadsCountAdmin > 0 ? " (" + newLeadsCountAdmin + ")" : "")], ["reports", "Reports"], ["users", "Users"], ["assign", "Assign"], ["payments", "Payments"]];

  var newLeadsCountVendor = loginUser ? inquiries.filter(function (i) { return i.status === 'new' && (i.vendorEmail === loginUser.email); }).length : 0;
  var vendorRightTabs = [["inventory", "Boards"], ["inquiries", "Leads" + (newLeadsCountVendor > 0 ? " (" + newLeadsCountVendor + ")" : "")], ["reports", "Reports"]];
  var customerRightTabs = [["inventory", "Browse"], ["route", "Route"], ["myenquiries", "My Enquiries"]];
  var rightTabs = role === "admin" ? adminRightTabs : role === "vendor" ? vendorRightTabs : customerRightTabs;

    var RightContent = h("div", { style: { display: "flex", flexDirection: "column", pointerEvents: (isMobile && rightTab === "inventory") ? "none" : "auto" }, className: "anim" },
      // Tab bar
      !(isMobile && mobileTab === "map") && h("div", { className: isMobile ? "mobile-pill-tabs" : "", style: isMobile ? { pointerEvents: "auto" } : { padding: "8px 10px", borderBottom: "1px solid #f1f5f9", background: "#fff", position: "sticky", top: 0, zIndex: 2 } },
        h("div", { style: isMobile ? { display: "flex", gap: "8px" } : { display: "flex", flexWrap: "wrap", gap: "3px" } },
          rightTabs.map(function (v) {
            var active = rightTab === v[0];
            return h("button", { 
              key: v[0], 
              onClick: function () { setRightTab(v[0]); }, 
              className: isMobile ? ("mobile-pill-tab " + (active ? "active" : "")) : "",
              style: isMobile ? {} : { padding: "5px 9px", borderRadius: "7px", border: "none", background: active ? "#0f172a" : "#f1f5f9", color: active ? "#fff" : "#94a3b8", fontFamily: "inherit", fontSize: "10px", fontWeight: active ? 700 : 500, cursor: "pointer" } 
            }, v[1]);
          })
        )
      ),

    // ── Boards inventory tab ──────────────────────────────
    rightTab === "inventory" && h("div", { style: { flex: 1, overflowY: "auto", padding: "10px 12px" } },
      // Vendor Board Types Summary
      role === "vendor" && h("div", { style: { marginBottom: "12px", padding: "10px 12px", background: "#fff", borderRadius: "12px", border: "1px solid #e2e8f0" } },
        h("div", { style: { fontSize: "11px", fontWeight: 800, color: "#0f172a", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.5px" } }, "My Board Types"),
        h("div", { style: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(70px, 1fr))", gap: "6px" } },
          (function () {
            var counts = {};
            // count boards that belong to this vendor by looking at filteredForMap
            filteredForMap.forEach(function (b) { counts[b.type] = (counts[b.type] || 0) + 1; });
            var typesPresent = Object.keys(counts);
            if (typesPresent.length === 0) {
              return h("div", { style: { fontSize: "10px", color: "#94a3b8" } }, "No boards");
            }
            return BOARD_TYPES.map(function (bt) {
              if (!counts[bt.type]) return null;
              return h("div", { key: bt.type, style: { background: bt.color + "10", border: "1px solid " + bt.color + "30", borderRadius: "8px", padding: "6px", textAlign: "center" } },
                h("div", { style: { fontSize: "16px", marginBottom: "2px" } }, h(PremiumIcon, { name: bt.svgName || "mapPin", size: "1em" })),
                h("div", { style: { fontSize: "9px", fontWeight: 700, color: bt.color, textTransform: "uppercase", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" } }, bt.label.split(" ")[0]),
                h("div", { style: { fontSize: "14px", fontWeight: 900, color: "#0f172a" } }, counts[bt.type])
              );
            });
          })()
        )
      ),
      // City search
      !isMobile && h("div", { style: { position: "relative", marginBottom: "10px" } },
        h("input", { style: { width: "100%", padding: "8px 12px 8px 30px", border: "1.5px solid #e2e8f0", borderRadius: "9px", fontFamily: "inherit", fontSize: "12px", color: "#0f172a", outline: "none", background: "#f8fafc" }, placeholder: "Search city, street...", value: cityQuery, onChange: function (ev) { setCityQuery(ev.target.value); if (!ev.target.value) { setSelCity(null); setCityBoards(null); setCitySugg([]); return; } clearTimeout(cityTimer.current); cityTimer.current = setTimeout(async function () { setCityLoading(true); var data = await geocodeSearch(ev.target.value); setCitySugg(data); setCityDrop(data.length > 0); setCityLoading(false); }, 400); }, onBlur: function () { setTimeout(function () { setCityDrop(false); }, 200); } }),
        h("div", { style: { position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", fontSize: "12px", color: "#94a3b8", pointerEvents: "none" } }, h(PremiumIcon, { name: "search", color: "#64748b" })),
        cityDrop && citySugg.length > 0 && h("div", { style: { position: "absolute", top: "calc(100% + 4px)", left: 0, right: 0, zIndex: 9999, background: "#fff", border: "1px solid #e2e8f0", borderRadius: "10px", boxShadow: "0 8px 20px rgba(0,0,0,0.1)", overflow: "hidden" } },
          citySugg.map(function (c) { return h("div", { key: c.id, style: { padding: "8px 12px", cursor: "pointer", fontSize: "12px", color: "#334155", borderBottom: "1px solid #f8fafc", fontWeight: 500 }, onMouseDown: function () { selectCity(c); setCityQuery(c.name); } }, "> " + c.name); })
        )
      ),
      !isMobile && selCity && h("div", { style: { background: "#eff6ff", borderRadius: "9px", padding: "8px 10px", marginBottom: "8px", border: "1px solid #bfdbfe", display: "flex", justifyContent: "space-between", alignItems: "center" } },
        h("div", { style: { fontSize: "12px", fontWeight: 700, color: "#1e40af" } }, selCity.name.split(",")[0]),
        h("button", { onClick: function () { setSelCity(null); setCityBoards(null); setCityQuery(""); }, style: { fontSize: "11px", color: "#64748b", background: "none", border: "none", cursor: "pointer" } }, "×")
      ),
      // Expand/Collapse toggle for Customer
      !isMobile && role === "customer" && h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" } },
        h("div", { style: { fontSize: "14px", fontWeight: 800, color: "#0f172a" } }, "Browse Results (" + filteredForMap.length + ")"),
        h("button", { onClick: function () { setListMaximized(!listMaximized); }, style: { padding: "6px 12px", borderRadius: "8px", border: "1px solid #e2e8f0", background: "#fff", color: "#475569", fontFamily: "inherit", fontSize: "11px", fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: "6px" } }, listMaximized ? "◨ Hide List Grid" : "◧ Expand List Grid")
      ),
      // Board cards — vendor sees only their boards
      filteredForMap.length === 0 ? h(MobileEmptyState, { 
        title: "No Boards Found", 
        message: "We couldn't find any boards matching your criteria. Try adjusting your filters or searching a different area.",
        icon: "search" 
      }) : h("div", { className: isMobile ? "mobile-board-carousel" : "", style: isMobile ? { pointerEvents: "auto" } : { display: "grid", gridTemplateColumns: listMaximized && rightTab === "inventory" ? "repeat(4, 1fr)" : "1fr", gap: "12px", paddingBottom: "100px" } },
        filteredForMap.map(function (b) {
          return h(BoardCard, { key: b.id, board: b, compact: listMaximized, selected: !!selBoards.find(function (s) { return s.id === b.id; }), isCompared: !!compareBoards.find(function (c) { return c.id === b.id; }), traffic: liveTraffic[b.id] || "Medium", onClick: function () { if (!listMaximized) flyTo(b); }, onSelect: role === "customer" ? toggleSelect : null, onCompare: role === "customer" ? toggleCompare : null, onEnquiry: function (bd) { setEnquiryBoard(bd); setShowEnquiry(true); }, onLightbox: function (bd) { setLightbox(bd); } });
        })

      )
    ),

    // ── Route tab (customer) ──────────────────────────────
    rightTab === "route" && h("div", { style: { flex: 1, overflowY: "auto", padding: "10px 12px" } },
      h("div", { style: { background: "#eff6ff", borderRadius: "12px", padding: "12px", border: "1px solid #bfdbfe", marginBottom: "10px" } },
        h("div", { style: { fontSize: "12px", fontWeight: 700, color: "#1e40af", marginBottom: "8px" } }, "Route-Based Discovery"),
        h("div", { style: { fontSize: "11px", color: "#2563eb", marginBottom: "8px" } }, "Tap A then B on the map to discover boards along the route."),
        h("div", { style: { display: "flex", gap: "6px", marginBottom: "8px" } },
          h("div", { style: { flex: 1, padding: "8px", borderRadius: "8px", border: "1.5px solid " + (fromPt ? "#a7f3d0" : "#e2e8f0"), background: fromPt ? "#ecfdf5" : "#f8fafc", fontSize: "11px", fontWeight: 600, color: fromPt ? "#059669" : "#94a3b8" } }, fromPt ? "A: " + fromPt.lat.toFixed(3) + "," + fromPt.lng.toFixed(3) : "A: Tap map"),
          h("div", { style: { flex: 1, padding: "8px", borderRadius: "8px", border: "1.5px solid " + (toPt ? "#fecdd3" : "#e2e8f0"), background: toPt ? "#fff1f2" : "#f8fafc", fontSize: "11px", fontWeight: 600, color: toPt ? "#dc2626" : "#94a3b8" } }, toPt ? "B: " + toPt.lat.toFixed(3) + "," + toPt.lng.toFixed(3) : "B: Tap map")
        ),
        h("div", { style: { display: "flex", gap: "6px" } },
          h("button", { onClick: function () { setRouteMode(function (x) { return !x; }); if (routeMode) { clearRoute(); } }, style: { flex: 1, padding: "8px", borderRadius: "8px", border: "none", background: routeMode ? "#0f172a" : "#2563eb", color: "#fff", fontFamily: "inherit", fontSize: "12px", fontWeight: 700, cursor: "pointer" } }, routeMode ? "Stop Route Mode" : "Start Route Mode"),
          (fromPt || toPt) && h("button", { onClick: clearRoute, style: { padding: "8px 12px", borderRadius: "8px", border: "1px solid #e2e8f0", background: "#f8fafc", color: "#64748b", fontFamily: "inherit", fontSize: "11px", fontWeight: 600, cursor: "pointer" } }, "Clear")
        ),
        routeLoading && h("div", { style: { marginTop: "8px", fontSize: "11px", color: "#2563eb", fontWeight: 600 } }, "Finding route…"),
        routeInfo && h("div", { style: { marginTop: "8px", fontSize: "11px", color: "#059669", fontWeight: 600 } }, routeInfo.dist + " km | " + routeInfo.dur + " min drive | " + (filteredRouteBoards ? filteredRouteBoards.length : 0) + " boards")
      ),
      routeMode && (!filteredRouteBoards || filteredRouteBoards.length === 0) && !routeLoading && h(MobileEmptyState, {
        title: "No Boards on Route",
        message: "No advertising assets were found within 400m of this specific route. Try a different path.",
        icon: "route"
      }),
      filteredRouteBoards && filteredRouteBoards.length > 0 && h("div", null,
        h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" } },
          h("div", { style: { fontSize: "11px", fontWeight: 700, color: "#64748b", textTransform: "uppercase" } }, "Boards Along Route (" + filteredRouteBoards.length + ")"),
          h("button", { onClick: function () { setListMaximized(!listMaximized); }, style: { padding: "6px 12px", borderRadius: "8px", border: "1px solid #e2e8f0", background: "#fff", color: "#475569", fontFamily: "inherit", fontSize: "11px", fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: "6px" } }, listMaximized ? "◨ Hide List Grid" : "◧ Expand List Grid")
        ),
        h("div", { style: { display: "grid", gridTemplateColumns: listMaximized && rightTab === "route" ? "repeat(4, 1fr)" : "1fr", gap: "12px", paddingBottom: "100px" } },
          filteredRouteBoards.map(function (b) { return h(BoardCard, { key: b.id, board: b, compact: listMaximized, selected: !!selBoards.find(function (s) { return s.id === b.id; }), isCompared: !!compareBoards.find(function (c) { return c.id === b.id; }), traffic: liveTraffic[b.id] || "Medium", onClick: function () { if (!listMaximized) flyTo(b); }, onSelect: toggleSelect, onCompare: role === "customer" ? toggleCompare : null, onEnquiry: function (bd) { setEnquiryBoard(bd); setShowEnquiry(true); }, onLightbox: function (bd) { setLightbox(bd); } }); })
        )
      )
    ),

    // ── My Enquiries tab (customer) ──────────────────────
    rightTab === "myenquiries" && h("div", { style: { flex: 1, overflowY: "auto", padding: "10px 12px" } },
      (function () {
        var myEmail = (loginUser && loginUser.email) ? loginUser.email.toLowerCase().trim() : "";
        var myName = (loginUser && loginUser.name) ? loginUser.name.toLowerCase().trim() : "";
        var myInqs = inquiries.filter(function (i) {
          var sEmail = (i.submittedByEmail || "").toLowerCase().trim();
          var cEmail = (i.email || "").toLowerCase().trim();
          var sName = (i.submittedByName || "").toLowerCase().trim();
          var cName = (i.name || "").toLowerCase().trim();
          if (myEmail && (sEmail === myEmail || cEmail === myEmail)) return true;
          if (myName && (sName === myName || cName === myName)) return true;
          return false;
        });
        if (myInqs.length === 0) return h("div", { style: { textAlign: "center", padding: "40px 20px" } },
          h("div", { style: { fontSize: "36px", marginBottom: "12px" } }, h(PremiumIcon, { name: "clipboard" })),
          h("div", { style: { fontSize: "14px", fontWeight: 700, color: "#475569", marginBottom: "6px" } }, "No Enquiries Yet"),
          h("div", { style: { fontSize: "12px", color: "#94a3b8", marginBottom: "16px" } }, "Select boards on the map and click Send Enquiry."),
          h("div", { style: { fontSize: "11px", color: "#94a3b8", background: "#f8fafc", borderRadius: "8px", padding: "10px 12px", border: "1px solid #e2e8f0", textAlign: "left" } },
            h("div", { style: { fontWeight: 700, color: "#475569", marginBottom: "4px" } }, "💡 How to enquire:"),
            h("div", null, "1. Click any board pin on the map"),
            h("div", null, "2. Click 'Send Enquiry'"),
            h("div", null, "3. Or select multiple boards + 'Send Enquiry' at bottom")
          )
        );
        return h("div", null,
          h("div", { style: { background: "#f5f3ff", borderRadius: "10px", padding: "10px 12px", border: "1px solid #ddd6fe", marginBottom: "12px", fontSize: "11px", color: "#7c3aed", fontWeight: 500 } },
            h("div", { style: { display: "flex", alignItems: "center", gap: "4px" } }, h(PremiumIcon, { name: "mapPin", size: 16 }), "Click any enquiry below to highlight those boards on the map.")
          ),
          myInqs.slice().reverse().map(function (inq) {
            var inqBoards = inq.boards && inq.boards.length > 0 ? inq.boards : [];
            var isActive = activeInquiry && activeInquiry.id === inq.id;
            return h("div", { key: inq.id, style: { background: "#fff", borderRadius: "12px", border: "2px solid " + (isActive ? "#7c3aed" : "#e2e8f0"), marginBottom: "10px", overflow: "hidden", boxShadow: isActive ? "0 4px 16px rgba(124,58,237,0.2)" : "0 1px 4px rgba(0,0,0,0.05)", transition: "all 0.2s" } },
              // Header — click to show on map
              h("div", {
                style: { background: isActive ? "linear-gradient(135deg,#5b21b6,#7c3aed)" : "linear-gradient(135deg,#1e40af,#2563eb)", padding: "10px 12px", display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer" },
                onClick: function () {
                  if (isActive) { setActiveInquiry(null); return; }
                  setActiveInquiry(inq);
                  var validBoards = inqBoards.map(function (b) {
                    var lm = markers.find(function (m) { return m.id === b.id; });
                    return Object.assign({}, b, { lat: b.lat && b.lat !== 0 ? b.lat : (lm ? lm.lat : 0), lng: b.lng && b.lng !== 0 ? b.lng : (lm ? lm.lng : 0) });
                  }).filter(function (b) { return b.lat && b.lng; });
                  if (validBoards.length > 0) {
                    setFlyZoom(validBoards.length === 1 ? 15 : 9);
                    setFlyTarget({ lat: validBoards[0].lat, lng: validBoards[0].lng, _ts: Date.now() });
                  }
                }
              },
                h("div", null,
                  h("div", { style: { fontSize: "12px", fontWeight: 800, color: "#fff" } }, inq.campaignName || ("Enquiry " + new Date(inq.submittedAt).toLocaleDateString("en-IN"))),
                  h("div", { style: { fontSize: "10px", color: "rgba(255,255,255,0.65)", marginTop: "2px" } }, new Date(inq.submittedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }))
                ),
                h("div", { style: { display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "3px" } },
                  h("span", { style: { fontSize: "9px", fontWeight: 800, color: "#fff", background: inq.status === "responded" ? "rgba(16,185,129,0.5)" : "rgba(255,255,255,0.15)", padding: "2px 8px", borderRadius: "99px" } }, inq.status === "responded" ? "✓ Responded" : "Pending"),
                  inqBoards.length > 0 && h("span", { style: { fontSize: "9px", color: "rgba(255,255,255,0.7)" } }, (isActive ? "▲ Hide" : "▼ Show") + " " + inqBoards.length + " on map")
                )
              ),
              // Board list
              inqBoards.length > 0 && h("div", null,
                inqBoards.map(function (b, bi) {
                  var bt2 = BOARD_TYPES.find(function (t) { return t.type === b.type; }) || BOARD_TYPES[0];
                  var av2 = AVAILABILITY[b.availability || "available"];
                  return h("div", {
                    key: bi,
                    style: { display: "flex", gap: "9px", alignItems: "center", padding: "8px 12px", borderBottom: "1px solid #f8fafc", cursor: b.lat && b.lng ? "pointer" : "default", transition: "background 0.15s" },
                    onMouseEnter: function (e) { if (b.lat && b.lng) e.currentTarget.style.background = "#f5f3ff"; },
                    onMouseLeave: function (e) { e.currentTarget.style.background = "transparent"; },
                    onClick: function () { var lm = markers.find(function (m) { return m.id === b.id; }); var rlat = b.lat && b.lat !== 0 ? b.lat : (lm ? lm.lat : 0); var rlng = b.lng && b.lng !== 0 ? b.lng : (lm ? lm.lng : 0); if (rlat && rlng) { setFlyZoom(16); setFlyTarget({ lat: rlat, lng: rlng, _ts: Date.now() }); } }
                  },
                    h("div", { style: { width: 22, height: 22, borderRadius: "50%", background: "linear-gradient(135deg,#5b21b6,#7c3aed)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "10px", fontWeight: 900, color: "#fff", flexShrink: 0 } }, (bi + 1) + ""),
                    h("div", { style: { width: 26, height: 26, borderRadius: "7px", background: bt2.color + "18", border: "1px solid " + bt2.color + "30", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px", flexShrink: 0 } }, bt2.icon),
                    h("div", { style: { flex: 1, minWidth: 0 } },
                      h("div", { style: { fontSize: "11px", fontWeight: 700, color: "#0f172a", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, b.label || bt2.label),
                      h("div", { style: { fontSize: "10px", color: "#64748b" } }, b.city || "", b.size ? " · " + b.size : "")
                    ),
                    h("div", { style: { display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "2px", flexShrink: 0 } },
                      b.price > 0 && h("div", { style: { fontSize: "10px", fontWeight: 700, color: "#059669" } }, "Rs." + b.price.toLocaleString()),
                      h("div", { style: { display: "inline-flex", alignItems: "center", gap: "3px", padding: "1px 6px", borderRadius: "99px", background: av2.bg, border: "1px solid " + av2.border } },
                        h("div", { style: { width: 4, height: 4, borderRadius: "50%", background: av2.dot } }),
                        h("span", { style: { fontSize: "8px", fontWeight: 700, color: av2.color } }, av2.label)
                      ),
                      b.lat && b.lng && h("div", { style: { fontSize: "8px", color: "#7c3aed", fontWeight: 600 } }, "View →")
                    )
                  );
                })
              ),
              // Status + customer action
              h("div", { style: { borderTop: "1px solid #f1f5f9" } },
                // Status banner
                (function () {
                  var st = inq.status || "new";
                  if (st === "quoted") {
                    var qBoards = inq.quotedBoards && inq.quotedBoards.length > 0 ? inq.quotedBoards : inqBoards;
                    return h("div", { style: { background: "linear-gradient(135deg,#0369a1,#0284c7)", padding: "12px 14px", display: "flex", flexDirection: "column", gap: "10px" } },
                      // Header
                      h("div", { style: { display: "flex", gap: "8px", alignItems: "center" } },
                        h("div", { style: { fontSize: "22px" } }, "💰"),
                        h("div", null,
                          h("div", { style: { fontSize: "13px", fontWeight: 800, color: "#fff" } }, "Admin Sent You a Price Quote!"),
                          inq.quotedNote && h("div", { style: { fontSize: "11px", color: "rgba(255,255,255,0.75)", marginTop: "2px", fontStyle: "italic" } }, "📝 " + inq.quotedNote)
                        )
                      ),
                      // Per-board breakdown
                      h("div", { style: { background: "rgba(255,255,255,0.1)", borderRadius: "10px", padding: "10px", display: "flex", flexDirection: "column", gap: "6px" } },
                        h("div", { style: { fontSize: "9px", fontWeight: 800, color: "rgba(255,255,255,0.6)", textTransform: "uppercase", letterSpacing: "0.8px", marginBottom: "2px" } }, "Price Breakdown"),
                        qBoards.map(function (b, i) {
                          var bt3 = BOARD_TYPES.find(function (t) { return t.type === b.type; }) || BOARD_TYPES[0];
                          var bprice = b.quotedPrice || b.price || 0;
                          return h("div", { key: i, style: { display: "flex", alignItems: "center", gap: "8px" } },
                            h("div", { style: { width: 22, height: 22, borderRadius: "6px", background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "10px", fontWeight: 800, color: "#fff", flexShrink: 0 } }, bt3.icon),
                            h("div", { style: { flex: 1, fontSize: "11px", color: "rgba(255,255,255,0.85)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, b.label || bt3.label),
                            h("div", { style: { fontSize: "12px", fontWeight: 800, color: "#7dd3fc", flexShrink: 0 } }, bprice > 0 ? "Rs." + bprice.toLocaleString() : "TBD")
                          );
                        }),
                        h("div", { style: { height: "1px", background: "rgba(255,255,255,0.15)", margin: "2px 0" } }),
                        h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" } },
                          h("span", { style: { fontSize: "11px", fontWeight: 700, color: "rgba(255,255,255,0.7)" } }, "Total / month"),
                          h("span", { style: { fontSize: "17px", fontWeight: 900, color: "#fff" } }, "Rs." + (inq.quotedPrice || 0).toLocaleString())
                        )
                      ),
                      // Approval buttons
                      h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" } },
                        h("button", {
                          onClick: function () { updateInquiryStatus(inq._firestoreId, "approved"); pushNotif("Quote Approved", "You approved the price. Admin will confirm the booking."); },
                          style: { padding: "11px", borderRadius: "9px", border: "none", background: "#ecfdf5", color: "#065f46", fontFamily: "inherit", fontSize: "12px", fontWeight: 800, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px" }
                        },
                          h("div", { style: { display: "flex", alignItems: "center", gap: "6px" } }, h(PremiumIcon, { name: "check", size: 16 }), "Accept Quote")),
                        h("button", {
                          onClick: function () { updateInquiryStatus(inq._firestoreId, "rejected"); pushNotif("Quote Rejected", "You rejected the price quote."); },
                          style: { padding: "11px", borderRadius: "9px", border: "none", background: "#fff1f2", color: "#dc2626", fontFamily: "inherit", fontSize: "12px", fontWeight: 800, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px" }
                        },
                          "❌ Reject Quote")
                      )
                    );
                  }
                  if (st === "approved") {
                    return h("div", { style: { background: "#ecfdf5", padding: "10px 14px", display: "flex", gap: "8px", alignItems: "center", borderBottom: "1px solid #a7f3d0" } },
                      h("div", { style: { fontSize: "22px" } }, h(PremiumIcon, { name: "check" })),
                      h("div", null,
                        h("div", { style: { fontSize: "12px", fontWeight: 800, color: "#065f46" } }, "Quote Accepted — Rs." + (inq.quotedPrice || 0).toLocaleString() + "/mo"),
                        h("div", { style: { fontSize: "10px", color: "#059669", marginTop: "2px" } }, "Waiting for admin to confirm your booking…")
                      )
                    );
                  }
                  if (st === "confirmed") {
                    return h("div", { style: { background: "#fffbeb", padding: "11px 14px", display: "flex", flexDirection: "column", gap: "10px", borderBottom: "1px solid #fde68a" } },
                      h("div", { style: { display: "flex", gap: "8px", alignItems: "center" } },
                        h("div", { style: { fontSize: "22px" } }, "🔒"),
                        h("div", null,
                          h("div", { style: { fontSize: "12px", fontWeight: 800, color: "#92400e" } }, "Booking Confirmed — Payment Pending"),
                          h("div", { style: { fontSize: "10px", color: "#b45309", marginTop: "2px" } }, "Rs." + (inq.quotedPrice || 0).toLocaleString() + " due · Boards held for you.")
                        )
                      ),
                      h("button", { 
                        onClick: function() { setPayInq(inq); }, 
                        className: "airbnb-btn", 
                        style: { width: "100%", padding: "12px", borderRadius: "10px", fontSize: "13px", fontWeight: "800", background: "linear-gradient(135deg,var(--brand-color), #3b82f6)", boxShadow: "0 4px 12px rgba(37,99,235,0.3)" } 
                      }, "Pay Now")
                    );
                  }
                  if (st === "paid") {
                    return h("div", { style: { background: "linear-gradient(135deg,#059669,#10b981)", padding: "11px 14px", display: "flex", gap: "8px", alignItems: "center" } },
                      h("div", { style: { fontSize: "22px" } }, "🎉"),
                      h("div", null,
                        h("div", { style: { fontSize: "13px", fontWeight: 800, color: "#fff" } }, "Booking Complete — Payment Received!"),
                        h("div", { style: { fontSize: "10px", color: "rgba(255,255,255,0.8)", marginTop: "2px" } }, "Your boards are fully booked.")
                      )
                    );
                  }
                  if (st === "rejected") {
                    return h("div", { style: { background: "#fff1f2", padding: "10px 14px", display: "flex", gap: "8px", alignItems: "center", borderBottom: "1px solid #fecdd3" } },
                      h("div", { style: { fontSize: "18px" } }, "❌"),
                      h("div", null,
                        h("div", { style: { fontSize: "12px", fontWeight: 700, color: "#991b1b" } }, "Quote Rejected"),
                        h("div", { style: { fontSize: "10px", color: "#94a3b8" } }, "Admin may send a revised quote.")
                      )
                    );
                  }
                  // new / pending
                  return h("div", { style: { padding: "8px 12px", background: "#f8fafc", display: "flex", gap: "10px", alignItems: "center" } },
                    h("div", { style: { width: 8, height: 8, borderRadius: "50%", background: "#f59e0b", boxShadow: "0 0 6px #f59e0b", flexShrink: 0 } }),
                    h("div", { style: { fontSize: "11px", color: "#64748b", fontWeight: 500 } }, "Enquiry submitted — awaiting admin's price quote")
                  );
                })(),
                // Footer info
                h("div", { style: { padding: "7px 12px", background: "#f8fafc", display: "flex", gap: "10px", alignItems: "center" } },
                  inqBoards.length > 0 && h("span", { style: { fontSize: "10px", fontWeight: 700, color: "#0f172a" } }, inqBoards.length + " board" + (inqBoards.length > 1 ? "s" : "")),
                  h("span", { style: { fontSize: "10px", color: "#94a3b8", marginLeft: "auto" } }, (inq.startDate && inq.endDate) ? (new Date(inq.startDate).toLocaleDateString("en-IN") + " — " + new Date(inq.endDate).toLocaleDateString("en-IN")) : ("Duration: " + inq.duration + " days"))
                )
              )
            );
          })
        );
      })()
    ),

    // ── Approvals tab (admin) ─────────────────────────────
    rightTab === "approvals" && h("div", { style: { flex: 1, overflowY: "auto", padding: "10px 12px" } },
      pendingBoards.length === 0
        ? h("div", { style: { textAlign: "center", padding: "40px 20px" } }, h("div", { style: { fontSize: "32px", marginBottom: "12px" } }, h(PremiumIcon, { name: "check" })), h("div", { style: { fontSize: "14px", fontWeight: 700, color: "#475569" } }, "No Pending Approvals"))
        : pendingBoards.map(function (b) {
          var bt = BOARD_TYPES.find(function (t) { return t.type === b.type; }) || BOARD_TYPES[0];
          var isActivePin = activePendingBoard && activePendingBoard.id === b.id;
          return h("div", { key: b.id, style: { background: "#fff", borderRadius: "14px", border: "2px solid " + (isActivePin ? "#f59e0b" : "#e2e8f0"), marginBottom: "10px", overflow: "hidden", boxShadow: isActivePin ? "0 4px 16px rgba(245,158,11,0.25)" : "0 2px 8px rgba(0,0,0,0.06)", transition: "all 0.2s" } },
            // ── Board image / icon header ──
            b.ad
              ? h("div", { style: { position: "relative", cursor: "pointer" }, onClick: function () { setLightbox(b); } },
                h("img", { src: b.ad, style: { width: "100%", height: "110px", objectFit: "cover", display: "block" }, alt: "board" }),
                h("div", { style: { position: "absolute", bottom: 0, left: 0, right: 0, background: "linear-gradient(transparent,rgba(0,0,0,0.7)", padding: "8px 10px" } },
                  h("div", { style: { fontSize: "13px", fontWeight: 800, color: "#fff" } }, b.label || "Unnamed"),
                  h("div", { style: { fontSize: "10px", color: "rgba(255,255,255,0.75)" } }, h(PremiumIcon, { name: bt.svgName, size: 14, style: { marginRight: '4px' } }), bt.label + " | " + b.city)
                ),
                h("div", { style: { position: "absolute", top: 6, right: 6, background: "rgba(0,0,0,0.5)", borderRadius: "6px", padding: "2px 7px", fontSize: "9px", fontWeight: 700, color: "#fff" } }, h("div", { style: { display: "flex", alignItems: "center", gap: "6px" } }, h(PremiumIcon, { name: "search", size: 16 }), "View"))
              )
              : h("div", { style: { background: "linear-gradient(135deg," + bt.color + "22," + bt.color + "08)", padding: "12px", display: "flex", gap: "10px", alignItems: "center", borderBottom: "1px solid " + bt.color + "20" } },
                h("div", { style: { width: 36, height: 36, borderRadius: "9px", background: bt.color + "25", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px", flexShrink: 0 } }, h(PremiumIcon, { name: bt.svgName || "mapPin", size: "1em" })),
                h("div", { style: { flex: 1 } },
                  h("div", { style: { fontSize: "13px", fontWeight: 800, color: "#0f172a" } }, b.label || "Unnamed"),
                  h("div", { style: { fontSize: "10px", color: "#64748b" } }, bt.label + (b.city ? " | " + b.city : ""))
                )
              ),
            // ── Details ──
            h("div", { style: { padding: "10px 12px" } },
              b.pendingAction === "delete" && h("div", { style: { fontSize: "11px", fontWeight: 800, color: "#dc2626", background: "#fff1f2", padding: "6px 10px", borderRadius: "8px", marginBottom: "8px", border: "1px solid #fecdd3", display: "inline-block" } }, "⚠️ Deletion Request"),
              // Specs row
              h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0", marginBottom: "8px", borderRadius: "8px", overflow: "hidden", border: "1px solid #f1f5f9" } },
                [{ l: "Size", v: b.width && b.height ? b.width + "×" + b.height + " ft" : "--" }, { l: "Price", v: b.price > 0 ? "Rs." + b.price.toLocaleString() : "TBD" }, { l: "Reach", v: (b.reach || 0) >= 1000 ? Math.round((b.reach || 0) / 1000) + "K/day" : (b.reach || 0) > 0 ? (b.reach) + "/day" : "--" }].map(function (s, i) {
                  return h("div", { key: s.l, style: { padding: "6px 8px", textAlign: "center", background: "#f8fafc", borderRight: i < 2 ? "1px solid #f1f5f9" : "none" } },
                    h("div", { style: { fontSize: "11px", fontWeight: 700, color: "#0f172a" } }, s.v),
                    h("div", { style: { fontSize: "8px", color: "#94a3b8", textTransform: "uppercase", marginTop: "1px" } }, s.l)
                  );
                })
              ),
              // Sub type
              b.subtype && h("div", { style: { fontSize: "10px", color: bt.color, fontWeight: 600, background: bt.color + "10", padding: "3px 8px", borderRadius: "6px", marginBottom: "8px", display: "inline-block" } }, b.subtype),
              // Vendor info
              h("div", { style: { display: "flex", gap: "8px", alignItems: "center", padding: "8px 10px", background: "#f0f9ff", borderRadius: "8px", border: "1px solid #bae6fd", marginBottom: "8px" } },
                h("div", { style: { width: 28, height: 28, borderRadius: "50%", background: "linear-gradient(135deg,#0284c7,#38bdf8)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px", fontWeight: 900, color: "#fff", flexShrink: 0 } }, b.vendorName ? b.vendorName.charAt(0).toUpperCase() : "V"),
                h("div", { style: { flex: 1, minWidth: 0 } },
                  h("div", { style: { fontSize: "12px", fontWeight: 700, color: "#0f172a" } }, b.vendorName || "Vendor"),
                  h("div", { style: { fontSize: "10px", color: "#0284c7", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, b.vendorEmail || "")
                ),
                h("div", { style: { fontSize: "9px", color: "#94a3b8" } }, new Date(b.submittedAt).toLocaleDateString("en-IN"))
              ),
              // Location — clickable to fly map
              b.lat && b.lng && h("button", {
                onClick: function () {
                  setActivePendingBoard(b);
                  setFlyZoom(16);
                  setFlyTarget({ lat: b.lat, lng: b.lng, _ts: Date.now() });
                },
                style: { width: "100%", padding: "9px", borderRadius: "8px", border: "1.5px solid #fde68a", background: "#fffbeb", color: "#d97706", fontFamily: "inherit", fontSize: "11px", fontWeight: 700, cursor: "pointer", marginBottom: "8px", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px" }
              }, h("div", { style: { display: "flex", alignItems: "center", gap: "4px" } }, h(PremiumIcon, { name: "mapPin", size: 16 }), "Show Pin on Map — " + b.lat.toFixed(4) + ", " + b.lng.toFixed(4))),
              // Approve / Reject
              h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "7px" } },
                h("button", { onClick: function () { approveBoard(b.id); setActivePendingBoard(null); }, style: { padding: "10px", borderRadius: "9px", border: "none", background: "linear-gradient(135deg,#059669,#10b981)", color: "#fff", fontFamily: "inherit", fontSize: "12px", fontWeight: 700, cursor: "pointer", boxShadow: "0 3px 10px rgba(5,150,105,0.3)" } }, "✓ Approve"),
                h("button", { onClick: function () { rejectBoard(b.id); setActivePendingBoard(null); }, style: { padding: "10px", borderRadius: "9px", border: "1.5px solid #fecdd3", background: "#fff1f2", color: "#dc2626", fontFamily: "inherit", fontSize: "12px", fontWeight: 700, cursor: "pointer" } }, "✕ Reject")
              )
            )
          );
        })
    ),

    // ── Bookings tab (admin + vendor) ─────────────────────
    rightTab === "bookings" && h("div", { style: { flex: 1, overflowY: "auto", padding: "12px" } },
      (role === "vendor" ? bookings.filter(function (bk) { return bk.boards && bk.boards.some(function (b) { return myVendorBoards.some(function (m) { return m.id === b.id; }); }); }) : bookings).length === 0
        ? h("div", { style: { textAlign: "center", padding: "40px 20px" } }, h("div", { style: { fontSize: "32px" } }, h(PremiumIcon, { name: "clipboard" })), h("div", { style: { fontSize: "14px", fontWeight: 700, color: "#475569", marginTop: "12px" } }, "No Bookings Yet"))
        : (role === "vendor" ? bookings.filter(function (bk) { return bk.boards && bk.boards.some(function (b) { return myVendorBoards.some(function (m) { return m.id === b.id; }); }); }) : bookings).map(function (bk) {
          var vBoards = role === "vendor" ? bk.boards.filter(function (b) { return myVendorBoards.some(function (m) { return m.id === b.id; }); }) : bk.boards;
          var vCost = role === "vendor" ? (vBoards.reduce(function (s, b) { return s + (b.price || 0); }, 0) * (bk.days || 30) / 30) : bk.totalCost;
          return h("div", { key: bk.id, style: { background: "#fff", borderRadius: "12px", border: "1px solid #e2e8f0", padding: "12px", marginBottom: "10px" } },
            h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "8px" } },
              h("div", null, h("div", { style: { fontSize: "12px", fontWeight: 800, color: "#0f172a" } }, role === "vendor" ? "Campaign Booking" : bk.campaignName || "Campaign"), h("div", { style: { fontSize: "10px", color: "#64748b" } }, (role === "admin" ? bk.customerName + " | " : "") + vBoards.length + " board" + (vBoards.length > 1 ? "s" : "")), h("div", { style: { fontSize: "10px", color: "#94a3b8" } }, new Date(bk.bookedAt).toLocaleDateString("en-IN"))),
              h("span", { style: { fontSize: "10px", fontWeight: 700, color: bk.status === "confirmed" ? "#059669" : bk.status === "cancelled" ? "#dc2626" : "#d97706", background: bk.status === "confirmed" ? "#ecfdf5" : bk.status === "cancelled" ? "#fff1f2" : "#fffbeb", padding: "2px 8px", borderRadius: "99px", border: "1px solid " + (bk.status === "confirmed" ? "#a7f3d0" : bk.status === "cancelled" ? "#fecdd3" : "#fde68a") } }, bk.status === "confirmed" ? "Confirmed" : bk.status === "cancelled" ? "Cancelled" : "Pending")
            ),
            h("div", { style: { fontSize: "11px", fontWeight: 700, color: "#059669", marginBottom: "8px" } }, (role === "admin" ? "Rs." + Math.round(vCost).toLocaleString() + " | " : "") + bk.days + " days"),
            role === "admin" && h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px" } },
              h("button", { onClick: function () { updateBookingStatus(bk._firestoreId, bk.status === "confirmed" ? "pending" : "confirmed", bk.boards); }, style: { padding: "8px", borderRadius: "8px", border: "1px solid #bbf7d0", background: bk.status === "confirmed" ? "#059669" : "#f0fdf4", color: bk.status === "confirmed" ? "#fff" : "#059669", fontFamily: "inherit", fontSize: "11px", fontWeight: 700, cursor: "pointer" } }, bk.status === "confirmed" ? "Unconfirm" : "Confirm"),
              h("button", { onClick: function () { updateBookingStatus(bk._firestoreId, "cancelled", bk.boards); }, style: { padding: "8px", borderRadius: "8px", border: "1px solid #fecdd3", background: bk.status === "cancelled" ? "#dc2626" : "#fff1f2", color: bk.status === "cancelled" ? "#fff" : "#dc2626", fontFamily: "inherit", fontSize: "11px", fontWeight: 700, cursor: "pointer" } }, "Cancel")
            )
          );
        })
    ),

    // ── Enquiries / Leads tab ─────────────────────────────
    rightTab === "inquiries" && h("div", { style: { flex: 1, overflowY: "auto", padding: "10px 12px" } },
      h("div", { style: { display: "flex", gap: "6px", marginBottom: "12px", background: "#f8fafc", padding: "6px", borderRadius: "10px", border: "1px solid #e2e8f0" } },
        [{ id: "active", label: "Active" }, { id: "booked", label: "Booked" }, { id: "trash", label: "Trash" }].map(function (lt) {
          var sel = leadsTab === lt.id;
          return h("button", {
            key: lt.id,
            onClick: function () { setLeadsTab(lt.id); setActiveInquiry(null); },
            style: { flex: 1, padding: "8px", borderRadius: "6px", border: "none", background: sel ? "#fff" : "transparent", color: sel ? "#0f172a" : "#64748b", fontWeight: sel ? 800 : 600, fontSize: "11px", cursor: "pointer", boxShadow: sel ? "0 2px 6px rgba(0,0,0,0.05)" : "none", transition: "all 0.2s" }
          }, lt.label);
        })
      ),
      (function () {
        var preFiltered = role === "vendor"
          ? inquiries.filter(function (i) { return i.boards && i.boards.some(function (b) { return myVendorBoards.some(function (m) { return m.id === b.id; }); }); })
          : inquiries;

        var filteredInq = preFiltered.filter(function (inq) {
          var st = inq.status || "new";
          if (leadsTab === "booked") return st === "booked" || st === "paid";
          if (leadsTab === "trash") return st === "deleted";
          return st !== "booked" && st !== "paid" && st !== "deleted"; // active
        });

        if (filteredInq.length === 0) return h("div", { style: { textAlign: "center", padding: "40px 20px" } },
          h("div", { style: { fontSize: "36px", marginBottom: "12px" } }, h(PremiumIcon, { name: "mail" })),
          h("div", { style: { fontSize: "14px", fontWeight: 700, color: "#475569", marginBottom: "6px" } }, "No " + (leadsTab === "active" ? "Active" : leadsTab === "booked" ? "Booked" : "Deleted") + " Leads"),
          h("div", { style: { fontSize: "11px", color: "#94a3b8", marginBottom: "12px" } }, "Total in database: " + inquiries.length),
          inquiries.length > 0 && role === "vendor" && h("div", { style: { fontSize: "11px", color: "#f59e0b", background: "#fffbeb", borderRadius: "8px", padding: "8px 12px", border: "1px solid #fde68a" } }, "These enquiries are for other vendors' boards.")
        );
        return filteredInq.map(function (inq) {
          var inqBoards = inq.boards && inq.boards.length > 0 ? inq.boards : [];
          if (role === "vendor") inqBoards = inqBoards.filter(function (b) { return myVendorBoards.some(function (m) { return m.id === b.id; }); });
          var totalCost = inqBoards.reduce(function (s, b) { return s + (b.price || 0); }, 0);
          var totalReach = inqBoards.reduce(function (s, b) { return s + (b.reach || 0); }, 0);
          var isActive = activeInquiry && activeInquiry.id === inq.id;
          return h("div", { key: inq.id, className: isMobile ? "inquiry-card-modern" : "", style: isMobile ? {} : { background: "#fff", borderRadius: "14px", border: "2px solid " + (isActive ? "#7c3aed" : "#e2e8f0"), marginBottom: "12px", overflow: "hidden", boxShadow: isActive ? "0 4px 20px rgba(124,58,237,0.25)" : "0 2px 8px rgba(0,0,0,0.05)", transition: "all 0.2s" } },
            // ── Header — cleaner for mobile ──
            h("div", {
              className: isMobile ? "inquiry-card-header" : "",
              style: isMobile ? { background: isActive ? "var(--brand-color)" : "transparent", borderBottom: "1px solid var(--border-light)" } : { background: isActive ? "linear-gradient(135deg,#5b21b6,#7c3aed)" : "linear-gradient(135deg,#7c3aed,#a855f7)", padding: "11px 14px", display: "flex", justifyContent: "space-between", alignItems: "flex-start", cursor: "pointer" },
              onClick: function () {
                if (isActive) { setActiveInquiry(null); return; }
                setActiveInquiry(inq);
                var vb2 = inqBoards.map(function (b) {
                  var lm = markers.find(function (m) { return m.id === b.id; });
                  return Object.assign({}, b, { lat: b.lat && b.lat !== 0 ? b.lat : (lm ? lm.lat : 0), lng: b.lng && b.lng !== 0 ? b.lng : (lm ? lm.lng : 0) });
                }).filter(function (b) { return b.lat && b.lng; });
                if (vb2.length > 0) {
                  setFlyZoom(vb2.length === 1 ? 15 : 10);
                  setFlyTarget({ lat: vb2[0].lat, lng: vb2[0].lng, _ts: Date.now() });
                }
              }
            },
              h("div", null,
                h("div", { style: { fontSize: isMobile ? "15px" : "14px", fontWeight: 800, color: (isMobile && isActive) ? "#fff" : "var(--text-primary)" } }, role === "vendor" ? "Advertising Inquiry" : inq.name),
                h("div", { style: { fontSize: "10px", color: (isMobile && isActive) ? "rgba(255,255,255,0.7)" : "var(--text-tertiary)", marginTop: "2px" } }, new Date(inq.submittedAt).toLocaleDateString("en-IN") + (role === "admin" && inq.company ? " · " + inq.company : ""))
              ),
              h("div", { style: { display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "4px" } },
                h("span", {
                  style: {
                    fontSize: "9px", fontWeight: 800, color: (isMobile && isActive) ? "#fff" : (inq.status === 'paid' ? '#059669' : '#fff'), padding: "3px 9px", borderRadius: "99px", background: (function () {
                      var s = inq.status || "new";
                      if (isMobile && isActive) return "rgba(255,255,255,0.2)";
                      if (s === "paid") return "rgba(16,185,129,0.7)";
                      if (s === "confirmed") return "#D97706";
                      if (s === "approved") return "#10B981";
                      if (s === "quoted") return "#2563EB";
                      return "#64748B";
                    })()
                  }
                },
                  (function () { var s = inq.status || "new"; if (s === "paid") return "Paid"; if (s === "confirmed") return "Pending Pay"; if (s === "approved") return "Approved"; if (s === "quoted") return "Quoted"; return "New"; })()),
                inqBoards.length > 0 && h("span", { style: { fontSize: "9px", fontWeight: 700, color: (isMobile && isActive) ? "rgba(255,255,255,0.8)" : "var(--text-secondary)" } }, inqBoards.length + " Location" + (inqBoards.length > 1 ? "s" : ""))
              )
            ),

            // ── Card Content ──
            h("div", { className: isMobile ? "inquiry-card-content" : "" },
              // Contact Details — Row on mobile
              h("div", { className: isMobile ? "inquiry-info-row" : "", style: isMobile ? {} : { display: "grid", gridTemplateColumns: role === "vendor" ? "1fr" : "1fr 1fr 1fr", borderBottom: "1px solid #f1f5f9" } },
                role === "admin" && h("div", { className: isMobile ? "inquiry-info-item" : "", style: isMobile ? {} : { padding: "9px 12px", borderRight: "1px solid #f1f5f9" } },
                  h("div", { className: "inquiry-info-label" }, "Phone"),
                  h("div", { className: "inquiry-info-value" }, inq.phone || "--")
                ),
                role === "admin" && h("div", { className: isMobile ? "inquiry-info-item" : "", style: isMobile ? {} : { padding: "9px 12px", borderRight: "1px solid #f1f5f9" } },
                  h("div", { className: "inquiry-info-label" }, "Budget"),
                  h("div", { className: "inquiry-info-value", style: { color: "#059669" } }, inq.budget ? "₹" + Number(inq.budget).toLocaleString() : "--")
                ),
                h("div", { className: isMobile ? "inquiry-info-item" : "", style: isMobile ? {} : { padding: "9px 12px" } },
                  h("div", { className: "inquiry-info-label" }, "Duration"),
                  h("div", { className: "inquiry-info-value", style: { color: "#2563eb" } }, inq.duration ? inq.duration + " Days" : "--")
                )
              ),

              // Requested Locations Summary
              inqBoards.length > 0 && h("div", { style: { marginTop: isMobile ? "12px" : "0", paddingTop: isMobile ? "12px" : "0", borderTop: isMobile ? "1px solid var(--border-light)" : "none" } },
                h("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px" } },
                  h("div", { style: { fontSize: "10px", fontWeight: 800, color: "var(--text-primary)", textTransform: "uppercase" } }, "Locations"),
                  totalCost > 0 && h("div", { style: { fontSize: "11px", fontWeight: 800, color: "#059669" } }, "₹" + totalCost.toLocaleString() + "/mo")
                ),
                h("div", { style: { display: "flex", flexWrap: "wrap", gap: "6px" } },
                  inqBoards.map(function (b, bi) {
                    return h("div", { key: bi, style: { background: "var(--bg-main)", padding: "4px 10px", borderRadius: "8px", fontSize: "10px", fontWeight: 700, color: "var(--text-secondary)", border: "1px solid var(--border-light)" } }, b.label || "Board " + (bi+1));
                  })
                )
              ),

              // Action Buttons Row (Mobile Only)
              isMobile && role === "admin" && h("div", { style: { display: "flex", gap: "10px", marginTop: "16px" } },
                h("button", { onClick: function () { window.open("tel:" + inq.phone); }, className: "action-icon-btn" }, "📞"),
                h("button", { onClick: function () { window.open("mailto:" + inq.email); }, className: "action-icon-btn" }, h(PremiumIcon, { name: "mail", size: 20 })),
                h("button", { 
                  onClick: function() { setQuotingId(inq._firestoreId); var init = {}; inqBoards.forEach(function (b) { var lm = markers.find(function (m) { return m.id === b.id; }); init[b.id] = String((lm && lm.price) || b.price || ""); }); setBoardPrices(init); },
                  style: { flex: 1, height: "44px", borderRadius: "14px", border: "none", background: "var(--brand-gradient)", color: "#fff", fontSize: "12px", fontWeight: 800, boxShadow: "var(--shadow-glow)" }
                }, "Set Prices & Quote"),
                h("button", { onClick: function () { setDeleteConfirmId(inq._firestoreId); }, style: { width: "44px", height: "44px", borderRadius: "14px", border: "1px solid #FEE2E2", background: "#FEF2F2", color: "#EF4444" } }, "✕")
              ),

              // Desktop fallback Buttons
              !isMobile && role === "admin" && h("div", { style: { padding: "10px 12px", display: "flex", gap: "6px" } },
                 h("button", { onClick: function () { window.open("tel:" + inq.phone); }, style: { flex: 1, padding: "8px", borderRadius: "8px", border: "none", background: "#ecfdf5", color: "#059669", fontWeight: 700 } }, "Call"),
                 h("button", { onClick: function () { setQuotingId(inq._firestoreId); }, style: { flex: 2, padding: "8px", borderRadius: "8px", border: "none", background: "var(--brand-color)", color: "#fff", fontWeight: 700 } }, "Quote")
              ),

              // Confirm Delete logic nested
              deleteConfirmId === inq._firestoreId && h("div", { style: { marginTop: "12px", padding: "12px", background: "#FEF2F2", borderRadius: "12px", border: "1px solid #FEE2E2" } },
                h("div", { style: { fontSize: "11px", fontWeight: 700, color: "#991B1B", marginBottom: "8px", textAlign: "center" } }, "Permanently delete this lead?"),
                h("div", { style: { display: "flex", gap: "8px" } },
                  h("button", { onClick: function () { deleteInquiry(inq._firestoreId); }, style: { flex: 1, padding: "8px", background: "#EF4444", color: "#fff", borderRadius: "8px", border: "none", fontWeight: 700 } }, "Confirm Delete"),
                  h("button", { onClick: function () { setDeleteConfirmId(null); }, style: { flex: 1, padding: "8px", background: "#fff", color: "#64748B", borderRadius: "8px", border: "1px solid #E2E8F0" } }, "Cancel")
                )
              )
            ),
              // ── STATUS-BASED WORKFLOW (admin only) ──
              (function () {
                var st = inq.status || "new";
                var fid = inq._firestoreId;
                var bds = inqBoards;

                // STATUS: new/reopened — admin can send a price quote
                if (st === "new" || st === "reopened") {
                  var isQuoting = quotingId === fid;
                  return h("div", { style: { display: "flex", flexDirection: "column", gap: "6px" } },
                    // Missing price warning
                    inqBoards.some(function (b) { var lm = markers.find(function (m) { return m.id === b.id; }); return !b.price && !(lm && lm.price); }) ?
                      h("div", { style: { background: "#fff7ed", borderRadius: "8px", padding: "8px 10px", border: "1px solid #fed7aa", fontSize: "11px", color: "#9a3412", display: "flex", gap: "6px", alignItems: "center" } },
                        "⚠️ Some boards have no price set. Set prices in the board popup first, then send quote.")
                      : null,
                    isQuoting
                      ? h("div", { style: { background: "#f0f9ff", borderRadius: "12px", padding: "12px", border: "1.5px solid #bae6fd", display: "flex", flexDirection: "column", gap: "8px" } },
                        // Header
                        h("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between" } },
                          h("div", { style: { fontSize: "11px", fontWeight: 800, color: "#0369a1", textTransform: "uppercase", letterSpacing: "0.5px" } }, "💰 Set Price Per Board"),
                          h("div", { style: { fontSize: "10px", color: "#64748b" } }, "Customer will see each board's price")
                        ),
                        // Per-board price rows
                        h("div", { style: { display: "flex", flexDirection: "column", gap: "6px" } },
                          bds.map(function (b) {
                            var lm = markers.find(function (m) { return m.id === b.id; });
                            var bt3 = BOARD_TYPES.find(function (t) { return t.type === b.type; }) || BOARD_TYPES[0];
                            var currentVal = boardPrices[b.id] !== undefined ? boardPrices[b.id] : String((lm && lm.price) || b.price || "");
                            return h("div", { key: b.id, style: { background: "#fff", borderRadius: "9px", padding: "9px 11px", border: "1px solid #e0f2fe", display: "flex", gap: "10px", alignItems: "center" } },
                              h("div", { style: { width: 28, height: 28, borderRadius: "7px", background: bt3.color + "18", border: "1px solid " + bt3.color + "30", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px", flexShrink: 0 } }, bt3.icon),
                              h("div", { style: { flex: 1, minWidth: 0 } },
                                h("div", { style: { fontSize: "11px", fontWeight: 700, color: "#0f172a", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, b.label || bt3.label),
                                h("div", { style: { fontSize: "9px", color: "#64748b" } }, b.city || "", b.size ? " · " + b.size : "")
                              ),
                              h("div", { style: { display: "flex", alignItems: "center", gap: "5px", flexShrink: 0 } },
                                h("span", { style: { fontSize: "11px", color: "#64748b", fontWeight: 600 } }, "Rs."),
                                h("input", {
                                  type: "number",
                                  value: currentVal,
                                  placeholder: "0",
                                  onChange: function (ev) { setBoardPrices(function (prev) { return Object.assign({}, prev, { [b.id]: ev.target.value }); }); },
                                  style: { width: 80, padding: "6px 8px", border: "1.5px solid #bae6fd", borderRadius: "7px", fontFamily: "inherit", fontSize: "13px", fontWeight: 800, color: "#0369a1", outline: "none", textAlign: "right" }
                                }),
                                h("span", { style: { fontSize: "10px", color: "#94a3b8" } }, "/ mo")
                              )
                            );
                          })
                        ),
                        // Total
                        h("div", { style: { background: "linear-gradient(135deg,#0369a1,#0284c7)", borderRadius: "8px", padding: "9px 12px", display: "flex", justifyContent: "space-between", alignItems: "center" } },
                          h("span", { style: { fontSize: "11px", fontWeight: 700, color: "rgba(255,255,255,0.8)" } }, "Total Quote"),
                          h("span", { style: { fontSize: "16px", fontWeight: 900, color: "#fff" } },
                            "Rs." + (bds.reduce(function (s, b) { var v = boardPrices[b.id] !== undefined ? Number(boardPrices[b.id]) : ((markers.find(function (m) { return m.id === b.id; }) || {}).price || b.price || 0); return s + v; }, 0)).toLocaleString() + "/mo"
                          )
                        ),
                        // Note
                        h("div", null,
                          h("div", { style: { fontSize: "9px", color: "#0369a1", fontWeight: 700, marginBottom: "3px", textTransform: "uppercase", letterSpacing: "0.5px" } }, "Note to customer (optional)"),
                          h("input", { value: quoteNote, onChange: function (ev) { setQuoteNote(ev.target.value); }, placeholder: "e.g. Includes printing & installation", style: { width: "100%", padding: "7px 10px", border: "1.5px solid #e0f2fe", borderRadius: "7px", fontFamily: "inherit", fontSize: "11px", color: "#0f172a", outline: "none", background: "#fff" } })
                        ),
                        // Actions
                        h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "7px" } },
                          h("button", {
                            onClick: function () {
                              var total = bds.reduce(function (s, b) { var v = boardPrices[b.id] !== undefined ? Number(boardPrices[b.id]) : ((markers.find(function (m) { return m.id === b.id; }) || {}).price || b.price || 0); return s + v; }, 0);
                              if (total === 0) { alert("Please enter at least one board price."); return; }
                              sendQuote(fid, total, quoteNote, bds, boardPrices);
                              setQuotingId(null); setBoardPrices({}); setQuoteNote("");
                            }, style: { padding: "10px", borderRadius: "9px", border: "none", background: "linear-gradient(135deg,#0369a1,#0284c7)", color: "#fff", fontFamily: "inherit", fontSize: "12px", fontWeight: 700, cursor: "pointer", boxShadow: "0 3px 10px rgba(3,105,161,0.3)" }
                          }, "📤 Send Quote & Hold Boards"),
                          h("button", { onClick: function () { setQuotingId(null); setBoardPrices({}); setQuoteNote(""); }, style: { padding: "10px", borderRadius: "9px", border: "1px solid #e2e8f0", background: "#f8fafc", color: "#64748b", fontFamily: "inherit", fontSize: "11px", fontWeight: 600, cursor: "pointer" } }, "Cancel")
                        )
                      )
                      : h("button", {
                        onClick: function () {
                          setQuotingId(fid);
                          var init = {};
                          bds.forEach(function (b) { var lm = markers.find(function (m) { return m.id === b.id; }); init[b.id] = String((lm && lm.price) || b.price || ""); });
                          setBoardPrices(init); setQuoteNote("");
                        }, style: { width: "100%", padding: "10px", borderRadius: "9px", border: "none", background: "linear-gradient(135deg,#0369a1,#0284c7)", color: "#fff", fontFamily: "inherit", fontSize: "12px", fontWeight: 700, cursor: "pointer", boxShadow: "0 3px 10px rgba(3,105,161,0.3)" }
                      },
                        "💰 Set Prices & Send Quote"),
                    h("button", { onClick: function () { setDeleteConfirmId(fid); }, style: { padding: "7px", borderRadius: "8px", border: "1.5px solid #fecdd3", background: "#fff1f2", color: "#dc2626", fontFamily: "inherit", fontSize: "11px", fontWeight: 700, cursor: "pointer" } }, "Delete"),
                    deleteConfirmId === fid && h("div", { style: { display: "flex", gap: "4px" } },
                      h("button", { onClick: function () { deleteInquiry(fid); setDeleteConfirmId(null); }, style: { flex: 1, padding: "7px", borderRadius: "7px", border: "none", background: "#dc2626", color: "#fff", fontFamily: "inherit", fontSize: "11px", fontWeight: 700, cursor: "pointer" } }, "Yes, Delete"),
                      h("button", { onClick: function () { setDeleteConfirmId(null); }, style: { flex: 1, padding: "7px", borderRadius: "7px", border: "1.5px solid #e2e8f0", background: "#f8fafc", color: "#64748b", fontFamily: "inherit", fontSize: "11px", fontWeight: 600, cursor: "pointer" } }, "Cancel")
                    ),
                  );
                }

                // STATUS: quoted — waiting for customer approval
                if (st === "quoted") {
                  return h("div", { style: { background: "#fff7ed", borderRadius: "10px", padding: "10px", border: "1px solid #fed7aa", display: "flex", flexDirection: "column", gap: "6px" } },
                    h("div", { style: { display: "flex", gap: "8px", alignItems: "center" } },
                      h("div", { style: { fontSize: "18px" } }, h(PremiumIcon, { name: "clock" })),
                      h("div", null,
                        h("div", { style: { fontSize: "12px", fontWeight: 800, color: "#9a3412" } }, "Quote Sent — Awaiting Customer Approval"),
                        h("div", { style: { fontSize: "11px", color: "#d97706" } }, "Quoted: Rs." + (inq.quotedPrice || 0).toLocaleString() + " · Boards on Hold"),
                        inq.quotedNote && h("div", { style: { fontSize: "10px", color: "#78350f", fontStyle: "italic", marginTop: "2px" } }, "Note: " + inq.quotedNote)
                      )
                    ),
                    // Admin can withdraw quote and release boards
                    h("button", {
                      onClick: function () { updateInquiryStatus(fid, "new"); releaseBoards(bds); pushNotif("Quote Withdrawn", "Boards released back to available."); },
                      style: { padding: "7px", borderRadius: "8px", border: "1px solid #fde68a", background: "#fffbeb", color: "#d97706", fontFamily: "inherit", fontSize: "11px", fontWeight: 700, cursor: "pointer" }
                    },
                      "Withdraw Quote & Release Boards")
                  );
                }

                // STATUS: customer approved — admin confirms, boards stay on hold
                if (st === "approved") {
                  return h("div", { style: { background: "#ecfdf5", borderRadius: "10px", padding: "10px", border: "1px solid #a7f3d0", display: "flex", flexDirection: "column", gap: "8px" } },
                    h("div", { style: { display: "flex", gap: "8px", alignItems: "center" } },
                      h("div", { style: { fontSize: "22px" } }, h(PremiumIcon, { name: "check" })),
                      h("div", null,
                        h("div", { style: { fontSize: "12px", fontWeight: 800, color: "#065f46" } }, "Customer Approved! Rs." + (inq.quotedPrice || 0).toLocaleString()),
                        h("div", { style: { fontSize: "10px", color: "#059669", marginTop: "2px" } }, "Confirm below — boards will stay On Hold until payment.")
                      )
                    ),
                    h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px" } },
                      h("button", {
                        onClick: function () { confirmInquiry(fid, bds); },
                        style: { padding: "10px", borderRadius: "9px", border: "none", background: "linear-gradient(135deg,#059669,#10b981)", color: "#fff", fontFamily: "inherit", fontSize: "12px", fontWeight: 700, cursor: "pointer", boxShadow: "0 3px 10px rgba(5,150,105,0.3)" }
                      },
                        "✓ Confirm Booking"),
                      h("button", {
                        onClick: function () { updateInquiryStatus(fid, "rejected"); releaseBoards(bds); pushNotif("Booking Rejected", "Boards released to available."); },
                        style: { padding: "10px", borderRadius: "9px", border: "1px solid #fecdd3", background: "#fff1f2", color: "#dc2626", fontFamily: "inherit", fontSize: "11px", fontWeight: 700, cursor: "pointer" }
                      },
                        "✕ Reject & Release")
                    )
                  );
                }

                // STATUS: customer rejected quote
                if (st === "rejected") {
                  return h("div", { style: { background: "#fff1f2", borderRadius: "10px", padding: "10px", border: "1px solid #fecdd3", display: "flex", gap: "8px", alignItems: "center" } },
                    h("div", { style: { fontSize: "20px" } }, "❌"),
                    h("div", null,
                      h("div", { style: { fontSize: "12px", fontWeight: 800, color: "#991b1b" } }, "Customer Rejected the Quote"),
                      h("div", { style: { fontSize: "10px", color: "#94a3b8", marginTop: "2px" } }, "You can reopen with a revised price."),
                      h("button", { onClick: function () { updateInquiryStatus(fid, "new"); releaseBoards(bds); }, style: { marginTop: "7px", padding: "7px 14px", borderRadius: "7px", border: "none", background: "#0f172a", color: "#fff", fontFamily: "inherit", fontSize: "11px", fontWeight: 700, cursor: "pointer" } }, "Reopen & Revise Quote")
                    )
                  );
                }

                // STATUS: confirmed — boards on hold, waiting for payment
                // STATUS: confirmed — boards on hold, waiting for payment
                if (st === "confirmed") {
                  return h("div", { style: { background: "#fffbeb", borderRadius: "10px", padding: "10px", border: "1px solid #fde68a", display: "flex", flexDirection: "column", gap: "8px" } },
                    h("div", { style: { display: "flex", gap: "8px", alignItems: "center" } },
                      h("div", { style: { fontSize: "22px" } }, "🔒"),
                      h("div", null,
                        h("div", { style: { fontSize: "12px", fontWeight: 800, color: "#92400e" } }, "Booking Confirmed — Boards On Hold"),
                        h("div", { style: { fontSize: "10px", color: "#b45309" } }, "Agreed: Rs." + (inq.quotedPrice || 0).toLocaleString()),
                        h("div", { style: { fontSize: "10px", color: "#d97706", marginTop: "2px" } }, "⏳ Waiting for payment. Mark received below to finalize.")
                      )
                    ),
                    h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "6px" } },
                      h("button", {
                        onClick: function () { markPaymentReceived(fid, bds); },
                        style: { padding: "10px", borderRadius: "9px", border: "none", background: "linear-gradient(135deg,#d97706,#f59e0b)", color: "#fff", fontFamily: "inherit", fontSize: "11px", fontWeight: 700, cursor: "pointer", boxShadow: "0 3px 10px rgba(217,119,6,0.3)", display: "flex", alignItems: "center", justifyContent: "center", gap: "5px" }
                      },
                        "💳 Mark Received"),
                      h("button", {
                        onClick: function () {
                          setInvoiceBooking({
                            id: "SIM-CUST-" + String(fid).slice(-6),
                            customerName: inq.name,
                            customerEmail: inq.email,
                            bookedAt: inq.confirmedAt || Date.now(),
                            boards: (inq.quotedBoards || bds).map(function (qb) { return Object.assign({}, qb, { price: qb.quotedPrice || qb.price }); }),
                            days: inq.duration || 30,
                            totalCost: inq.quotedPrice || 0
                          });
                        },
                        style: { padding: "10px", borderRadius: "9px", border: "1px solid #fcd34d", background: "#fef3c7", color: "#b45309", fontFamily: "inherit", fontSize: "11px", fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "5px" }
                      },
                        h("div", { style: { display: "flex", alignItems: "center", gap: "6px" } }, h(PremiumIcon, { name: "file", size: 18 }), "Invoice")),
                      h("button", {
                        onClick: function () { updateInquiryStatus(fid, "rejected"); releaseBoards(bds); pushNotif("Booking Cancelled", "Boards released to available."); },
                        style: { padding: "10px", borderRadius: "9px", border: "1px solid #fecdd3", background: "#fff1f2", color: "#dc2626", fontFamily: "inherit", fontSize: "11px", fontWeight: 700, cursor: "pointer" }
                      },
                        "✕ Cancel")
                    )
                  );
                }

                // STATUS: paid — boards fully booked
                if (st === "paid") {
                  return h("div", { style: { background: "linear-gradient(135deg,#059669,#10b981)", borderRadius: "10px", padding: "10px", display: "flex", flexDirection: "column", gap: "8px" } },
                    h("div", { style: { display: "flex", gap: "8px", alignItems: "center" } },
                      h("div", { style: { fontSize: "24px" } }, "🎉"),
                      h("div", { style: { flex: 1 } },
                        h("div", { style: { fontSize: "13px", fontWeight: 800, color: "#fff" } }, "Payment Received — Boards Booked!"),
                        h("div", { style: { fontSize: "10px", color: "rgba(255,255,255,0.8)" } }, "Rs." + (inq.quotedPrice || 0).toLocaleString() + " · Paid on " + new Date(inq.paidAt || Date.now()).toLocaleDateString("en-IN"))
                      )
                    ),
                    h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px" } },
                      h("button", {
                        onClick: function () {
                          setInvoiceBooking({
                            id: "SIM-CUST-" + String(fid).slice(-6),
                            customerName: inq.name,
                            customerEmail: inq.email,
                            bookedAt: inq.paidAt || Date.now(),
                            boards: (inq.quotedBoards || bds).map(function (qb) { return Object.assign({}, qb, { price: qb.quotedPrice || qb.price }); }),
                            days: inq.duration || 30,
                            totalCost: inq.quotedPrice || 0
                          });
                        },
                        style: { padding: "8px 12px", borderRadius: "6px", border: "none", background: "#fff", color: "#059669", fontFamily: "inherit", fontSize: "11px", fontWeight: 800, cursor: "pointer", boxShadow: "0 2px 4px rgba(0,0,0,0.1)" }
                      },
                        h("div", { style: { display: "flex", alignItems: "center", gap: "6px" } }, h(PremiumIcon, { name: "file", size: 18 }), "Generate Invoice")),
                      h("button", {
                        onClick: function () { releaseBoards(bds); updateInquiryStatus(fid, "new"); pushNotif("Booking Released", "Boards set back to available."); },
                        style: { padding: "8px 12px", borderRadius: "6px", border: "1px solid rgba(255,255,255,0.4)", background: "rgba(255,255,255,0.15)", color: "#fff", fontFamily: "inherit", fontSize: "10px", fontWeight: 600, cursor: "pointer" }
                      },
                        "Release Boards")
                    )
                  );
                }

                // STATUS: deleted — in trash
                if (st === "deleted") {
                  return h("div", { style: { background: "#f8fafc", borderRadius: "10px", padding: "10px", border: "1px solid #e2e8f0", display: "flex", flexDirection: "column", gap: "8px" } },
                    h("div", { style: { display: "flex", gap: "8px", alignItems: "center" } },
                      h("div", { style: { fontSize: "22px" } }, h(PremiumIcon, { name: "trash" })),
                      h("div", null,
                        h("div", { style: { fontSize: "12px", fontWeight: 800, color: "#64748b" } }, "Deleted Lead"),
                        h("div", { style: { fontSize: "10px", color: "#94a3b8" } }, "This lead is currently in the trash.")
                      )
                    ),
                    h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px" } },
                      h("button", { onClick: function () { restoreInquiry(fid); }, style: { padding: "8px", borderRadius: "8px", border: "1px solid #94a3b8", background: "#fff", color: "#475569", fontFamily: "inherit", fontSize: "11px", fontWeight: 700, cursor: "pointer" } }, "↩️ Restore Lead"),
                      h("button", { onClick: function () { if (confirm("Permanently delete this?")) permanentlyDeleteInquiry(fid); }, style: { padding: "8px", borderRadius: "8px", border: "none", background: "#dc2626", color: "#fff", fontFamily: "inherit", fontSize: "11px", fontWeight: 700, cursor: "pointer" } }, "Permanently Delete")
                    )
                  );
                }

                // Fallback
                return null;
              })()
          );
        });
      })()
    ),

    // ── Reports tab (admin + vendor) ───────────────────────────────
    rightTab === "reports" && h("div", { style: { flex: 1, overflowY: "auto" } },
      h(AdminReportsPanel, {
        role: role,
        markers: role === "vendor" ? myVendorBoards : markers,
        bookings: role === "vendor" ? bookings.filter(function (bk) { return bk.boards && bk.boards.some(function (b) { return myVendorBoards.some(function (m) { return m.id === b.id; }); }); }).map(function (bk) { var vB = bk.boards.filter(function (b) { return myVendorBoards.some(function (m) { return m.id === b.id; }); }); return Object.assign({}, bk, { totalCost: vB.reduce(function (s, b) { return s + (b.price || 0); }, 0) * (bk.days || 30) / 30 }); }) : bookings,
        inquiries: role === "vendor" ? inquiries.filter(function (i) { return i.boards && i.boards.some(function (b) { return myVendorBoards.some(function (m) { return m.id === b.id; }); }); }) : inquiries,
        pendingBoards: role === "vendor" ? pendingBoards.filter(function (p) { return (loginUser.vendorId && p.vendorId === loginUser.vendorId) || (loginUser.email && p.vendorEmail === loginUser.email); }) : pendingBoards,
        onExportExcel: role === "vendor" ? doExportVendorExcel : doExportExcel,
        onExportCSV: doExportCSV,
        onExportBoardsCSV: role === "vendor" ? doExportVendorAssets : doExportBoardsCSV,
        onExportPDF: function () { doExportPDF(role === "admin" ? "admin" : "vendor"); },
        onFlyTo: function (board) { if (!board || board.lat === undefined || board.lng === undefined || Number.isNaN(Number(board.lat)) || Number.isNaN(Number(board.lng))) { alert("This board has invalid coordinates and cannot be shown on the map."); return; } setFlyZoom(16); setFlyTarget({ lat: board.lat, lng: board.lng, _ts: Date.now() }); setTimeout(function () { if (markerRefs.current[board.id]) markerRefs.current[board.id].openPopup(); }, 1400); }
      })
    ),

    // ── Users tab (admin) ─────────────────────────────────
    rightTab === "users" && h("div", { style: { flex: 1, overflowY: "auto" } },
      h(AdminUsersPanel, { markers, bookings, inquiries, users: usersList, onGenerateInvoice: function (bk) { setInvoiceBooking(bk); }, onFlyTo: function (board) { if (!board || board.lat === undefined || board.lng === undefined || Number.isNaN(Number(board.lat)) || Number.isNaN(Number(board.lng))) { alert("This board has invalid coordinates and cannot be shown on the map."); return; } setFlyZoom(16); setFlyTarget({ lat: board.lat, lng: board.lng, _ts: Date.now() }); setTimeout(function () { if (markerRefs.current[board.id]) markerRefs.current[board.id].openPopup(); }, 1400); } })
    ),

    // ── Assign tab (admin) ────────────────────────────────
    rightTab === "assign" && h("div", { style: { flex: 1, overflowY: "auto" } },
      h(AdminAssignPanel, { markers, bookings, inquiries, onUpdateBooking: updateBookingStatus })
    ),

    // ── Payments tab (admin) ──────────────────────────────
    rightTab === "payments" && h("div", { style: { flex: 1, overflowY: "auto" } },
      h(AdminPaymentsPanel, { bookings, globalSettings, onRefreshSettings: setLastUpdate })
    )
  );

  // ─── RENDER ───────────────────────────────────────────────
  return h("div", { style: { minHeight: "100vh", background: "var(--bg-main)" } },
    h("div", {
      style: { height: "100vh", width: "100vw", display: "flex", flexDirection: isMobile ? "column" : "row", fontFamily: "'Inter',system-ui,sans-serif", background: "transparent", position: "relative", overflow: "hidden" }
    },
    isMobile && h(MobileNavBar, { activeTab: mobileTab, setTab: setMobileTab }),

    // ── Left sidebar (Desktop) / Fullscreen Views (Mobile) ────────
    isMobile ? (
      mobileTab !== "map" && h("div", { className: "mobile-fullscreen-view" },
        mobileTab === "boards" ? LeftContent :
        mobileTab === "enquiries" ? RightContent :
        mobileTab === "menu" ? h("div", { style: { padding: "20px" } },
          h("div", { style: { fontSize: "28px", fontWeight: 900, marginBottom: "24px", color: "var(--brand-color)" } }, "Profile"),
          loginUser && h("div", { style: { padding: "20px", background: "var(--bg-solid)", borderRadius: "16px", border: "1px solid var(--border-light)", display: "flex", flexDirection: "column", gap: "8px", boxShadow: "var(--shadow-sm)" } },
            h("div", { style: { fontSize: "12px", fontWeight: 800, color: "var(--text-tertiary)", textTransform: "uppercase", letterSpacing: "1px" } }, "Welcome back,"),
            h("div", { style: { fontSize: "22px", fontWeight: 900, color: "var(--text-primary)" } }, (loginUser.name ? loginUser.name : "User")),
            h("div", { style: { fontSize: "14px", color: "var(--text-secondary)", fontWeight: 500 } }, loginUser.email)
          ),
          h("div", { style: { marginTop: "32px", display: "flex", flexDirection: "column", gap: "12px" } },
            h("button", {
              onClick: function () { setIsDarkMode(function (d) { return !d; }); },
              style: { width: "100%", padding: "16px", borderRadius: "14px", border: "1px solid var(--border-light)", background: "var(--bg-solid)", color: "var(--text-primary)", fontSize: "15px", fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "space-between" }
            }, h("span", null, "Appearance"), h("span", { style: { fontSize: "18px" } }, isDarkMode ? "🌙 Dark" : "☀️ Light")),
            h("button", {
              onClick: async function () {
                resetUIState();
                setIsLoggedIn(false);
                setLoginUser(null);
                setRole("admin");
                try {
                  const { logoutUser } = await import("./services/authService");
                  await logoutUser();
                } catch (e) { console.error("Logout failed", e); }
              },
              style: { width: "100%", padding: "16px", borderRadius: "14px", border: "none", background: "linear-gradient(135deg, #EF4444, #B91C1C)", color: "#fff", fontSize: "15px", fontWeight: 700, cursor: "pointer", boxShadow: "0 4px 12px rgba(239,68,68,0.25)" }
            }, "Logout")
          )
        ) : null
      )
    ) : h("div", {
      className: "airbnb-sidebar",
      style: {
        width: "320px",
        flexShrink: 0,
        display: "flex",
        flexDirection: "column",
        height: "100vh",
        zIndex: 2000,
        position: "relative"
      },
      onClick: function (ev) { ev.stopPropagation(); }
    },
      h("div", { style: { borderBottom: "1px solid var(--border-light)", position: "sticky", top: 0, zIndex: 2, padding: "24px 20px 20px" } },
        h("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" } },
          h("div", null,
            h("div", { style: { fontSize: "24px", fontWeight: 900, color: "var(--text-primary)", letterSpacing: "-0.5px", display: "flex", alignItems: "center", gap: "8px", fontFamily: "'Outfit', sans-serif" } },
              h("div", { style: { width: 32, height: 32, borderRadius: "10px", background: "var(--brand-gradient)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px", boxShadow: "var(--shadow-glow)" } }, "M"),
              "MINSL"
            ),
            h("div", { style: { fontSize: "11px", color: "var(--text-secondary)", marginTop: "6px", fontWeight: 700, letterSpacing: "1px" } }, "OUTDOOR MEDIA"),
            h("div", { style: { fontSize: "10px", color: "var(--text-tertiary)", marginTop: "6px", fontWeight: 700, display: "flex", alignItems: "center", gap: "6px" } },
              h("span", { style: { width: 8, height: 8, borderRadius: "50%", background: "#10B981", boxShadow: "0 0 8px rgba(16, 185, 129, 0.4)" } }),
              "Live · Refreshed " + new Date(lastUpdate).toLocaleTimeString()
            )
          ),
          loginUser && h("div", { style: { display: "flex", alignItems: "center", gap: "10px" } },
            h("button", {
              onClick: function () { setIsDarkMode(function (d) { return !d; }); },
              title: "Toggle " + (isDarkMode ? "Light" : "Dark") + " Mode",
              style: { width: 32, height: 32, borderRadius: "50%", background: "var(--bg-solid)", border: "1px solid var(--border-light)", color: "var(--text-primary)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px", transition: "var(--transition-fast)" }
            }, isDarkMode ? "☀️" : "🌙"),
            h(NotificationBell, { notifications: notifications, onMarkRead: markRead, onClear: clearNotifications }),
            h("div", { style: { width: 40, height: 40, borderRadius: "12px", background: "#f8fafc", border: "1px solid var(--border-light)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", fontWeight: 800, color: "var(--text-primary)", boxShadow: "var(--shadow-sm)" } }, loginUser.avatar)
          )
        ),
        h("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", background: "var(--bg-solid)", padding: "10px 14px", borderRadius: "var(--border-radius-sm)", boxShadow: "0 2px 10px rgba(0,0,0,0.02)" } },
          h("div", { style: { fontSize: "13px", fontWeight: 800, color: "var(--brand-color)", textTransform: "capitalize" } }, role === "customer" ? "Customer Portal" : role + " Portal"),
          h("button", {
            onClick: async function () {
              resetUIState();
              setIsLoggedIn(false);
              setLoginUser(null);
              setRole("admin");
              try {
                const { logoutUser } = await import("./services/authService");
                await logoutUser();
              } catch (e) { console.error("Logout failed", e); }
            },
            style: { padding: "6px 16px", borderRadius: "99px", border: "1px solid rgba(239, 68, 68, 0.3)", background: "#FFF1F2", color: "#E11D48", fontFamily: "inherit", fontSize: "11px", fontWeight: 700, cursor: "pointer", transition: "var(--transition-fast)" },
            onMouseEnter: function (e) { e.currentTarget.style.background = "#FFE4E6"; },
            onMouseLeave: function (e) { e.currentTarget.style.background = "#FFF1F2"; }
          }, "Logout")
        ),
        loginUser && h("div", { style: { marginTop: "16px", padding: "16px", background: "linear-gradient(135deg, var(--bg-solid), var(--bg-muted))", borderRadius: "12px", border: "1px solid var(--border-light)", display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", boxShadow: "0 4px 12px rgba(0,0,0,0.02)" } },
          h("div", { style: { fontSize: "11px", fontWeight: 800, color: "var(--text-tertiary)", textTransform: "uppercase", letterSpacing: "1px" } }, "Welcome back,"),
          h("div", { style: { fontSize: "18px", fontWeight: 900, color: "var(--brand-color)", letterSpacing: "-0.5px" } }, "Hey " + (loginUser.name ? loginUser.name.split(' ')[0] : "there") + " 👋")
        )
      ),
      h("div", { style: { flex: 1, overflowY: "auto", position: "relative" } }, LeftContent)
    ),

    // ── Map area ──────────────────────────────────────────
    h("div", { style: { flex: 1, position: "relative", display: "flex", flexDirection: "column", height: isMobile ? "100vh" : "auto" } },
      // Top search bar
      (!isMobile || mobileTab === "map") && (role === "customer" || role === "admin") && h("div", { 
        className: "glass-panel anim", 
        style: { 
          position: "absolute", 
          top: isMobile ? "calc(10px + var(--safe-top))" : 16, 
          left: 12, 
          right: 12, 
          zIndex: 600, 
          borderRadius: isMobile ? "20px" : "var(--border-radius-md)", 
          padding: isMobile ? "8px 12px" : "10px 16px", 
          display: "flex", 
          gap: "10px", 
          alignItems: "center",
          boxShadow: "var(--shadow-lg)"
        } 
      },
        h("div", { style: { flex: 1, position: "relative" } },
          h("input", { style: { width: "100%", padding: "12px 16px 12px 40px", border: "1px solid var(--border-light)", borderRadius: "var(--border-radius-sm)", fontFamily: "inherit", fontSize: "14px", color: "var(--text-primary)", outline: "none", background: "var(--bg-solid)", boxShadow: "inset 0 2px 4px rgba(0,0,0,0.02)", transition: "var(--transition-fast)" }, placeholder: "Search city, street or coordinates...", value: topQ, onChange: function (ev) { setTopQ(ev.target.value); clearTimeout(topSearchTimer.current); if (!ev.target.value) { setTopSugg([]); return; } topSearchTimer.current = setTimeout(async function () { var r = await geocodeSearch(ev.target.value); setTopSugg(r); }, 400); } }),
          h("div", { style: { position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", fontSize: "16px", pointerEvents: "none" } }, h(PremiumIcon, { name: "search", color: "#64748b" })),
          topSugg.length > 0 && h("div", { style: { position: "absolute", top: "calc(100% + 8px)", left: 0, right: 0, zIndex: 9999, background: "var(--bg-solid)", border: "1px solid var(--border-light)", borderRadius: "var(--border-radius-sm)", boxShadow: "var(--shadow-lg)", overflow: "hidden" } },
            topSugg.map(function (c) { return h("div", { key: c.id, style: { padding: "12px 16px", cursor: "pointer", fontSize: "13px", color: "var(--text-primary)", borderBottom: "1px solid var(--border-light)", transition: "background 0.2s" }, onMouseEnter: function (e) { e.currentTarget.style.background = "var(--bg-main)"; }, onMouseLeave: function (e) { e.currentTarget.style.background = "transparent"; }, onMouseDown: function () { selectCity(c); setTopQ(c.name); setTopSugg([]); } }, h("span", { style: { color: "var(--brand-color)", marginRight: "8px" } }, h(PremiumIcon, { name: "mapPin" })), c.name); })
          )
        ),
        role === "customer" && h("div", { style: { display: "flex", gap: "8px" } },
          BOARD_TYPES.map(function (bt) { var active = filterTypes.includes(bt.type); return h("button", { key: bt.type, onClick: function () { setFilterTypes(function (p) { return active ? p.filter(function (t) { return t !== bt.type; }) : p.concat([bt.type]); }); }, style: { padding: "10px 14px", borderRadius: "var(--border-radius-sm)", border: "1px solid " + (active ? bt.color : "var(--border-light)"), background: active ? bt.color + "1A" : "var(--bg-solid)", color: active ? bt.color : "var(--text-secondary)", fontFamily: "inherit", fontSize: "12px", fontWeight: active ? 800 : 600, cursor: "pointer", whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: "6px", transition: "all 0.2s cubic-bezier(0.2, 0, 0, 1)" }, onMouseEnter: function (e) { if (!active) e.currentTarget.style.background = "var(--bg-main)"; }, onMouseLeave: function (e) { if (!active) e.currentTarget.style.background = "var(--bg-solid)"; } }, h(PremiumIcon, { name: bt.svgName, size: 16 }), bt.label.split(" ")[0]); })
        )
      ),

      // Map
      h("div", { style: { flex: 1, position: "relative" } },
        h(MapContainer, { center: [16.9, 81.5], zoom: 8, maxZoom: 24, style: { height: "100%", width: "100%" } },
          h(TileLayer, { url: "https://{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}", subdomains: ['mt0', 'mt1', 'mt2', 'mt3'], attribution: "© Google Maps", maxZoom: 24, maxNativeZoom: 22 }),
          h(function MapResizer() {
            var map = useMap();
            useEffect(function () {
              var t = setTimeout(function () { map.invalidateSize(); }, 300);
              return function () { clearTimeout(t); };
            }, [map]);
            return null;
          }),
          flyTarget && h(FlyTo, { target: flyTarget, zoom: flyZoom }),
          h(ClickHandler, {
            role: role, routeMode: routeMode, onRoute: onRouteClick,
            onPending: function (ll) {
              if (role === "admin" || role === "vendor")
                setPendingPin({ lat: ll.lat, lng: ll.lng });
            }
          }),
          routeCoords.length > 1 && h(Polyline, { positions: routeCoords, pathOptions: { color: "rgba(37,99,235,0.15)", weight: 16, opacity: 1, lineCap: "round" } }),
          routeCoords.length > 1 && h(Polyline, { positions: routeCoords, pathOptions: { color: "#2563eb", weight: 5, opacity: 0.9, dashArray: "14 7", lineCap: "round", className: "route-line" } }),
          selCity && selCity.lat && selCity.lng && h(Circle, { center: [selCity.lat, selCity.lng], radius: 25000, pathOptions: { color: "#2563eb", fillColor: "#2563eb", fillOpacity: 0.05, weight: 1.5, dashArray: "6 4" } }),
          fromPt && fromPt.lat && fromPt.lng && h(Marker, { position: [fromPt.lat, fromPt.lng], icon: new L.DivIcon({ html: "<div style='width:28px;height:28px;border-radius:50%;background:#22c55e;border:3px solid #fff;box-shadow:0 3px 12px rgba(34,197,94,0.5);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:900;color:#fff;'>A</div>", className: "", iconSize: [28, 28], iconAnchor: [14, 14] }) }),
          toPt && toPt.lat && toPt.lng && h(Marker, { position: [toPt.lat, toPt.lng], icon: new L.DivIcon({ html: "<div style='width:28px;height:28px;border-radius:50%;background:#ef4444;border:3px solid #fff;box-shadow:0 3px 12px rgba(239,68,68,0.5);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:900;color:#fff;'>B</div>", className: "", iconSize: [28, 28], iconAnchor: [14, 14] }) }),
          // ── Pending board approval pin (inside MapContainer) ──
          activePendingBoard && activePendingBoard.lat && activePendingBoard.lng && !isNaN(activePendingBoard.lat) && !isNaN(activePendingBoard.lng) && h(React.Fragment, { key: "pending-pin" },
            h(Circle, { center: [activePendingBoard.lat, activePendingBoard.lng], radius: 800, pathOptions: { color: "#f59e0b", fillColor: "#f59e0b", fillOpacity: 0.15, weight: 3, opacity: 0.9, dashArray: "6 4" } }),
            h(Circle, { center: [activePendingBoard.lat, activePendingBoard.lng], radius: 300, pathOptions: { color: "#f59e0b", fillColor: "#fef3c7", fillOpacity: 0.4, weight: 2, opacity: 1 } }),
            h(Marker, {
              position: [activePendingBoard.lat, activePendingBoard.lng], ref: function (r) { if (r) markerRefs.current["pending_" + activePendingBoard.id] = r; },
              icon: new L.DivIcon({
                html: "<div style='position:relative;width:44px;height:52px;'>"
                  + "<div style='width:42px;height:42px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:linear-gradient(135deg,#d97706,#f59e0b);border:3px solid #fff;box-shadow:0 4px 16px rgba(245,158,11,0.6);display:flex;align-items:center;justify-content:center;'>"
                  + "<span style='transform:rotate(45deg);font-size:18px;'>" + getPremiumSvgString("clock", 18, "#fff", 2.5) + "</span></div>"
                  + "<div style='position:absolute;top:-8px;left:50%;transform:translateX(-50%);background:#ef4444;color:#fff;font-size:9px;font-weight:900;padding:2px 6px;border-radius:99px;white-space:nowrap;border:1.5px solid #fff;box-shadow:0 2px 6px rgba(239,68,68,0.4);'>PENDING</div>"
                  + "</div>",
                className: "", iconSize: [44, 52], iconAnchor: [22, 52], popupAnchor: [0, -54]
              })
            },
              h(Popup, { autoClose: false, closeOnClick: false },
                h("div", { style: { fontFamily: "'Inter',system-ui,sans-serif", padding: "12px 14px", minWidth: "200px" } },
                  (function () {
                    var bt3 = BOARD_TYPES.find(function (t) { return t.type === activePendingBoard.type; }) || BOARD_TYPES[0];
                    return h("div", null,
                      h("div", { style: { height: "3px", background: "linear-gradient(90deg,#d97706,#f59e0b)", borderRadius: "99px", marginBottom: "10px" } }),
                      h("div", { style: { display: "inline-block", background: "#fff7ed", border: "1.5px solid #fed7aa", borderRadius: "6px", padding: "2px 8px", fontSize: "9px", fontWeight: 900, color: "#d97706", fontFamily: "monospace", letterSpacing: "1px", marginBottom: "8px" } }, activePendingBoard.boardNo || "PENDING"),
                      h("div", { style: { fontSize: "13px", fontWeight: 800, color: "#0f172a", marginBottom: "4px" } }, activePendingBoard.label || bt3.label),
                      h("div", { style: { display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: "8px" } },
                        h("span", { style: { fontSize: "10px", fontWeight: 700, color: bt3.color, background: bt3.color + "15", padding: "2px 8px", borderRadius: "99px" } }, bt3.icon + " " + bt3.label),
                        activePendingBoard.subtype && h("span", { style: { fontSize: "10px", color: "#64748b", background: "#f1f5f9", padding: "2px 8px", borderRadius: "99px" } }, activePendingBoard.subtype),
                        activePendingBoard.city && h("span", { style: { fontSize: "10px", color: "#64748b" } }, activePendingBoard.city)
                      ),
                      h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px", marginBottom: "8px" } },
                        [{ l: "Size", v: activePendingBoard.width && activePendingBoard.height ? activePendingBoard.width + "×" + activePendingBoard.height + " ft" : "--" }, { l: "Price", v: activePendingBoard.price > 0 ? "Rs." + activePendingBoard.price.toLocaleString() : "TBD" }, { l: "Reach", v: (activePendingBoard.reach || 0) >= 1000 ? Math.round((activePendingBoard.reach || 0) / 1000) + "K/day" : (activePendingBoard.reach || 0) > 0 ? (activePendingBoard.reach) + "/day" : "--" }, { l: "Vendor", v: activePendingBoard.vendorName || "Vendor" }].map(function (s) {
                          return h("div", { key: s.l, style: { background: "#f8fafc", borderRadius: "7px", padding: "6px 8px" } },
                            h("div", { style: { fontSize: "8px", color: "#94a3b8", fontWeight: 700, textTransform: "uppercase", marginBottom: "2px" } }, s.l),
                            h("div", { style: { fontSize: "11px", fontWeight: 700, color: "#0f172a", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, s.v)
                          );
                        })
                      ),
                      h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px" } },
                        h("button", { onClick: function () { approveBoard(activePendingBoard.id); setActivePendingBoard(null); }, style: { padding: "8px", borderRadius: "8px", border: "none", background: "#059669", color: "#fff", fontFamily: "inherit", fontSize: "11px", fontWeight: 700, cursor: "pointer" } }, "✓ Approve"),
                        h("button", { onClick: function () { rejectBoard(activePendingBoard.id); setActivePendingBoard(null); }, style: { padding: "8px", borderRadius: "8px", border: "1px solid #fecdd3", background: "#fff1f2", color: "#dc2626", fontFamily: "inherit", fontSize: "11px", fontWeight: 700, cursor: "pointer" } }, "✕ Reject")
                      )
                    );
                  })()
                )
              )
            )
          ),

          // ── Active inquiry: pulse rings + numbered markers (inside MapContainer) ──
          activeInquiry && (activeInquiry.boards || []).map(function (b, bi) {
            var liveM = markers.find(function (m) { return m.id === b.id; });
            var bLat = b.lat && b.lat !== 0 ? b.lat : (liveM ? liveM.lat : 0);
            var bLng = b.lng && b.lng !== 0 ? b.lng : (liveM ? liveM.lng : 0);
            if (!bLat || !bLng || isNaN(bLat) || isNaN(bLng)) return null;
            var bLabel = b.label || (liveM && liveM.label) || "";
            var bCity = b.city || (liveM && liveM.city) || "";
            var bPrice = b.price || (liveM && liveM.price) || 0;
            var bSize = b.size || (liveM && liveM.width && liveM.height ? liveM.width + "×" + liveM.height + " ft" : "");
            var bObj = Object.assign({}, b, { lat: bLat, lng: bLng, label: bLabel, city: bCity, price: bPrice, size: bSize });
            return h(React.Fragment, { key: "inq-" + bi },
              h(Circle, { center: [bLat, bLng], radius: 600, pathOptions: { color: "#7c3aed", fillColor: "#7c3aed", fillOpacity: 0.18, weight: 3, opacity: 0.9, dashArray: "6 4" } }),
              h(Marker, {
                position: [bLat, bLng], icon: new L.DivIcon({
                  html: "<div style='width:30px;height:30px;border-radius:50%;background:linear-gradient(135deg,#5b21b6,#7c3aed);border:3px solid #fff;box-shadow:0 4px 14px rgba(124,58,237,0.6);display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:900;color:#fff;'>" + (bi + 1) + "</div>",
                  className: "", iconSize: [30, 30], iconAnchor: [15, 15]
                })
              },
                h(Popup, { autoClose: false, closeOnClick: false },
                  h("div", { style: { fontFamily: "'Inter',system-ui,sans-serif", padding: "10px 12px", minWidth: "180px" } },
                    h("div", { style: { display: "flex", alignItems: "center", gap: "7px", marginBottom: "6px" } },
                      h("div", { style: { width: 22, height: 22, borderRadius: "50%", background: "linear-gradient(135deg,#5b21b6,#7c3aed)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "11px", fontWeight: 900, color: "#fff", flexShrink: 0 } }, (bi + 1) + ""),
                      h("div", { style: { fontSize: "12px", fontWeight: 800, color: "#0f172a" } }, bObj.label || (BOARD_TYPES.find(function (t) { return t.type === bObj.type; }) || BOARD_TYPES[0]).label)
                    ),
                    h("div", { style: { fontSize: "11px", color: "#64748b", marginBottom: "4px" } }, bObj.city || ""),
                    (function () {
                      var vn = bObj.vendorName || (markers.find(function (m) { return m.id === bObj.id; }) && markers.find(function (m) { return m.id === bObj.id; }).vendorName) || "";
                      if (!vn) return null;
                      return h("div", { style: { fontSize: "10px", fontWeight: 700, color: "#0284c7", background: "#f0f9ff", borderRadius: "5px", padding: "2px 7px", marginBottom: "4px", display: "inline-block" } }, "Vendor: " + vn);
                    })(),
                    h("div", { style: { display: "flex", gap: "6px", flexWrap: "wrap" } },
                      bObj.price > 0 && h("span", { style: { fontSize: "11px", fontWeight: 700, color: "#059669" } }, "Rs." + bObj.price.toLocaleString() + "/mo"),
                      bObj.size && h("span", { style: { fontSize: "10px", color: "#94a3b8" } }, bObj.size)
                    ),
                    h("div", { style: { marginTop: "6px", fontSize: "10px", fontWeight: 700, color: "#7c3aed" } }, "Requested by: " + activeInquiry.name)
                  )
                )
              )
            );
          }),

          // Traffic circles
          filteredForMap.map(function (m) {
            var tc = liveTraffic[m.id] || "Medium";
            var tColor = { "Medium": "#f59e0b", "High": "#f97316", "Very High": "#ef4444" }[tc] || "#f59e0b";
            var tRadius = { "Medium": 400, "High": 650, "Very High": 900 }[tc] || 400;
            if (!m.lat || !m.lng || isNaN(m.lat) || isNaN(m.lng)) return null;
            return h(Circle, { key: "tc-" + m.id, center: [m.lat, m.lng], radius: tRadius, pathOptions: { color: tColor, fillColor: tColor, fillOpacity: 0.07, weight: 1, opacity: 0.25, dashArray: "4 4" } });
          }),
          // Board markers
          filteredForMap.map(function (m) {
            var bt = BOARD_TYPES.find(function (t) { return t.type === m.type; }) || BOARD_TYPES[0];
            var isSel = !!selBoards.find(function (b) { return b.id === m.id; });
            
            // Airbnb concept: Highlight if in selCity or part of activeInquiry
            var isInCity = selCity ? (m.city === selCity.name || dkm(selCity.lat, selCity.lng, m.lat, m.lng) <= 25) : false;
            var isInInquiry = activeInquiry ? (activeInquiry.boards || []).some(function(b) { return b.id === m.id; }) : false;
            var isHighlighted = isInCity || isInInquiry;

            var tc = liveTraffic[m.id] || "Medium";
            var tColor = { "Medium": "#f59e0b", "High": "#f97316", "Very High": "#ef4444" }[tc] || bt.color;
            var pinColor = isSel ? bt.color : tColor;
            
            // Build icon with highlight effect
            var markerIcon = new L.DivIcon({
              html: "<div class='animate-v3' style='position:relative;width:48px;height:64px;display:flex;flex-direction:column;align-items:center;'>" +
                (isSel || isHighlighted ? "<div style='position:absolute;bottom:0;left:50%;transform:translateX(-50%) rotateX(60deg);width:44px;height:44px;border-radius:50%;border:4px solid " + (isSel ? bt.color : "var(--brand-accent)") + (isHighlighted ? "88" : "44") + ";animation:pulse 1.5s infinite;'></div>" : "") +
                "<div style='position:absolute;bottom:0;left:50%;transform:translateX(-50%) rotateX(60deg);width:26px;height:26px;border-radius:50%;background:rgba(0,0,0,0.4);filter:blur(4px);z-index:-1;'></div>" +
                "<div style='position:absolute;bottom:6px;left:50%;transform:translateX(-50%);width:12px;height:4px;border-radius:50%;background:var(--text-secondary);box-shadow:0 1px 3px rgba(0,0,0,0.3);'></div>" +
                "<div style='position:absolute;bottom:8px;left:50%;transform:translateX(-50%);width:3px;height:24px;background:linear-gradient(to right, #64748b, #cbd5e1, #475569);'></div>" +
                "<div style='position:absolute;top:2px;left:50%;transform:translateX(-50%);width:48px;height:34px;background:linear-gradient(135deg, " + (isHighlighted ? "var(--brand-accent)" : pinColor) + ", #0f172a);border-radius:10px;border:2px solid " + (isHighlighted ? "#fff" : "rgba(255,255,255,0.8)") + ";box-shadow:var(--glass-shadow);display:flex;align-items:center;justify-content:center;overflow:hidden;transform:" + (isHighlighted ? "scale(1.1)" : "scale(1)") + ";transition:var(--transition-normal);'>" +
                "<div style='position:absolute;top:0;left:0;width:100%;height:50%;background:linear-gradient(to bottom, rgba(255,255,255,0.2), transparent);'></div>" +
                "<div style='filter:drop-shadow(0 2px 4px rgba(0,0,0,0.3));z-index:1;display:flex;'>" + getPremiumSvgString(bt.svgName, 18, "#fff", 2.2) + "</div></div>" +
                "<div style='position:absolute;top:0;right:0;width:14px;height:14px;border-radius:50%;background:" + tColor + ";border:2.5px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.3);z-index:2;'></div>" +
                "</div>",
              className: "", iconSize: [48, 64], iconAnchor: [24, 64], popupAnchor: [0, -64]
            });
            if (!m.lat || !m.lng || isNaN(m.lat) || isNaN(m.lng)) return null;
            return h(Marker, { key: m.id, position: [m.lat, m.lng], icon: markerIcon, ref: function (r) { if (r) markerRefs.current[m.id] = r; } },
              h(Popup, { autoClose: false, closeOnClick: false }, makePopupContent(m))
            );
          })
        ),
        // ── Active inquiry banner (regular div, outside MapContainer) ──
        activeInquiry && h("div", { style: { position: "absolute", top: 8, left: "50%", transform: "translateX(-50%)", zIndex: 900, background: "linear-gradient(135deg,#5b21b6,#7c3aed)", borderRadius: "12px", padding: "8px 16px", boxShadow: "0 4px 20px rgba(124,58,237,0.4)", display: "flex", gap: "12px", alignItems: "center", pointerEvents: "none", whiteSpace: "nowrap" } },
          h("div", { style: { width: 8, height: 8, borderRadius: "50%", background: "#a78bfa", boxShadow: "0 0 8px #a78bfa", flexShrink: 0 } }),
          h("div", { style: { fontSize: "12px", fontWeight: 700, color: "#fff" } }, "Showing " + ((activeInquiry.boards || []).length) + " boards for " + activeInquiry.name),
          h("div", { style: { fontSize: "11px", color: "rgba(255,255,255,0.6)" } }, "— click header to clear")
        ),

        h("div", { className: "glass-v3", style: { position: "absolute", bottom: "32px", left: "50%", transform: "translateX(-50%)", zIndex: 1000, borderRadius: "99px", padding: "6px 20px", display: "flex", gap: "12px", alignItems: "center", border: "1px solid rgba(255,255,255,0.15)" } },
          h("div", { style: { fontSize: "10px", fontWeight: "900", color: "var(--text-tertiary)", textTransform: "uppercase", letterSpacing: "1px" } }, "Traffic"),
          [["Medium", "#f59e0b"], ["High", "#f97316"], ["Very High", "#ef4444"]].map(function (v) {
            var active = filterTraffic.length === 0 || filterTraffic.includes(v[0]);
            return h("div", { key: v[0], onClick: function() { setFilterTraffic(function(p) { return p.includes(v[0]) ? p.filter(function(x) { return x !== v[0]; }) : p.concat(v[0]); }); }, style: { display: "flex", alignItems: "center", gap: "6px", cursor: "pointer", opacity: active ? 1 : 0.3, padding: "6px 10px", background: active ? "rgba(255,255,255,0.06)" : "transparent", borderRadius: "99px", transition: "0.2s", border: active ? "1px solid rgba(255,255,255,0.1)" : "1px solid transparent" } }, h("div", { style: { width: 10, height: 10, borderRadius: "50%", background: v[1], boxShadow: active ? "0 0 10px " + v[1] : "none" } }), h("span", { style: { fontSize: "11px", fontWeight: "700", color: "var(--text-primary)" } }, v[0]));
          })
        ),
        // Route loading overlay
        routeLoading && h("div", { style: { position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", zIndex: 900, background: "rgba(255,255,255,0.95)", borderRadius: "14px", padding: "16px 24px", boxShadow: "0 8px 30px rgba(0,0,0,0.15)", display: "flex", gap: "12px", alignItems: "center" } },
          h("div", { style: { width: 20, height: 20, border: "3px solid #e2e8f0", borderTop: "3px solid #2563eb", borderRadius: "50%", animation: "spin 0.8s linear infinite" } }),
          h("div", { style: { fontSize: "13px", fontWeight: 600, color: "#0f172a" } }, "Finding route…")
        )
      )
    ),

    // ── Comparison ──
    compareBoards.length > 0 && h("div", {
      style: { position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)", zIndex: 1200, display: "flex", gap: "10px", alignItems: "center", background: "var(--bg-surface)", backdropFilter: "blur(20px)", padding: "10px 16px", borderRadius: "99px", boxShadow: "var(--shadow-lg)", border: "1px solid var(--border-light)", animation: "fadeInUp 0.3s ease-out forwards" }
    },
      h("div", { style: { fontSize: "14px", fontWeight: 800, color: "var(--text-primary)", whiteSpace: "nowrap" } }, compareBoards.length + " Boards Selected"),
      h("button", { onClick: function () { setShowComparison(true); }, style: { padding: "8px 16px", borderRadius: "99px", border: "none", background: "var(--brand-gradient)", color: "#fff", cursor: "pointer", fontWeight: 700, whiteSpace: "nowrap" } }, "View Comparison"),
      h("button", { onClick: function () { setCompareBoards([]); }, style: { padding: "8px", borderRadius: "50%", border: "none", background: "rgba(226, 232, 240, 0.4)", color: "var(--text-secondary)", cursor: "pointer", width: 32, height: 32, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 } }, "×")
    ),

    showComparison && compareBoards.length > 0 && h(ComparisonModal, {
      boards: compareBoards,
      onClose: function () { setShowComparison(false); },
      onRemove: function (id) { setCompareBoards(function (p) { return p.filter(function (b) { return b.id !== id; }); }); }
    }),

    // ── Right sidebar (Admin Portal) ──────────────────────
    h("div", {
      className: "airbnb-sidebar right-portal glass-v3 " + (isMobile && rightTab === "inventory" ? "transparent-overlay" : ""),
      style: {
        width: isMobile ? "calc(100% - 24px)" : "360px",
        margin: isMobile ? "0 12px 12px" : "12px",
        position: isMobile ? "fixed" : "relative",
        right: 0, top: isMobile ? "auto" : 0, bottom: isMobile ? "76px" : 0, flexShrink: 0,
        borderRadius: "var(--radius-md)",
        display: isMobile ? "none" : "flex",
        flexDirection: "column", height: isMobile ? "auto" : "calc(100vh - 24px)",
        zIndex: 1001, overflow: "hidden",
        transition: "width 0.4s var(--ease-elastic)",
        border: "1px solid var(--glass-border)"
      },
      onClick: function (ev) { ev.stopPropagation(); }
    },
      RightContent
    ),

    // ── Modals ────────────────────────────────────────────
    showSimulator && h(SimulatorModal, { boards: selBoards, days: 30, weatherImpact: weather.impact, onClose: function () { setShowSimulator(false); }, onRemove: function (id) { setSelBoards(function (p) { return p.filter(function (b) { return b.id !== id; }); }); } }),

    showEnquiry && h(EnquiryModal, { 
      board: enquiryBoard, 
      boards: enquiryBoard ? null : selBoards, 
      initialStartDate: enquiryDates.start,
      initialEndDate: enquiryDates.end,
      onSubmit: addEnquiry, 
      loginUserEmail: (loginUser && loginUser.email) || "", 
      loginUserName: (loginUser && loginUser.name) || "", 
      onClose: function () { setShowEnquiry(false); setEnquiryBoard(null); pushNotif("Enquiry Sent", "Your enquiry has been submitted."); } 
    }),
    invoiceBooking && h(InvoiceModal, { booking: invoiceBooking, globalSettings: globalSettings, onClose: function () { setInvoiceBooking(null); } }),

    // Vendor add-board modal when map is clicked on vendor role
    // ── Add Pin confirmation popup (admin + vendor) ──────
    pendingPin && h("div", { style: { position: "fixed", inset: 0, zIndex: 3000, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.35)", backdropFilter: "blur(2px)" }, onClick: function () { setPendingPin(null); } },
      h("div", { style: { background: "#fff", borderRadius: "20px", padding: "24px 28px", maxWidth: "340px", width: "90%", boxShadow: "0 20px 60px rgba(0,0,0,0.25)", border: "1px solid #e2e8f0" }, onClick: function (e) { e.stopPropagation(); } },
        // Icon
        h("div", { style: { width: 52, height: 52, borderRadius: "14px", background: role === "admin" ? "linear-gradient(135deg,#1e40af,#3b82f6)" : "linear-gradient(135deg,#7c3aed,#a855f7)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "24px", margin: "0 auto 14px" } }, h(PremiumIcon, { name: "mapPin" })),
        h("div", { style: { textAlign: "center", marginBottom: "16px" } },
          h("div", { style: { fontSize: "16px", fontWeight: 800, color: "#0f172a", marginBottom: "6px" } }, role === "admin" ? "Add New Board Pin?" : "Submit New Board?"),
          h("div", { style: { fontSize: "12px", color: "#64748b", marginBottom: "4px" } }, "Location selected:"),
          h("div", { style: { fontSize: "12px", fontWeight: 700, color: "#2563eb", fontFamily: "monospace", background: "#eff6ff", padding: "4px 12px", borderRadius: "7px", display: "inline-block" } },
            pendingPin.lat.toFixed(5) + " , " + pendingPin.lng.toFixed(5)
          )
        ),
        h("div", { style: { display: "flex", flexDirection: "column", gap: "8px" } },
          // Confirm button
          h("button", {
            onClick: function () {
              if (role === "admin") {
                addPin({ lat: pendingPin.lat, lng: pendingPin.lng });
                setPendingPin(null);
              } else {
                setVendorDraftCoords({ lat: pendingPin.lat, lng: pendingPin.lng });
                setLeftTab("addboard");
                setPendingPin(null);
              }
            },
            style: { width: "100%", padding: "12px", borderRadius: "11px", border: "none", background: role === "admin" ? "linear-gradient(135deg,#1e40af,#2563eb)" : "linear-gradient(135deg,#7c3aed,#a855f7)", color: "#fff", fontFamily: "inherit", fontSize: "13px", fontWeight: 700, cursor: "pointer", boxShadow: role === "admin" ? "0 4px 14px rgba(37,99,235,0.35)" : "0 4px 14px rgba(124,58,237,0.35)" }
          }, role === "admin" ? "✓ Yes, Add Pin Here" : "✓ Yes, Add Board Here"),
          // Cancel button
          h("button", {
            onClick: function () { setPendingPin(null); },
            style: { width: "100%", padding: "11px", borderRadius: "11px", border: "1.5px solid #e2e8f0", background: "#f8fafc", color: "#64748b", fontFamily: "inherit", fontSize: "13px", fontWeight: 600, cursor: "pointer" }
          }, "✕ Cancel")
        )
      )
    ),

    // Campaign bottom bar (customer + vendor)
    (role === "customer" || role === "vendor") && selBoards.length > 0 && h(CampaignPanel, { boards: selBoards, role: role, rightOffset: listMaximized && (rightTab === "inventory" || rightTab === "route") ? "50vw" : "248px", onSimulate: function () { setShowSimulator(true); }, onBook: function (name, days) { bookCampaign(name, days); }, onEnquire: function (name, days, dates) { setEnquiryDates(dates || { start: "", end: "" }); setShowEnquiry(true); setEnquiryBoard(null); }, onClear: function () { setSelBoards([]); } }),

    // ── Image lightbox modal ──────────────────────────────
    lightbox && h(React.Fragment, null,
      h("div", {
        style: { position: "fixed", inset: 0, zIndex: 5000, background: "rgba(0,0,0,0.93)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", cursor: "zoom-out" },
        onClick: function () { setLightbox(null); },
        ref: function (el) {
          if (el) {
            var handler = function (e) { if (e.key === "Escape") setLightbox(null); };
            document.addEventListener("keydown", handler);
            el._kh = handler;
          } else if (el && el._kh) { document.removeEventListener("keydown", el._kh); }
        }
      },
        // Close ×
        h("button", {
          onClick: function (e) { e.stopPropagation(); setLightbox(null); },
          style: { position: "fixed", top: 16, right: 16, width: 44, height: 44, borderRadius: "50%", background: "rgba(255,255,255,0.15)", border: "2px solid rgba(255,255,255,0.3)", color: "#fff", fontSize: "22px", fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 5002, backdropFilter: "blur(4px)" }
        }, "×"),
        // Image + info box — stop propagation so clicking here doesn't close
        h("div", { style: { display: "flex", flexDirection: "column", alignItems: "center", maxWidth: "92vw" }, onClick: function (e) { e.stopPropagation(); } },
          h("img", {
            src: lightbox.ad,
            style: { maxWidth: "88vw", maxHeight: "68vh", objectFit: "contain", borderRadius: "14px", boxShadow: "0 24px 80px rgba(0,0,0,0.7)", display: "block", cursor: "default" },
            alt: "board"
          }),
          // Info bar
          h("div", { style: { marginTop: "14px", background: "rgba(255,255,255,0.08)", borderRadius: "14px", padding: "14px 20px", border: "1px solid rgba(255,255,255,0.15)", backdropFilter: "blur(10px)", width: "100%" } },
            (function () {
              var bt2 = BOARD_TYPES.find(function (t) { return t.type === lightbox.type; }) || BOARD_TYPES[0];
              var av2 = AVAILABILITY[lightbox.availability || "available"];
              var shortId2 = lightbox.boardNo || ("MDR" + String(lightbox.id).slice(-4));
              return h("div", { style: { display: "flex", gap: "14px", alignItems: "center", flexWrap: "wrap", justifyContent: "center" } },
                // ID + type
                h("div", { style: { display: "flex", alignItems: "center", gap: "8px" } },
                  h("span", { style: { fontSize: "22px" } }, bt2.icon),
                  h("div", null,
                    h("div", { style: { fontSize: "9px", fontWeight: 900, color: bt2.color, fontFamily: "monospace", letterSpacing: "1.5px", background: bt2.color + "25", padding: "2px 8px", borderRadius: "5px", marginBottom: "3px" } }, shortId2),
                    h("div", { style: { fontSize: "15px", fontWeight: 800, color: "#fff", maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, lightbox.label || bt2.label)
                  )
                ),
                // City + size
                (lightbox.city || lightbox.width) && h("div", { style: { fontSize: "12px", color: "rgba(255,255,255,0.55)" } },
                  [(lightbox.city || ""), (lightbox.width && lightbox.height ? lightbox.width + "×" + lightbox.height + " ft" : "")].filter(Boolean).join(" · ")
                ),
                // Availability
                h("div", { style: { display: "inline-flex", alignItems: "center", gap: "5px", padding: "5px 12px", borderRadius: "99px", background: av2.bg, border: "1px solid " + av2.border } },
                  h("div", { style: { width: 7, height: 7, borderRadius: "50%", background: av2.dot, boxShadow: "0 0 6px " + av2.dot } }),
                  h("span", { style: { fontSize: "11px", fontWeight: 700, color: av2.color } }, av2.label)
                ),
                // Price
                h("div", { style: { textAlign: "center" } },
                  h("div", { style: { fontSize: "9px", color: "rgba(255,255,255,0.4)", textTransform: "uppercase", letterSpacing: "0.8px" } }, "Price /mo"),
                  h("div", { style: { fontSize: "18px", fontWeight: 900, color: "#34d399" } }, lightbox.price > 0 ? "Rs. " + lightbox.price.toLocaleString() : "On Request")
                ),
                // Reach
                (lightbox.reach || 0) > 0 && h("div", { style: { textAlign: "center" } },
                  h("div", { style: { fontSize: "9px", color: "rgba(255,255,255,0.4)", textTransform: "uppercase", letterSpacing: "0.8px" } }, "Daily Reach"),
                  h("div", { style: { fontSize: "18px", fontWeight: 900, color: "#60a5fa" } }, (lightbox.reach >= 1000 ? Math.round(lightbox.reach / 1000) + "K" : lightbox.reach) + "/day")
                ),
                // Customer action buttons
                role === "customer" && h("div", { style: { display: "flex", gap: "8px" } },
                  (lightbox.availability || "available") === "available" && h("button", {
                    onClick: function () { toggleSelect(lightbox); setLightbox(null); },
                    style: { padding: "9px 18px", borderRadius: "9px", border: "none", background: bt2.color, color: "#fff", fontFamily: "inherit", fontSize: "13px", fontWeight: 700, cursor: "pointer" }
                  }, selBoards.find(function (b) { return b.id === lightbox.id; }) ? "✓ Remove from Campaign" : "+ Add to Campaign"),
                  h("button", {
                    onClick: function () { setEnquiryBoard(lightbox); setShowEnquiry(true); setLightbox(null); },
                    style: { padding: "9px 18px", borderRadius: "9px", border: "1.5px solid rgba(255,255,255,0.4)", background: "rgba(255,255,255,0.1)", color: "#fff", fontFamily: "inherit", fontSize: "13px", fontWeight: 700, cursor: "pointer" }
                  }, "Send Enquiry")
                )
              );
            })()
          ),
          h("div", { style: { marginTop: "8px", fontSize: "11px", color: "rgba(255,255,255,0.25)" } }, "Click outside image or press Esc to close")
        )
      )
    ),
    // Book success toast
    bookSuccess && h("div", { style: { position: "fixed", top: 24, left: "50%", transform: "translateX(-50%)", zIndex: 4000, background: "#059669", color: "#fff", borderRadius: "12px", padding: "14px 28px", fontSize: "14px", fontWeight: 700, boxShadow: "0 8px 30px rgba(5,150,105,0.4)", display: "flex", gap: "10px", alignItems: "center" } }, h("div", { style: { display: "flex", alignItems: "center", gap: "6px" } }, h(PremiumIcon, { name: "check", size: 16 }), "Campaign submitted! Admin will review shortly.")),
    
    isProcessingGeo && h("div", { style: { position: "fixed", inset: 0, background: "rgba(15, 23, 42, 0.75)", backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)", zIndex: 9999, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" } }, 
      h("div", { style: { background: "#fff", padding: "32px 48px", borderRadius: "24px", display: "flex", flexDirection: "column", alignItems: "center", boxShadow: "0 24px 60px rgba(0,0,0,0.4)" } },
        h("div", { style: { width: 48, height: 48, border: "4px solid #e2e8f0", borderTop: "4px solid #4F46E5", borderRadius: "50%", marginBottom: "20px", animation: "spin 1s linear infinite" } }),
        h("div", { style: { fontSize: "18px", fontWeight: 900, color: "var(--text-primary)", marginBottom: "8px" } }, "Analyzing Image"),
        h("div", { style: { fontSize: "13px", color: "var(--text-secondary)", fontWeight: 500, textAlign: "center", maxWidth: "250px" } }, "Extracting GPS metadata and performing AI text recognition. This may take a moment.")
      )
    ),

    payInq && h(CustomerPaymentModal, { inquiry: payInq, loginUser: loginUser, globalSettings: globalSettings, onClose: function () { setPayInq(null); } }),
    
    // Global Toast Notification
    toast && h("div", { 
      style: { 
        position: "fixed", 
        bottom: isMobile ? 100 : 30, 
        left: "50%", 
        transform: "translateX(-50%)", 
        zIndex: 10000, 
        background: toast.type === "error" ? "#EF4444" : toast.type === "success" ? "#10B981" : "#1E293B", 
        color: "#fff", 
        padding: "12px 20px", 
        borderRadius: "16px", 
        fontSize: "13px", 
        fontWeight: 700, 
        boxShadow: "0 10px 25px rgba(0,0,0,0.2)",
        display: "flex",
        alignItems: "center",
        gap: "10px",
        animation: "fadeIn 0.3s ease"
      } 
    }, 
      h(PremiumIcon, { name: toast.type === "error" ? "x" : toast.type === "success" ? "check" : "bell", size: 16 }),
      toast.msg
    )
  )
);
}

// ─── MOBILE: NAVIGATION BAR ───────────────────────────────────────────────────
function MobileNavBar(p) {
  var items = [
    { id: "map", label: "Explore", icon: h(IoHomeOutline), from: '#a955ff', to: '#ea51ff' },
    { id: "boards", label: "Invent", icon: h(IoVideocamOutline), from: '#56CCF2', to: '#2F80ED' },
    { id: "enquiries", label: "Leads", icon: h(IoShareSocialOutline), from: '#80FF72', to: '#7EE8FA' },
    { id: "menu", label: "Profile", icon: h(IoHeartOutline), from: '#ffa9c6', to: '#f434e2' }
  ];

  return h("div", { 
    className: "mobile-nav-wrapper",
    style: { position: "fixed", bottom: 0, left: 0, right: 0, height: "100px", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 2000, pointerEvents: "none" } 
  },
    h("ul", { 
      className: "flex gap-4 p-0 m-0 list-none",
      style: { pointerEvents: "auto" }
    },
      items.map(function (item) {
        var active = p.activeTab === item.id;
        return h("li", {
          key: item.id,
          onClick: function () { p.setTab(item.id); },
          style: { '--gradient-from': item.from, '--gradient-to': item.to },
          className: "relative w-[50px] h-[50px] bg-white shadow-lg rounded-full flex items-center justify-center transition-all duration-500 hover:w-[140px] group cursor-pointer" + (active ? " active-nexus" : "")
        },
          h("span", { className: "absolute inset-0 rounded-full bg-[linear-gradient(45deg,var(--gradient-from),var(--gradient-to))] opacity-0 transition-opacity duration-500 group-hover:opacity-100" + (active ? " opacity-100" : "") }),
          h("span", { className: "absolute top-[10px] inset-x-0 h-full rounded-full bg-[linear-gradient(45deg,var(--gradient-from),var(--gradient-to))] blur-[15px] opacity-0 -z-10 transition-opacity duration-500 group-hover:opacity-50" + (active ? " opacity-40" : "") }),
          h("span", { className: "relative z-10 transition-transform duration-500 group-hover:scale-0 " + (active ? " scale-0" : "") },
            h("span", { className: "text-xl text-gray-500 flex items-center" }, item.icon)
          ),
          h("span", { className: "absolute text-white uppercase tracking-wide text-[10px] font-black transition-transform duration-500 scale-0 group-hover:scale-100 " + (active ? " scale-100" : "") },
            item.label
          )
        );
      })
    )
  );
}
