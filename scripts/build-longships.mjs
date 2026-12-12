import { readFile,writeFile } from 'node:fs/promises';
const root=new URL('../',import.meta.url);
let source=await readFile(new URL('assets/longship.svg',root),'utf8');
for(const [needle,replacement] of [
  ['<path d="M87 49','<path class="sail-fabric" d="M87 49'],
  ['<path d="M112 44','<path class="sail-stripes" d="M112 44'],
  ['<path d="M166 61','<path class="sail-rune" d="M166 61'],
  ['<path d="m87 196','<path class="hull-bands" d="m87 196'],
  ['<g fill="#694329"','<g class="shield-paint" fill="#694329"'],
  ['<path d="M299 180','<path class="dragon-prow" d="M299 180'],
  ['<path d="m303 117','<path class="dragon-prow" d="m303 117'],
  ['<circle cx="311"','<circle class="dragon-prow" cx="311"']
]){
  if(!source.includes(needle))throw new Error(`Longship source changed: ${needle}`);
  source=source.replace(needle,replacement);
}
source=source.replaceAll('<path d="M272','<path class="rune-core" d="M272');
for(let stage=0;stage<=10;stage++){
  const rules=[
    stage<1?'.hull-bands{display:none}':'',
    stage<2?'.sail-rune{display:none}.sail-stripes{stroke:#775b49;opacity:.4}':'.sail-fabric{fill:#e8d9a9}.sail-stripes{stroke:#177a82;opacity:1}.sail-rune{stroke:#ffd36e}',
    stage<3?'.dragon-prow{display:none}':'',
    stage>=4?'.shield-paint{fill:#157a86}.shield-paint circle:nth-child(even){fill:#ad4e38}':'',
    stage<5?'.rune-core{display:none}':''
  ].join('');
  const additions=[
    stage>=6?'<g stroke="#54351f" stroke-width="3"><path d="M60 166v20m198-26v20" stroke="#e6bf6a"/><rect x="51" y="179" width="18" height="25" rx="5" fill="#ffdc75"/><rect x="249" y="175" width="18" height="25" rx="5" fill="#ffdc75"/><path d="M57 183v14m198-18v14" stroke="#fff4c9" stroke-width="4"/></g>':'',
    stage>=7?'<g stroke="#553320" stroke-width="3"><rect x="110" y="162" width="30" height="32" rx="8" fill="#b17836"/><path d="M111 171h28m-28 13h28" stroke="#e0b265"/><path d="M185 171q0-18 15-18t15 18v20h-30Z" fill="#a96d2c"/><path d="M185 173h30m-17-19v37" stroke="#edc765"/></g>':'',
    stage>=8?'<path d="m89 49-44 152m190-150 48 149M88 49h147" stroke="#f4d984" stroke-width="4" opacity=".95"/>':'',
    stage>=9?'<path d="M165 14q42-19 91 5l-20 11 15 14q-49-24-86-10Z" fill="#1a9a9b" stroke="#f4d27d" stroke-width="3"/><path d="m197 10 9 18m-9-18 17 5-12 10" stroke="#ffefae" stroke-width="3"/>':'',
    stage>=10?'<g stroke-linecap="round"><path d="M20 250q63-18 129 1t171-4" stroke="#65f5dd" stroke-width="7" opacity=".65"/><path d="M32 260q58-15 124 0t146-6" stroke="#c99aff" stroke-width="4"/><path d="m74 249 7-13 5 14m151-4 8-13 5 12" stroke="#d6fff2" stroke-width="3"/></g>':''
  ].join('');
  const result=source.replace('</defs>',`</defs><style>${rules}</style>`).replace('</svg>',additions+'</svg>');
  await writeFile(new URL(`assets/longship-${stage}.svg`,root),result);
  const sails={heritage:'',crimson:'.sail-fabric{fill:#ffe4b9}.sail-stripes{stroke:#b83242;opacity:1}.sail-rune{stroke:#ffe79e}',starlight:'.sail-fabric{fill:#243d80}.sail-stripes{stroke:#788cda;opacity:1}.sail-rune{display:inline;stroke:#fff0a2}'};
  const shields={oak:'.shield-paint{fill:#694329}.shield-paint circle:nth-child(even){fill:#694329}',coral:'.shield-paint{fill:#c85a44}.shield-paint circle:nth-child(even){fill:#ecae4c}',aurora:'.shield-paint{fill:#61c9b3}.shield-paint circle:nth-child(even){fill:#8761ce}'};
  for(const [sail,sailRules] of Object.entries(sails))for(const [shield,shieldRules] of Object.entries(shields)){
    await writeFile(new URL(`assets/longship-${stage}-${sail}-${shield}.svg`,root),result.replace('</svg>',`<style>${sailRules}${shieldRules}</style></svg>`));
  }
}
console.log('Built eleven restoration stages and 99 sail/shield combinations.');
