const fs = require('fs');
let data = fs.readFileSync('src/App.js', 'utf8');

data = data.replace(
  /setMarkers\(snap\.docs\.map\(function\s*\(d\)\s*\{\s*return\s*Object\.assign\(\{\},\s*d\.data\(\),\s*\{\s*_firestoreId:\s*d\.id\s*\}\);\s*\}\)\.filter\(function\(m\)\s*\{\s*return\s*m\.lat\s*!==\s*undefined\s*&&\s*m\.lng\s*!==\s*undefined\s*&&\s*!Number\.isNaN\(Number\(m\.lat\)\)\s*&&\s*!Number\.isNaN\(Number\(m\.lng\)\);\s*\}\)\);\s*setDbLoading\(false\);/g,
  'setMarkers(snap.docs.map(function (d) { return Object.assign({}, d.data(), { _firestoreId: d.id }); })); setDbLoading(false);'
);

fs.writeFileSync('src/App.js', data, 'utf8');
console.log('Reverted marker filter');
