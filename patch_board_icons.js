const fs = require('fs');
let content = fs.readFileSync('src/App.js', 'utf8');

// Replace textual board icons with premium SVG equivalents
content = content.replace(/icon: "BB"/g, 'icon: h(PremiumIcon, {name: "layoutDashboard", size: 18, color: "currentColor"})');
content = content.replace(/icon: "DS"/g, 'icon: h(PremiumIcon, {name: "layoutDashboard", size: 18, color: "currentColor"})');
content = content.replace(/icon: "BU"/g, 'icon: h(PremiumIcon, {name: "route", size: 18, color: "currentColor"})');
content = content.replace(/icon: "TR"/g, 'icon: h(PremiumIcon, {name: "route", size: 18, color: "currentColor"})');
content = content.replace(/icon: "SF"/g, 'icon: h(PremiumIcon, {name: "mapPin", size: 18, color: "currentColor"})');
content = content.replace(/icon: "ML"/g, 'icon: h(PremiumIcon, {name: "file", size: 18, color: "currentColor"})');

fs.writeFileSync('src/App.js', content, 'utf8');
console.log('Board Text Icons patched!');
