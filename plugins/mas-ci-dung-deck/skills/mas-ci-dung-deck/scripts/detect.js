(function(){
const out=[];const B=document.querySelector('x-dc>div')||document.body.querySelector('div');
const br=B.getBoundingClientRect();
function txtRects(el){const rs=[];for(const n of el.childNodes){if(n.nodeType==3&&n.textContent.trim()){const r=document.createRange();r.selectNodeContents(n);for(const q of r.getClientRects())if(q.width>1&&q.height>1)rs.push(q);}}return rs;}
const els=[...B.querySelectorAll('*')];
const items=[];
els.forEach(e=>{const rs=txtRects(e);rs.forEach(r=>items.push({e,r}));
  const cs=getComputedStyle(e);
  if((cs.overflow=='hidden'||cs.overflowX=='hidden'||cs.overflowY=='hidden')&&e!==B){
    const R=e.getBoundingClientRect();let mb=0,mr=0;
    e.querySelectorAll('*').forEach(d=>txtRects(d).forEach(q=>{mb=Math.max(mb,q.bottom);mr=Math.max(mr,q.right);}));
    txtRects(e).forEach(q=>{mb=Math.max(mb,q.bottom);mr=Math.max(mr,q.right);});
    if(mb>R.bottom+1||(mr>R.right+1&&cs.textOverflow!='ellipsis'))out.push('CLIP by '+Math.round(Math.max(mb-R.bottom,mr-R.right))+'px :: '+e.textContent.trim().replace(/\s+/g,' ').slice(0,70));
    if(cs.textOverflow=='ellipsis'&&e.scrollWidth>e.clientWidth+1)out.push('ELLIPSIS :: '+e.textContent.trim().slice(0,70));
  }});
items.forEach(({e,r})=>{if(r.right>br.right-40+1||r.bottom>br.bottom+1||r.left<br.left+40-1)out.push('OUTSIDE '+Math.round(r.left)+','+Math.round(r.top)+'-'+Math.round(r.right)+','+Math.round(r.bottom)+' :: '+e.textContent.trim().slice(0,60));});
// text vs text overlap
for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length;j++){const a=items[i],b=items[j];if(a.e===b.e||a.e.contains(b.e)||b.e.contains(a.e))continue;
 const ox=Math.min(a.r.right,b.r.right)-Math.max(a.r.left,b.r.left),oy=Math.min(a.r.bottom,b.r.bottom)-Math.max(a.r.top,b.r.top);
 if(ox>2&&oy>3)out.push('OVERLAP "'+a.e.textContent.trim().slice(0,40)+'" x "'+b.e.textContent.trim().slice(0,40)+'" @'+Math.round(a.r.left)+','+Math.round(a.r.top));}
// text over bars/visual blocks (non-text elements with background, leaf)
const vis=els.filter(e=>e.children.length==0&&!txtRects(e).length&&(e.tagName=='SPAN'||e.tagName=='I'||e.tagName=='DIV')&&getComputedStyle(e).backgroundColor!='rgba(0, 0, 0, 0)');
items.forEach(({e,r})=>vis.forEach(v=>{if(v.contains(e)||e.contains(v))return;const q=v.getBoundingClientRect();const ox=Math.min(r.right,q.right)-Math.max(r.left,q.left),oy=Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top);if(ox>3&&oy>4&&q.width<1500&&q.height<200&&q.height>3)out.push('ONBAR "'+e.textContent.trim().slice(0,40)+'" w'+Math.round(q.width)+'x'+Math.round(q.height)+' @'+Math.round(q.left)+','+Math.round(q.top));}));
// absolute blocks vertical collisions
const abs=[...B.children].filter(e=>getComputedStyle(e).position=='absolute');
for(let i=0;i<abs.length;i++)for(let j=i+1;j<abs.length;j++){const a=abs[i].getBoundingClientRect(),b=abs[j].getBoundingClientRect();if(a.height>1070||b.height>1070||a.height<12||b.height<12)continue;const ox=Math.min(a.right,b.right)-Math.max(a.left,b.left),oy=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);if(ox>4&&oy>4&&abs[i].textContent.trim()&&abs[j].textContent.trim())out.push('BLOCK "'+abs[i].textContent.trim().slice(0,30)+'"['+Math.round(a.top)+'-'+Math.round(a.bottom)+'] x "'+abs[j].textContent.trim().slice(0,30)+'"['+Math.round(b.top)+'-'+Math.round(b.bottom)+']');}
const pre=document.createElement('pre');pre.id='AUDIT';pre.textContent=JSON.stringify(out);document.body.appendChild(pre);
})();
