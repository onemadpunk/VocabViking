// One consistent character sheet, clipped with SVG viewBoxes rather than six downloads.
export const CHARACTER_ATLAS='./assets/skadi-outfits-v2.webp';
export const CHARACTER_CELLS={raider:[0,0],stormguard:[1,0],ember:[2,0],winter:[0,1],ashrunner:[1,1],lagoon:[2,1]};
const NS='http://www.w3.org/2000/svg';
export function setCharacterArt(element,id='raider',label='Skadi, your Viking rune warrior'){
  const [col,row]=CHARACTER_CELLS[id]||CHARACTER_CELLS.raider;
  // Atlas is 1254 square: three columns, two rows, full-body figures in each cell.
  const viewBox=`${col*418} ${row*627} 418 627`;
  element.setAttribute('viewBox','0 0 418 627');element.setAttribute('preserveAspectRatio','xMidYMax meet');
  element.setAttribute('role','img');element.setAttribute('aria-label',label);
  // The nested viewport clips the atlas cell even when the outer SVG is letterboxed.
  let frame=element.querySelector('svg');
  if(!frame){frame=document.createElementNS(NS,'svg');element.replaceChildren(frame);}
  frame.setAttribute('width','418');frame.setAttribute('height','627');frame.setAttribute('viewBox',viewBox);frame.setAttribute('overflow','hidden');
  let image=frame.querySelector('image');
  if(!image){image=document.createElementNS(NS,'image');frame.append(image);}
  image.setAttribute('href',CHARACTER_ATLAS);image.setAttribute('width','1254');image.setAttribute('height','1254');
}
export function characterMarkup(id,label,attributes=''){
  const [col,row]=CHARACTER_CELLS[id]||CHARACTER_CELLS.raider;
  return `<svg ${attributes} class="character-art" viewBox="0 0 418 627" preserveAspectRatio="xMidYMax meet" role="img" aria-label="${label}"><svg width="418" height="627" viewBox="${col*418} ${row*627} 418 627" overflow="hidden"><image href="${CHARACTER_ATLAS}" width="1254" height="1254"/></svg></svg>`;
}
