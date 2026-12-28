// The existing Work/About rings remain individually drawn. Reusable curved
// pencil marks are used only on text affordances elsewhere.
export const LINK_TARGETS='.case-scene-more, a.talk-link, a.case-top, a.index-contact, a.index-text-link, button.text-button';
export const RINGS=[
 {tilt:-3,d:'M 43 3 C 28 0.5 9 4.2 4 12 C -1 20 9 28.3 22 29 C 37 31 55 26.3 59 18 C 63 9.7 50.4 3.2 39 2.9'},
 {tilt:2,d:'M 39 3.5 C 23 1.5 8.2 6 3.8 13.5 C -1 22.2 13.5 29.9 29 29.6 C 44 29.7 57 23.8 58.5 16.5 C 60.3 9.5 49.5 4 36 3.2'},
 {tilt:-1.5,d:'M 46 4 C 29 -0.2 9 3.7 5 11.7 C 0.2 20.4 10 27.8 24 30 C 39.6 31.3 55.6 25 59 16.8 C 61 9.2 52 4.2 42 3.5'},
 {tilt:3.5,d:'M 35.5 2.5 C 21.3 2.4 4.5 6.8 3.7 16 C 1.2 24.9 15 29.8 30.4 28.8 C 44.5 29.2 58 24 59.3 15.4 C 59.5 8.2 47 2.8 32 2.4'},
 {tilt:-4,d:'M 42 3.4 C 29.6 1.2 13 1.9 5.9 10.5 C -1.8 19 8.3 28 25 29.7 C 41 31 56.1 25.5 59.4 18.2 C 62 8.5 49.7 4.3 38.3 3.1'},
 {tilt:1,d:'M 48 5.8 C 35 0.7 18 1.2 8 8 C .5 12.8 1.7 22.1 13.7 27.1 C 24.9 31.5 44.9 30 55 22.2 C 63 15.6 56.3 7.4 43.5 4.2'}
];
const ns='http://www.w3.org/2000/svg';
function element(name,attrs){
 const node=document.createElementNS(ns,name);
 for(const [key,value] of Object.entries(attrs))node.setAttribute(key,String(value));
 return node;
}
export function attachPencilLinks(root=document){
 const targets=[...root.querySelectorAll(LINK_TARGETS)];
 targets.forEach((target,i)=>{
  if(target.querySelector('.pencil-link-ring'))return;
  target.classList.add('pencil-link');
  let variant=i%RINGS.length,lastLeave=-Infinity;
  const id='link-pencil-'+i;
  const svg=element('svg',{class:'pencil-link-ring',viewBox:'0 0 62 32',preserveAspectRatio:'none','aria-hidden':'true',focusable:'false'});
  const defs=element('defs',{}),filter=element('filter',{id,x:'-10%',y:'-20%',width:'120%',height:'140%'});
  const noise=element('feTurbulence',{type:'fractalNoise',baseFrequency:'.85',numOctaves:2,seed:5+i*7,result:'grain'});
  filter.append(noise,element('feDisplacementMap',{in:'SourceGraphic',in2:'grain',scale:1.3,xChannelSelector:'R',yChannelSelector:'G'}));
  defs.append(filter);
  const path=element('path',{pathLength:100,filter:'url(#'+id+')'});
  svg.append(defs,path);
  target.append(svg);
  function apply(){
   const ring=RINGS[variant];path.setAttribute('d',ring.d);svg.style.setProperty('--pencil-tilt',ring.tilt+'deg');
  }
  apply();
  // Rotate through the distinct strokes on subsequent deliberate visits,
  // never swap a path while its previous stroke is still undrawing.
  const hoverTarget=target.closest('.case-scene-link')||target;
  hoverTarget.addEventListener('pointerleave',()=>{lastLeave=performance.now();});
  hoverTarget.addEventListener('pointerenter',()=>{
   if(performance.now()-lastLeave>320){variant=(variant+1)%RINGS.length;noise.setAttribute('seed',String(5+i*7+variant*13));apply();}
  });
 });
}
if(typeof document!=='undefined')attachPencilLinks();
