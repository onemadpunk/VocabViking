import {gridFor} from './board-layout.js';

// A swipe chooses the nearest neighbour in its direction, wherever the finger lifts.
export function swipeTarget(index,dx,dy,shape,threshold=12){
  const {columns,rows,cells}=gridFor(shape);
  if(!Number.isInteger(index)||index<0||index>=cells||![dx,dy].every(Number.isFinite))return null;
  const x=Math.abs(dx),y=Math.abs(dy),row=Math.floor(index/columns),col=index%columns;
  if(Math.max(x,y)<threshold)return index;
  if(x>y*1.2){const next=col+Math.sign(dx);return next>=0&&next<columns?index+Math.sign(dx):null;}
  if(y>x*1.2){const next=row+Math.sign(dy);return next>=0&&next<rows?index+Math.sign(dy)*columns:null;}
  return null;
}
