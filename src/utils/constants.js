export const BOARD_TYPES = [
  { type: "billboard", label: "Billboard", color: "#f59e0b", icon: "BB", svgName: "billboardPremium", subtypes: ["Static Billboard", "Highway Billboard", "Rooftop Billboard"] },
  { type: "digital", label: "Digital Screen", color: "#3b82f6", icon: "DS", svgName: "digitalPremium", subtypes: ["LED Billboard", "Large Format Digital", "Digital Highway Display"] },
  { type: "bus", label: "Bus Shelter", color: "#8b5cf6", icon: "BU", svgName: "busPremium", subtypes: ["Bus Stop Backlit Panel", "Transit Shelter"] },
  { type: "transit", label: "Transit Media", color: "#f97316", icon: "TR", svgName: "transitPremium", subtypes: ["Bus Branding", "Auto / Taxi Branding", "Metro Station Media"] },
  { type: "street", label: "Street Furniture", color: "#10b981", icon: "SF", svgName: "streetPremium", subtypes: ["Kiosk", "Public Bench", "Information Panel"] },
  { type: "mall", label: "Mall Screens", color: "#ec4899", icon: "ML", svgName: "mallPremium", subtypes: ["Indoor LED Display", "Digital Directory"] },
];

export const AVAILABILITY = {
  available: { label: "Available", color: "#16a34a", bg: "#f0fdf4", dot: "#22c55e", border: "#bbf7d0" },
  booked: { label: "Booked", color: "#dc2626", bg: "#fff1f2", dot: "#ef4444", border: "#fecdd3" },
  maintenance: { label: "On Hold", color: "#d97706", bg: "#fffbeb", dot: "#f59e0b", border: "#fde68a" },
};

export const TRAFFIC_LEVELS = ["Low", "Medium", "High", "Very High"];

export const WEATHER_LIST = [
  { label: "Sunny", temp: 34, hum: 45, wind: 12, impact: 1.00, icon: "☀️" },
  { label: "Clear", temp: 31, hum: 52, wind: 8, impact: 1.00, icon: "🌤️" },
  { label: "Partly Cloudy", temp: 29, hum: 62, wind: 15, impact: 0.85, icon: "⛅" },
  { label: "Rainy", temp: 24, hum: 88, wind: 22, impact: 0.60, icon: "🌧️" },
  { label: "Thunderstorm", temp: 22, hum: 92, wind: 35, impact: 0.40, icon: "⛈️" },
];

export const ROAD_REACH = {
  motorway: 120000, motorway_link: 60000, trunk: 80000, trunk_link: 40000,
  primary: 50000, primary_link: 25000, secondary: 25000, secondary_link: 12000,
  tertiary: 12000, tertiary_link: 6000, residential: 4000, living_street: 1500,
  unclassified: 3000, service: 1000, pedestrian: 8000, footway: 2000,
};

// Plaintext passwords OK for prototype (will be replaced by Firebase Auth in later phases)
export const USERS = [
  { role: "admin", name: "Admin", email: "admin@minsl.com", pass: "admin123", avatar: "A", vendorId: null },
  { role: "vendor", name: "Swamy Ads", email: "vendor1@swamyads.com", pass: "vendor123", avatar: "S", vendorId: "v1" },
  { role: "vendor", name: "prakesads", email: "vendor2@prakesads.com", pass: "city123", avatar: "P", vendorId: "v2" },
  { role: "vendor", name: "UXads", email: "vendor3@UXads.com", pass: "prime123", avatar: "U", vendorId: "v3" },
  { role: "customer", name: "Advertiser 1", email: "user1@minsl.com", pass: "user123", avatar: "A", vendorId: null },
  { role: "customer", name: "Agency Corp", email: "user2@minsl.com", pass: "user123", avatar: "G", vendorId: null },
];

export const SEEDS = [
  { id: 1700000000000, lat: 13.6411, lng: 79.4232, type: "billboard", label: "Ruia Road - Ruia Hospital", city: "Tirupati", width: "30", height: "20", price: 0, score: 0, reach: 0, availability: "available", ad: null, status: "approved", subtype: "Static Billboard", vendorId: "v1" },
  { id: 1700000001000, lat: 13.6384, lng: 79.4226, type: "billboard", label: "Ruia Road - Anna Rao Circle", city: "Tirupati", width: "30", height: "20", price: 0, score: 0, reach: 0, availability: "available", ad: null, status: "approved", subtype: "Static Billboard", vendorId: "v1" },
  { id: 1700000002000, lat: 13.6113, lng: 79.4406, type: "billboard", label: "SVU Stadium Town Club", city: "Tirupati", width: "30", height: "20", price: 0, score: 0, reach: 0, availability: "available", ad: null, status: "approved", subtype: "Static Billboard", vendorId: "v2" },
  { id: 1700000003000, lat: 13.6096, lng: 79.4374, type: "billboard", label: "SVU Main Gate Chandragiri", city: "Tirupati", width: "30", height: "20", price: 0, score: 0, reach: 0, availability: "available", ad: null, status: "approved", subtype: "Static Billboard", vendorId: "v2" },
  { id: 1700000004000, lat: 13.6096, lng: 79.4403, type: "billboard", label: "SVU Main Gate Town Club", city: "Tirupati", width: "30", height: "20", price: 0, score: 0, reach: 0, availability: "available", ad: null, status: "approved", subtype: "Static Billboard", vendorId: "v3" },
  { id: 1700000005000, lat: 13.6332, lng: 79.4112, type: "billboard", label: "Vidya Nagar Town Club", city: "Tirupati", width: "30", height: "20", price: 0, score: 0, reach: 0, availability: "available", ad: null, status: "approved", subtype: "Static Billboard", vendorId: "v3" },
  { id: 1700000006000, lat: 13.6309, lng: 79.4336, type: "billboard", label: "Royal Nagar Railway Station", city: "Tirupati", width: "30", height: "20", price: 0, score: 0, reach: 0, availability: "available", ad: null, status: "approved", subtype: "Static Billboard", vendorId: "v1" },
  { id: 1700000007000, lat: 13.5991, lng: 79.4073, type: "billboard", label: "Airport Tirupati Facing", city: "Tirupati", width: "40", height: "20", price: 0, score: 0, reach: 0, availability: "available", ad: null, status: "approved", vendorId: "v1" },
  { id: 1700000008000, lat: 13.5972, lng: 79.4094, type: "billboard", label: "Airport Facing", city: "Tirupati", width: "40", height: "20", price: 0, score: 0, reach: 0, availability: "available", ad: null, status: "approved", vendorId: "v2" },
  { id: 1700000009000, lat: 13.6004, lng: 79.4042, type: "billboard", label: "Airport Entry", city: "Tirupati", width: "40", height: "20", price: 0, score: 0, reach: 0, availability: "available", ad: null, status: "approved", vendorId: "v2" },
  { id: 1700000010000, lat: 16.9911, lng: 81.8124, type: "billboard", label: "Lalacheruvu fc Rajahmundry", city: "Rajahmundry", width: "75", height: "25", price: 0, score: 0, reach: 0, availability: "available", ad: null, status: "approved", vendorId: "v1" },
  { id: 1700000011000, lat: 17.0052, lng: 81.8153, type: "billboard", label: "Anand Regency Rajahmundry", city: "Rajahmundry", width: "40", height: "25", price: 0, score: 0, reach: 0, availability: "available", ad: null, status: "approved", vendorId: "v2" },
  { id: 1700000012000, lat: 17.0094, lng: 81.7987, type: "billboard", label: "AVA Road ICICI Bank fc Ramalayam", city: "Rajahmundry", width: "30", height: "25", price: 0, score: 0, reach: 0, availability: "available", ad: null, status: "approved", vendorId: "v3" },
  { id: 1700000013000, lat: 17.0087, lng: 81.7972, type: "billboard", label: "AVA Road ICICI towards Ramalayam", city: "Rajahmundry", width: "30", height: "20", price: 0, score: 0, reach: 0, availability: "available", ad: null, status: "approved", subtype: "Static Billboard", vendorId: "v1" },
  { id: 1700000014000, lat: 16.9962, lng: 81.8222, type: "billboard", label: "Municipal fc Thadithota Main Road", city: "Rajahmundry", width: "20", height: "30", price: 0, score: 0, reach: 0, availability: "available", ad: null, status: "approved", vendorId: "v2" },
  { id: 1700000015000, lat: 16.9891, lng: 81.8265, type: "billboard", label: "Bypass Road DMH to Thadithota", city: "Rajahmundry", width: "30", height: "20", price: 0, score: 0, reach: 0, availability: "available", ad: null, status: "approved", subtype: "Static Billboard", vendorId: "v3" },
  { id: 1700000016000, lat: 17.0026, lng: 81.8079, type: "billboard", label: "Raja Theatre Rajahmundry", city: "Rajahmundry", width: "60", height: "30", price: 0, score: 0, reach: 0, availability: "available", ad: null, status: "approved", vendorId: "v1" },
  { id: 1700000017000, lat: 17.0303, lng: 81.8291, type: "billboard", label: "Kolamuru Airport Road", city: "Rajahmundry", width: "70", height: "20", price: 0, score: 0, reach: 0, availability: "available", ad: null, status: "approved", vendorId: "v2" },
  { id: 1700000018000, lat: 17.0512, lng: 81.8442, type: "billboard", label: "Jaggampeta NH-16 fc Rajahmundry", city: "Rajahmundry", width: "30", height: "25", price: 0, score: 0, reach: 0, availability: "available", ad: null, status: "approved", vendorId: "v3" },
  { id: 1700000019000, lat: 16.8890, lng: 81.5699, type: "billboard", label: "Bhimadolu NH-5 fc Rajahmundry", city: "Bhimadolu", width: "30", height: "30", price: 0, score: 0, reach: 0, availability: "available", ad: null, status: "approved", vendorId: "v1" },
  { id: 1700000020000, lat: 16.8797, lng: 81.5718, type: "billboard", label: "Bhimadolu NH-5 fc Eluru", city: "Bhimadolu", width: "30", height: "25", price: 0, score: 0, reach: 0, availability: "available", ad: null, status: "approved", vendorId: "v2" },
  { id: 1700000021000, lat: 17.0282, lng: 81.7249, type: "billboard", label: "Kovvuru Old Tollgate fc Rjy", city: "Kovvur", width: "30", height: "15", price: 0, score: 0, reach: 0, availability: "available", ad: null, status: "approved", vendorId: "v3" },
  { id: 1700000022000, lat: 17.0179, lng: 81.7338, type: "billboard", label: "Kovvur Sir Arthur Cotton Statue", city: "Kovvur", width: "30", height: "15", price: 0, score: 0, reach: 0, availability: "available", ad: null, status: "approved", vendorId: "v1" },
  { id: 1700000023000, lat: 17.0109, lng: 81.7429, type: "billboard", label: "Kovvur Gopadala Ravu Sugar Factory", city: "Kovvur", width: "30", height: "15", price: 0, score: 0, reach: 0, availability: "available", ad: null, status: "approved", vendorId: "v2" },
  { id: 1700000024000, lat: 17.0200, lng: 81.7290, type: "billboard", label: "Kovvuru RTC Complex Road", city: "Kovvur", width: "30", height: "15", price: 0, score: 0, reach: 0, availability: "available", ad: null, status: "approved", vendorId: "v3" },
  { id: 1700000025000, lat: 16.7254, lng: 81.1046, type: "billboard", label: "Eluru Railway Crossing Gate", city: "Eluru", width: "30", height: "15", price: 0, score: 0, reach: 0, availability: "available", ad: null, status: "approved", vendorId: "v1" },
  { id: 1700000026000, lat: 16.6902, lng: 81.0811, type: "billboard", label: "Eluru BZA Kalaparru Toll Plaza", city: "Eluru", width: "25", height: "25", price: 0, score: 0, reach: 0, availability: "available", ad: null, status: "approved", vendorId: "v2" },
  { id: 1700000027000, lat: 16.7030, lng: 81.1074, type: "billboard", label: "Eluru Chintalapudi RTO Eluru Side", city: "Eluru", width: "25", height: "25", price: 0, score: 0, reach: 0, availability: "available", ad: null, status: "approved", vendorId: "v3" },
  { id: 1700000028000, lat: 16.7010, lng: 81.1097, type: "billboard", label: "Eluru Chintalapudi RTO Chint Side", city: "Eluru", width: "25", height: "25", price: 0, score: 0, reach: 0, availability: "available", ad: null, status: "approved", vendorId: "v1" },
  { id: 1700000029000, lat: 16.7200, lng: 81.0870, type: "billboard", label: "Buttaigudem Pottisriramulu Statue", city: "Eluru", width: "30", height: "25", price: 0, score: 0, reach: 0, availability: "available", ad: null, status: "approved", vendorId: "v2" },
  { id: 1700000030000, lat: 17.0025, lng: 81.8053, type: "street", label: "Ashoka Theatre Road Pole Kiosk", city: "Rajahmundry", width: "3", height: "4", price: 0, score: 0, reach: 0, availability: "available", ad: null, status: "approved", vendorId: "v3" },
  { id: 1700000031000, lat: 16.9936, lng: 81.8014, type: "street", label: "Gorakshan Peta Pole Kiosk", city: "Rajahmundry", width: "3", height: "4", price: 0, score: 0, reach: 0, availability: "available", ad: null, status: "approved", vendorId: "v1" },
  { id: 1700000032000, lat: 17.0052, lng: 81.7956, type: "street", label: "Seelam Nooka Raju Road Pole Kiosk", city: "Rajahmundry", width: "3", height: "4", price: 0, score: 0, reach: 0, availability: "available", ad: null, status: "approved", vendorId: "v2" },
  { id: 1700000033000, lat: 16.9890, lng: 81.8091, type: "street", label: "Govt Hospital Lalacheruvu Kiosk", city: "Rajahmundry", width: "3", height: "4", price: 0, score: 0, reach: 0, availability: "available", ad: null, status: "approved", vendorId: "v3" },
  { id: 1700000034000, lat: 17.0151, lng: 81.8055, type: "street", label: "Gowthami Eye Hospital Kiosk", city: "Rajahmundry", width: "3", height: "4", price: 0, score: 0, reach: 0, availability: "available", ad: null, status: "approved", vendorId: "v1" },
  { id: 1700000035000, lat: 17.0069, lng: 81.8009, type: "street", label: "AVA Road ICICI Bank Pole Kiosk", city: "Rajahmundry", width: "3", height: "4", price: 0, score: 0, reach: 0, availability: "available", ad: null, status: "approved", vendorId: "v2" },
  { id: 1700000036000, lat: 16.9983, lng: 81.8186, type: "street", label: "SV Function Hall NH-16 Kiosk", city: "Rajahmundry", width: "3", height: "4", price: 0, score: 0, reach: 0, availability: "available", ad: null, status: "approved", vendorId: "v3" },
  { id: 1700000037000, lat: 16.9988, lng: 81.8168, type: "street", label: "SV Hall Cup Centre Kiosk", city: "Rajahmundry", width: "3", height: "4", price: 0, score: 0, reach: 0, availability: "available", ad: null, status: "approved", vendorId: "v1" },
  { id: 1700000038000, lat: 17.0013, lng: 81.8039, type: "street", label: "Happy Street Pole Kiosk", city: "Rajahmundry", width: "3", height: "4", price: 0, score: 0, reach: 0, availability: "available", ad: null, status: "approved", vendorId: "v2" },
];
