const fs = require('fs');
let content = fs.readFileSync('src/App.js', 'utf8');

// Let's just reset BOARD_TYPES explicitly
const boardTypesBlock = `var BOARD_TYPES = [
  { type: "billboard", label: "Billboard", color: "#f59e0b", icon: "BB", svgName: "layoutDashboard", subtypes: ["Static Billboard", "Highway Billboard", "Rooftop Billboard"] },
  { type: "digital", label: "Digital Screen", color: "#3b82f6", icon: "DS", svgName: "layoutDashboard", subtypes: ["LED Billboard", "Large Format Digital", "Digital Highway Display"] },
  { type: "bus", label: "Bus Shelter", color: "#8b5cf6", icon: "BU", svgName: "route", subtypes: ["Bus Stop Backlit Panel", "Transit Shelter"] },
  { type: "transit", label: "Transit Media", color: "#f97316", icon: "TR", svgName: "route", subtypes: ["Bus Branding", "Auto / Taxi Branding", "Metro Station Media"] },
  { type: "street", label: "Street Furniture", color: "#10b981", icon: "SF", svgName: "mapPin", subtypes: ["Kiosk", "Public Bench", "Information Panel"] },
  { type: "mall", label: "Mall Screens", color: "#ec4899", icon: "ML", svgName: "file", subtypes: ["Indoor LED Display", "Digital Directory"] },
];`;

content = content.replace(/var BOARD_TYPES = \[[\s\S]*?\];/, boardTypesBlock);

// Now patch the Leaflet Map markers where `bt.icon` is used
// Look for where markerIcon is created
content = content.replace(/<span style='transform:rotate\(45deg\);font-size:14px;'>"\s*\+\s*bt.icon\s*\+\s*"<\/span>/g,
  `" + ICONS[bt.svgName] + "`
);

// We should also replace the pending board icon usage
content = content.replace(/<span style='transform:rotate\(45deg\);font-size:18px;'>"\s*\+\s*bt\.icon\s*\+\s*"<\/span>/g,
  `" + ICONS[bt.svgName] + "`
);

content = content.replace(/bt\.icon\s*\+\s*" "\s*\+\s*bt\.label/g,
  `h(PremiumIcon, {name: bt.svgName, size: 14, style: {marginRight: '4px'}}), bt.label`
);

content = content.replace(/h\("span", null, bt\.label\.split\(" "\)\[0\]\)/g,
  `bt.label.split(" ")[0]`
);

content = content.replace(/h\("span", { style: { fontSize: "14px" } }, bt\.icon\),/g,
  `h(PremiumIcon, {name: bt.svgName, size: 16}),`
);

content = content.replace(/h\("div", { style: { fontSize: "20px" } }, bt\.icon\),/g,
  `h(PremiumIcon, {name: bt.svgName, size: 20, color: "var(--brand-color)"}),`
);

content = content.replace(/h\("div", { style: { fontSize: "24px", color: "var\(--brand-color\)", marginBottom: "4px" } }, bt\.icon\),/g,
  `h(PremiumIcon, {name: bt.svgName, size: 24, color: "var(--brand-color)", style: {marginBottom: "4px"}}),`
);

fs.writeFileSync('src/App.js', content, 'utf8');
console.log('Fixed marker and board types!');
