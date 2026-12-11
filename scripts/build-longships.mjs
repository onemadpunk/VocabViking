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
for(let stage=0;stage<=5;stage++){
  const rules=[
    stage<1?'.hull-bands{display:none}':'',
    stage<2?'.sail-rune{display:none}.sail-stripes{stroke:#775b49;opacity:.4}':'.sail-fabric{fill:#e8d9a9}.sail-stripes{stroke:#177a82;opacity:1}.sail-rune{stroke:#ffd36e}',
    stage<3?'.dragon-prow{display:none}':'',
    stage>=4?'.shield-paint{fill:#157a86}.shield-paint circle:nth-child(even){fill:#ad4e38}':'',
    stage<5?'.rune-core{display:none}':''
  ].join('');
  const result=source.replace('</defs>',`</defs><style>${rules}</style>`);
  await writeFile(new URL(`assets/longship-${stage}.svg`,root),result);
  const sails={heritage:'',crimson:'.sail-fabric{fill:#ffe4b9}.sail-stripes{stroke:#b83242;opacity:1}.sail-rune{stroke:#ffe79e}',starlight:'.sail-fabric{fill:#243d80}.sail-stripes{stroke:#788cda;opacity:1}.sail-rune{display:inline;stroke:#fff0a2}'};
  const shields={oak:'.shield-paint{fill:#694329}.shield-paint circle:nth-child(even){fill:#694329}',coral:'.shield-paint{fill:#c85a44}.shield-paint circle:nth-child(even){fill:#ecae4c}',aurora:'.shield-paint{fill:#61c9b3}.shield-paint circle:nth-child(even){fill:#8761ce}'};
  for(const [sail,sailRules] of Object.entries(sails))for(const [shield,shieldRules] of Object.entries(shields)){
    await writeFile(new URL(`assets/longship-${stage}-${sail}-${shield}.svg`,root),result.replace('</svg>',`<style>${sailRules}${shieldRules}</style></svg>`));
  }
}
console.log('Built six restoration stages and 54 sail/shield combinations.');
