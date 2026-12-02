const one = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const menu = one('#menu');
menu.onclick = () => menu.setAttribute('aria-expanded', one('#nav').classList.toggle('open'));

for (const image of all('img[data-fallback]')) {
  function recover() {
    if (image.dataset.fallback) {
      image.src = image.dataset.fallback;
      delete image.dataset.fallback;
    }
  }
  image.addEventListener('error', recover);
  if (image.complete && !image.naturalWidth) recover();
}
const filters = one('#filters');
if (filters) {
  const cards = all('.card');
  const clean = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  const order = one('[name="Ordenar"]');
  function render() {
    const fields = new FormData(filters);
    const term = clean(fields.get('Bairro ou código'));
    let count = 0;
    const sorted = [...cards];
    if (order.selectedIndex) sorted.sort((a,b) => (a.dataset.price-b.dataset.price)*(order.selectedIndex===1?1:-1));
    for (const card of sorted) {
      const p = card.dataset;
      card.hidden = [['Tipo',p.type],['Finalidade',p.mode],['Cidade',p.city]].some(([key,value]) => fields.get(key) && fields.get(key)!==value) || !clean([p.place,p.city,p.code].join(' ')).includes(term);
      one('.grid').append(card);
      if (!card.hidden) count++;
    }
    one('#count').textContent = count + (count===1?' imóvel':' imóveis');
    one('#empty').hidden = count>0;
  }
  for (const [key,value] of new URLSearchParams(location.search)) {
    const field = filters.elements.namedItem(key);
    if (field) field.value=value;
  }
  render();
  filters.oninput = order.onchange = render;
  filters.onreset = () => setTimeout(render,0);
  filters.onsubmit = event => {event.preventDefault();render();};
  for (const chip of all('.chip')) chip.onclick = () => {filters.elements['Bairro ou código'].value=chip.textContent;render();};
}
for (const form of all('.lead')) form.onsubmit = event => {
  event.preventDefault();
  const body = [form.dataset.subject,...Array.from(new FormData(form), ([key,value])=> value ? key+' — '+value : '').filter(Boolean)].join('\n');
  location.href = event.submitter?.value === 'email' ? 'mailto:marcos@marcos.imb.br?subject='+encodeURIComponent(form.dataset.subject)+'&body='+encodeURIComponent(body) : 'https://wa.me/5547996094003?text='+encodeURIComponent(body);
};
if (one('.gallery')) {
  const thumbs = all('.thumb'), dialog = one('dialog');
  let current = 0;
  function select(index) {
    current = (index+thumbs.length)%thumbs.length;
    const photo = thumbs[current].dataset;
    for (const img of [one('#heroPhoto'),one('dialog img')]) {img.src=photo.src;img.alt=photo.caption+' · '+document.title;}
    thumbs.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===current)));
    one('#caption').textContent=photo.caption;
    one('.controls span').textContent=one('#position').textContent=(current+1)+' / '+thumbs.length;
  }
  thumbs.forEach((b,i)=>b.onclick=()=>select(i));
  one('#expand').onclick=()=>{select(current);dialog.showModal();};
  one('.close').onclick=()=>dialog.close();
  one('.prev').onclick=()=>select(current-1);
  one('.next').onclick=()=>select(current+1);
  dialog.onkeydown=e=>{if(e.key==='ArrowRight')select(current+1);if(e.key==='ArrowLeft')select(current-1);};
  one('.print').onclick=()=>window.print();
  const url=encodeURIComponent(location.href.split('#')[0]);
  for(const [label,link] of Object.entries({WhatsApp:'https://wa.me/?text=',Facebook:'https://www.facebook.com/sharer/sharer.php?u=',LinkedIn:'https://www.linkedin.com/sharing/share-offsite/?url=',Telegram:'https://t.me/share/url?url=',X:'https://twitter.com/intent/tweet?url=',Pinterest:'https://pinterest.com/pin/create/button/?url=','E-mail':'mailto:?body='})) {
    const a=document.createElement('a');a.textContent=label;a.href=link+url;a.target='_blank';a.rel='noopener';one('.share').append(a);
  }
  one('.copy').onclick=async()=>{try{await navigator.clipboard.writeText(decodeURIComponent(url));one('.copy').textContent='Link copiado';}catch{window.prompt('Copie o link',decodeURIComponent(url));}};
}
