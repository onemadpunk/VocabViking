import {readFile,writeFile} from 'node:fs/promises';
const routes={};
for(const layout of ['classic','compact'])for(const mode of ['gentle','family','challenge']){
  const data=JSON.parse(await readFile(new URL(`../audits/routes-${layout}-${mode}.json`,import.meta.url),'utf8'));
  if(data.failures.length||Object.keys(data.routes).length!==200)throw Error(`Unproven quests: ${layout}/${mode}`);Object.assign(routes,data.routes);
}
if(Object.keys(routes).length!==1200)throw Error('Incomplete campaign proof');
await writeFile(new URL('../campaign-routes.js',import.meta.url),'// Generated winning routes. Replayed before every release.\nexport const CAMPAIGN_ROUTES='+JSON.stringify(routes)+';\n');
console.log('Saved all 1200 winning routes. Run verification before release.');
