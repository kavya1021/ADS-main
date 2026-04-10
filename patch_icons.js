const fs = require('fs');
let content = fs.readFileSync('src/App.js', 'utf8');

const iconsCode = `
const ICONS = {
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
  layoutDashboard: '<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'
};

function PremiumIcon({ name, size = 16, color = "currentColor", strokeWidth = 2, style = {} }) {
  if (!ICONS[name]) return null;
  return h("svg", { 
    xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", 
    fill: "none", stroke: color, strokeWidth: strokeWidth, strokeLinecap: "round", strokeLinejoin: "round",
    style: style,
    dangerouslySetInnerHTML: { __html: ICONS[name] }
  });
}
`;

if (!content.includes('function PremiumIcon')) {
  // Insert at line 31
  content = content.replace('L.Marker.prototype.options.icon = L.icon({ iconUrl: icon, shadowUrl: shadow });', 'L.Marker.prototype.options.icon = L.icon({ iconUrl: icon, shadowUrl: shadow });\n\n' + iconsCode);
}

// Complex String + Emoji Replacements
content = content.replace(/"📍 (.*?)"/g, 'h("div", {style:{display:"flex",alignItems:"center",gap:"4px"}}, h(PremiumIcon, {name:"mapPin", size:16}), "$1")');
content = content.replace(/"✉️ (.*?)"/g, 'h("div", {style:{display:"flex",alignItems:"center",gap:"6px"}}, h(PremiumIcon, {name:"mail", size:18}), "$1")');
content = content.replace(/"🖨️ (.*?)"/g, 'h("div", {style:{display:"flex",alignItems:"center",gap:"6px"}}, h(PremiumIcon, {name:"print", size:18}), "$1")');
content = content.replace(/"🗑️ (.*?)"/g, 'h("div", {style:{display:"flex",alignItems:"center",gap:"6px"}}, h(PremiumIcon, {name:"trash", size:18}), "$1")');
content = content.replace(/"📄 (.*?)"/g, 'h("div", {style:{display:"flex",alignItems:"center",gap:"6px"}}, h(PremiumIcon, {name:"file", size:18}), "$1")');
content = content.replace(/"🔍 (.*?)"/g, 'h("div", {style:{display:"flex",alignItems:"center",gap:"6px"}}, h(PremiumIcon, {name:"search", size:16}), "$1")');
content = content.replace(/"✅ (.*?)"/g, 'h("div", {style:{display:"flex",alignItems:"center",gap:"6px"}}, h(PremiumIcon, {name:"check", size:16}), "$1")');
content = content.replace(/"✨ (.*?)"/g, 'h("div", {style:{display:"flex",alignItems:"center",gap:"6px"}}, h(PremiumIcon, {name:"sparkle", size:18}), "$1")');
content = content.replace(/"📋 (.*?)"/g, 'h("div", {style:{display:"flex",alignItems:"center",gap:"4px"}}, h(PremiumIcon, {name:"clipboard", size:14}), "$1")');

// Simple Emoji Replacements
const replacements = [
  { p: /"📍"/g, r: 'h(PremiumIcon, {name: "mapPin"})' },
  { p: /"✉️"/g, r: 'h(PremiumIcon, {name: "mail"})' },
  { p: /"🖨️"/g, r: 'h(PremiumIcon, {name: "print"})' },
  { p: /"🗑️"/g, r: 'h(PremiumIcon, {name: "trash"})' },
  { p: /"📄"/g, r: 'h(PremiumIcon, {name: "file"})' },
  { p: /"🔍"/g, r: 'h(PremiumIcon, {name: "search", color: "#64748b" })' },
  { p: /"🔔"/g, r: 'h(PremiumIcon, {name: "bell", size: 20})' },
  { p: /"✨"/g, r: 'h(PremiumIcon, {name: "sparkle"})' },
  { p: /"✅"/g, r: 'h(PremiumIcon, {name: "check"})' },
  { p: /"⏳"/g, r: 'h(PremiumIcon, {name: "clock"})' },
  { p: /"📋"/g, r: 'h(PremiumIcon, {name: "clipboard"})' },
];

replacements.forEach(x => {
  content = content.replace(x.p, x.r);
});

fs.writeFileSync('src/App.js', content, 'utf8');
console.log('Icons patched!');
