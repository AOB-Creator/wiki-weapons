// Contact sheet of every drawing, for checking artwork: node tools/sheet.mjs out.html [id...]
import { writeFileSync } from 'node:fs';
import { drawings, defs, paint } from '../src/drawings.mjs';
const [out, ...ids] = process.argv.slice(2);
writeFileSync(out, `<body style="background:#191a1c;margin:0;color:#aaa;font:13px sans-serif"><style>${paint}main{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;padding:14px}svg{width:100%;overflow:visible}</style><svg style="position:absolute;width:0;height:0"><defs>${defs}</defs></svg><main>`
  + Object.entries(drawings).filter(([k]) => !ids.length || ids.includes(k)).map(([k, d]) => `<div>${k}<svg viewBox="0 0 1000 ${d.h}">${d.body}</svg></div>`).join('') + '</main>');
