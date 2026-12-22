// place l'interface compilée dans index.html, entre les repères : le site et l'APK restent un seul fichier
import fs from 'fs';
const f = '../index.html'; let s = fs.readFileSync(f, 'utf8');
const put = (tag, body) => { const a = `<!--${tag}-->`, b = `<!--/${tag}-->`, i = s.indexOf(a), j = s.indexOf(b); if (i < 0 || j < 0) throw new Error('repère absent : ' + tag); s = s.slice(0, i + a.length) + body + s.slice(j); };
put('UI-CSS', '<style>' + fs.readFileSync('dist/ui.css', 'utf8') + '</style>');
put('UI-JS', '<script>' + fs.readFileSync('dist/ui.js', 'utf8').replace(/<\/script/g, '<\\/script') + '</script>');
fs.writeFileSync(f, s); console.log('index.html :', Math.round(s.length / 1024), 'Ko');
