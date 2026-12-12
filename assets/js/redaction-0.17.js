(() => {
  'use strict';
  const $=s=>document.querySelector(s),state={file:null,doc:null,page:1,scale:1,boxes:new Map(),drawing:null,last:null,renderToken:0};
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function boxes(page){if(!state.boxes.has(page))state.boxes.set(page,[]);return state.boxes.get(page)}
  function mount(){ensureUI();bind();updatePlan(window.CentralPDFApp?.getFiles?.()||[])}
  function ensureUI(){if($('#redactionSection'))return;const sec=document.createElement('section');sec.id='redactionSection';sec.className='redaction-section hidden';sec.innerHTML=`<div class="redaction-toolbar"><button id="redactPrev" type="button">←</button><strong id="redactPageLabel">0 / 0</strong><button id="redactNext" type="button">→</button><span></span><button id="redactUndo" type="button">Desfazer última área</button><button id="redactClearPage" type="button">Limpar página</button></div><div class="redaction-layout"><aside><strong>Páginas</strong><div id="redactThumbs"></div></aside><main><div id="redactCanvasWrap"><canvas id="redactBase"></canvas><canvas id="redactOverlay"></canvas></div><p id="redactHint">Arraste sobre a página para marcar as áreas que serão removidas definitivamente.</p></main></div>`;const org=$('#organizerSection');org.parentNode.insertBefore(sec,org.nextSibling)}
  function bind(){
    // Settings are rebuilt on each visit, but the canvas is mounted only once.
    const find=$('#redactionFind'), clear=$('#redactionClearAll');
    if(find)find.onclick=findText;
    if(clear)clear.onclick=()=>{state.boxes.clear();drawOverlay();updateSummary()};
    if($('#redactionSection').dataset.bound)return;$('#redactionSection').dataset.bound='1';$('#redactPrev').onclick=()=>go(state.page-1);$('#redactNext').onclick=()=>go(state.page+1);$('#redactUndo').onclick=()=>{boxes(state.page).pop();drawOverlay()};$('#redactClearPage').onclick=()=>{state.boxes.set(state.page,[]);drawOverlay()};const o=$('#redactOverlay');o.addEventListener('pointerdown',down);o.addEventListener('pointermove',move);o.addEventListener('pointerup',up);o.addEventListener('pointercancel',up);}
  function visible(show){$('#redactionSection')?.classList.toggle('hidden',!show)}
  let pending=null, generation=0;
  function updatePlan(files){
    visible(document.body.dataset.activeTool==='redact');
    const file=files[0], button=$('#processButton'), find=$('#redactionFind');
    if(file && file===state.file) return pending;
    reset();
    if(button)button.disabled=true;
    if(find)find.disabled=true;
    if(!file)return;
    state.file=file;
    // Mount and import may request the same preview before PDF.js is ready.
    pending=loadPreview(file,generation);
    return pending;
  }
  async function loadPreview(file,epoch){
    try{
      const data=new Uint8Array(await file.arrayBuffer());
      if(epoch!==generation)return;
      const doc=await window.pdfjsLib.getDocument({data}).promise;
      if(epoch!==generation){await doc.destroy?.();return;}
      state.doc=doc;
      await thumbs(doc);
      if(epoch!==generation)return;
      await render();
      if(epoch!==generation)return;
      updateSummary();
      if(document.body.dataset.activeTool==='redact' && $('#processButton'))$('#processButton').disabled=false;
      if($('#redactionFind'))$('#redactionFind').disabled=false;
    }catch(e){
      if(epoch!==generation)return;
      reset();
      $('#redactHint').textContent='Falha ao abrir o PDF: '+(e.message||e);
    }
  }
  function reset(){generation++;pending=null;state.renderToken++;state.doc?.destroy?.();state.file=null;state.doc=null;state.page=1;state.boxes.clear();const t=$('#redactThumbs');if(t)t.innerHTML='';const b=$('#redactBase');if(b){b.width=1;b.height=1}drawOverlay();updateSummary()}
  async function thumbs(doc){const host=$('#redactThumbs');if(!host||!state.doc)return;host.innerHTML='';for(let n=1;doc===state.doc&&n<=doc.numPages;n++){const b=document.createElement('button');b.type='button';b.dataset.page=n;b.innerHTML=`<span>${n}</span><canvas></canvas>`;b.onclick=()=>go(n);host.appendChild(b);if(n<=30||n===state.page){const p=await state.doc.getPage(n),v=p.getViewport({scale:.18}),c=b.querySelector('canvas');c.width=Math.ceil(v.width);c.height=Math.ceil(v.height);await p.render({canvasContext:c.getContext('2d'),viewport:v}).promise;}}}
  async function go(n){if(!state.doc)return;state.page=Math.max(1,Math.min(state.doc.numPages,n));await render();document.querySelectorAll('#redactThumbs button').forEach(b=>b.classList.toggle('active',+b.dataset.page===state.page))}
  async function render(){if(!state.doc)return;const token=++state.renderToken,p=await state.doc.getPage(state.page),baseVp=p.getViewport({scale:1}),maxW=Math.min(900,Math.max(450,window.innerWidth*.48));state.scale=Math.min(1.5,maxW/baseVp.width);const vp=p.getViewport({scale:state.scale}),c=$('#redactBase'),o=$('#redactOverlay');c.width=o.width=Math.ceil(vp.width);c.height=o.height=Math.ceil(vp.height);await p.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;if(token!==state.renderToken)return;$('#redactPageLabel').textContent=`${state.page} / ${state.doc.numPages}`;drawOverlay();document.querySelectorAll('#redactThumbs button').forEach(b=>b.classList.toggle('active',+b.dataset.page===state.page))}
  function pos(e){const r=$('#redactOverlay').getBoundingClientRect();return{x:(e.clientX-r.left)*$('#redactOverlay').width/r.width,y:(e.clientY-r.top)*$('#redactOverlay').height/r.height}}
  function down(e){if(!state.doc)return;e.preventDefault();const p=pos(e);state.drawing={x:p.x,y:p.y,w:0,h:0};e.currentTarget.setPointerCapture?.(e.pointerId);drawOverlay()}
  function move(e){if(!state.drawing)return;const p=pos(e);state.drawing.w=p.x-state.drawing.x;state.drawing.h=p.y-state.drawing.y;drawOverlay()}
  function up(e){if(!state.drawing)return;const d=norm(state.drawing),o=$('#redactOverlay');state.drawing=null;if(d.w>5&&d.h>5)boxes(state.page).push({x:d.x/o.width,y:d.y/o.height,w:d.w/o.width,h:d.h/o.height,source:'manual'});drawOverlay();updateSummary()}
  function norm(b){return{x:Math.min(b.x,b.x+b.w),y:Math.min(b.y,b.y+b.h),w:Math.abs(b.w),h:Math.abs(b.h)}}
  function drawOverlay(){const o=$('#redactOverlay');if(!o)return;const x=o.getContext('2d');x.clearRect(0,0,o.width,o.height);x.fillStyle='rgba(17,24,39,.78)';x.strokeStyle='#ff315b';x.lineWidth=2;for(const b of boxes(state.page)){x.fillRect(b.x*o.width,b.y*o.height,b.w*o.width,b.h*o.height);x.strokeRect(b.x*o.width,b.y*o.height,b.w*o.width,b.h*o.height)}if(state.drawing){const d=norm(state.drawing);x.fillRect(d.x,d.y,d.w,d.h);x.strokeRect(d.x,d.y,d.w,d.h)}document.querySelectorAll('#redactThumbs button').forEach(btn=>{const n=+btn.dataset.page,c=state.boxes.get(n)?.length||0;btn.dataset.count=c;btn.title=c?`${c} área(s) marcada(s)`:`Página ${n}`})}
  function updateSummary(){const total=[...state.boxes.values()].reduce((n,a)=>n+a.length,0),pages=[...state.boxes.values()].filter(a=>a.length).length;const box=$('#redactionSummary');if(box)box.innerHTML=`<strong>${total} área(s) marcada(s)</strong><p>${pages} página(s) receberão reconstrução segura. Revise visualmente antes de exportar.</p>`}
  async function findText(){const doc=state.doc;if(!doc)return;const q=($('#redactionSearch')?.value||'').trim();if(!q)return alert('Informe um texto ou escolha um padrão.');const scope=$('#redactionSearchScope')?.value||'all',pagesToSearch=scope==='current'?[state.page]:Array.from({length:state.doc.numPages},(_,i)=>i+1),isRegex=$('#redactionRegex')?.checked;let re;try{re=isRegex?new RegExp(q,'giu'):null}catch(e){return alert('Expressão regular inválida.')}let found=0;for(const n of pagesToSearch){const page=await doc.getPage(n),vp=page.getViewport({scale:1}),tc=await page.getTextContent();if(doc!==state.doc)return;for(const item of tc.items){const txt=item.str||'',match=isRegex?re.test(txt):txt.toLocaleLowerCase('pt-BR').includes(q.toLocaleLowerCase('pt-BR'));if(isRegex)re.lastIndex=0;if(!match)continue;const m=window.pdfjsLib.Util.transform(vp.transform,item.transform),h=Math.max(8,Math.abs(item.height||m[3]||12)),w=Math.max(8,item.width||txt.length*h*.45),x=Math.max(0,m[4]),y=Math.max(0,m[5]-h);boxes(n).push({x:x/vp.width,y:y/vp.height,w:Math.min(w/vp.width,1-x/vp.width),h:Math.min(h/vp.height,1-y/vp.height),source:'text',text:txt});found++;}}drawOverlay();updateSummary();$('#redactHint').textContent=`${found} ocorrência(s) marcada(s). Revise todas as páginas antes da exportação.`}
  function cfg(){return{dpi:Number($('#redactionDpi')?.value||180),color:$('#redactionColor')?.value||'#000000',label:($('#redactionLabel')?.value||'').trim(),rasterAll:$('#redactionRasterAll')?.checked||false,report:$('#redactionReport')?.checked!==false}}
  async function canvasBlob(c,type='image/jpeg',q=.9){return await new Promise((res,rej)=>c.toBlob(b=>b?res(b):rej(new Error('Falha ao gerar imagem da página.')),type,q))}
  async function sha(file){try{const h=await crypto.subtle.digest('SHA-256',await file.arrayBuffer());return[...new Uint8Array(h)].map(x=>x.toString(16).padStart(2,'0')).join('')}catch{return null}}
  async function process({files,progress,cancelled}){if(files.length!==1)throw new Error('A censura definitiva trabalha com um PDF por vez.');await updatePlan(files);if(!state.doc||state.file!==files[0])throw new Error('Aguarde a abertura do PDF antes de censurar.');const c=cfg(),totalBoxes=[...state.boxes.values()].reduce((n,a)=>n+a.length,0);if(!totalBoxes&&!c.rasterAll)throw new Error('Marque ao menos uma área ou ative a reconstrução de todas as páginas.');const src=await window.PDFLib.PDFDocument.load(await files[0].arrayBuffer()),out=await window.PDFLib.PDFDocument.create(),report={version:'1.0',createdAt:new Date().toISOString(),source:files[0].name,sourceSha256:await sha(files[0]),settings:c,pages:[]};
    for(let i=0;i<src.getPageCount();i++){if(cancelled?.())throw new Error('Operação cancelada pelo usuário.');const pageNo=i+1,bs=state.boxes.get(pageNo)||[],rebuild=c.rasterAll||bs.length>0;if(!rebuild){const[p]=await out.copyPages(src,[i]);out.addPage(p);report.pages.push({page:pageNo,reconstructed:false,areas:0});}else{const p=await state.doc.getPage(pageNo),base=p.getViewport({scale:1}),scale=Math.min(c.dpi/72,2200/Math.max(base.width,base.height)),vp=p.getViewport({scale}),canvas=document.createElement('canvas');canvas.width=Math.ceil(vp.width);canvas.height=Math.ceil(vp.height);const x=canvas.getContext('2d',{alpha:false});x.fillStyle='#fff';x.fillRect(0,0,canvas.width,canvas.height);await p.render({canvasContext:x,viewport:vp}).promise;x.fillStyle=c.color;x.font=`bold ${Math.max(12,Math.round(canvas.width/70))}px Arial`;x.textAlign='center';x.textBaseline='middle';for(const b of bs){const rx=b.x*canvas.width,ry=b.y*canvas.height,rw=b.w*canvas.width,rh=b.h*canvas.height;x.fillRect(rx,ry,rw,rh);if(c.label){x.save();x.fillStyle=c.color.toLowerCase()==='#000000'?'#fff':'#000';x.fillText(c.label,rx+rw/2,ry+rh/2,Math.max(0,rw-8));x.restore();}}const blob=await canvasBlob(canvas,'image/jpeg',.92),img=await out.embedJpg(await blob.arrayBuffer()),size=src.getPage(i).getSize(),np=out.addPage([size.width,size.height]);np.drawImage(img,{x:0,y:0,width:size.width,height:size.height});report.pages.push({page:pageNo,reconstructed:true,areas:bs.length});}progress?.(Math.round((i+1)/src.getPageCount()*90));await new Promise(r=>setTimeout(r,0));}
    out.setTitle('');out.setAuthor('');out.setSubject('');out.setKeywords([]);out.setCreator('Central PDF');out.setProducer('Central PDF 1.0 - Censura definitiva');const pdf=await out.save({useObjectStreams:true});const base=files[0].name.replace(/\.[^.]+$/,'').replace(/[\\/:*?"<>|\u0000-\u001f]+/g,'_');const outputs=[{blob:new Blob([pdf],{type:'application/pdf'}),filename:`${base}_censurado.pdf`}];if(c.report){report.outputSha256=await (async()=>{try{const h=await crypto.subtle.digest('SHA-256',pdf);return[...new Uint8Array(h)].map(x=>x.toString(16).padStart(2,'0')).join('')}catch{return null}})();outputs.push({blob:new Blob([JSON.stringify(report,null,2)],{type:'application/json'}),filename:`${base}_relatorio_censura.json`})}state.last=report;return{outputs,message:`Censura concluída: ${report.pages.filter(p=>p.reconstructed).length} página(s) reconstruída(s) e ${totalBoxes} área(s) removida(s).`}}
  window.CentralPDFRedaction={mount,updatePlan,process,visible,getLast:()=>state.last};
})();
