// Place tiles in the currently shortest column. Stable ties favor the left.
export function masonryLayout(heights, columnCount, columnWidth, gapX, gapY) {
  const columns=new Array(columnCount).fill(0);
  const positions=heights.map(height=>{
    let col=0;
    for(let i=1;i<columns.length;i++)if(columns[i]<columns[col])col=i;
    const position={x:col*(columnWidth+gapX),y:columns[col]};
    columns[col]+=height+gapY;
    return position;
  });
  const height=Math.max(0,...columns)-(heights.length?gapY:0);
  const columnOffsets=columns.map(end=>end?Math.max(0,height-(end-gapY)):0);
  return {positions,height,columnOffsets};
}
// Progress between the top of the gallery reaching the sticky controls
// and its bottom reaching the viewport. Galleries that fit beneath the sticky
// controls stay top-aligned; longer galleries keep their eased column drift.
export function columnScrollProgress(gridTop,gridHeight,viewportHeight,stickyInset,reducedMotion=false) {
  const travel=gridHeight-viewportHeight+stickyInset;
  if(travel<=0)return 0;
  if(reducedMotion)return 1;
  const t=Math.max(0,Math.min(1,(stickyInset-gridTop)/travel));
  // Blend smoothstep with the linear path for gentle acceleration and deceleration.
  return .65*t+.35*t*t*(3-2*t);
}
// Brief acceleration, then a longer, stronger ease-out. Zero velocity at
// both ends avoids a sudden start or stop on a long page.
export function skipScrollEase(progress) {
  const t=Math.max(0,Math.min(1,progress));
  return 1-(1-t)**7*(1+7*t);
}
export function skipScrollDuration(distance) {
  return Math.min(2800,Math.max(450,500+Math.sqrt(Math.abs(distance))*14));
}
// The current index uses local WebP thumbnails. Read dimensions without platform dependencies.
export function webpDimensions(buffer) {
  if(buffer.toString('ascii',0,4)!=='RIFF'||buffer.toString('ascii',8,12)!=='WEBP')throw new Error('Expected WebP');
  for(let offset=12;offset+8<=buffer.length;){
    const type=buffer.toString('ascii',offset,offset+4);
    const size=buffer.readUInt32LE(offset+4),p=offset+8;
    if(p+size>buffer.length)throw new Error('Invalid WebP chunk');
    if(type==='VP8X'&&size>=10)return {width:buffer.readUIntLE(p+4,3)+1,height:buffer.readUIntLE(p+7,3)+1};
    if(type==='VP8 '&&size>=10&&buffer[p+3]===0x9d&&buffer[p+4]===1&&buffer[p+5]===0x2a)return {width:buffer.readUInt16LE(p+6)&0x3fff,height:buffer.readUInt16LE(p+8)&0x3fff};
    if(type==='VP8L'&&size>=5&&buffer[p]===0x2f){const bits=buffer.readUInt32LE(p+1);return {width:1+(bits&0x3fff),height:1+((bits>>>14)&0x3fff)};}
    offset=p+size+(size%2);
  }
  throw new Error('WebP dimensions not found');
}
