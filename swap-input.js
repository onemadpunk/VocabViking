import {gridFor} from './board-layout.js';

// The direction of the exchanged stones is independent of the resulting word.
export function swapDirection(from,to,shape){
  const {columns,cells}=gridFor(shape);
  if(![from,to].every(i=>Number.isInteger(i)&&i>=0&&i<cells))return null;
  const row=Math.floor(to/columns)-Math.floor(from/columns),col=to%columns-from%columns;
  if(Math.abs(row)+Math.abs(col)!==1)return null;
  return row<0?{word:'above',arrow:'↑'}:row>0?{word:'below',arrow:'↓'}:col<0?{word:'left',arrow:'←'}:{word:'right',arrow:'→'};
}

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
