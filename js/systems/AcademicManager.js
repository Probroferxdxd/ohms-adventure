import { ACADEMIC_CARDS } from '../data/academic.js';
import { renderCircuitDiagram } from '../renderers/CircuitDiagram.js';

const STORAGE_KEY = 'ohm-academic-records';
const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c]);
function readRecords() { try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch { return []; } }
function saveRecord(entry) { const records = readRecords(); records.push({ ...entry, source: 'simulación ideal', date: new Date().toISOString() }); localStorage.setItem(STORAGE_KEY, JSON.stringify(records)); }
function choiceButtons(items, name) { return items.map((x, i) => `<label class="academic-choice"><input type="radio" name="${name}" value="${i}"> ${escapeHtml(x)}</label>`).join(''); }
const fmt = (n) => Number.isFinite(n) ? Number(n.toFixed(3)).toString() : '0';

function simulatorMarkup() {
  return `<section class="lab-page is-active" data-page="simulator"><div class="lab-page-title"><div><p class="lab-eyebrow">01 / SIMULACIÓN IDEAL</p><h2>Simulador de circuitos</h2></div><span class="lab-status"><i></i> MODELO ESTABLE</span></div>
  <div class="lab-sim-grid"><div class="lab-main-column"><div class="lab-panel lab-circuit-panel"><div class="lab-panel-heading"><b>DIAGRAMA DEL CIRCUITO</b><label class="lab-switch"><input id="labSwitch" type="checkbox" checked><span></span> Interruptor</label></div><div id="labDiagram" class="lab-diagram"></div><div class="lab-metrics" id="labMetrics"></div></div>
  <div class="lab-panel lab-learn"><div><p class="lab-eyebrow">IDEA CLAVE</p><h3 id="labConceptTitle">Ley de Ohm</h3><p id="labConceptBody">La corriente aumenta con el voltaje y disminuye cuando aumenta la resistencia equivalente.</p></div><div id="labFormula" class="lab-formulas"></div></div></div>
  <aside class="lab-panel lab-controls"><p class="lab-eyebrow">BANCO DE PRUEBAS</p><label class="lab-field">Topología<select id="labTopology"><option value="simple">Circuito simple</option><option value="series">Resistencias en serie</option><option value="parallel">Resistencias en paralelo</option></select></label>
  ${[['Voltaje de fuente','labVoltage',1,24,12,'V'],['Resistencia R1','labR1',1,100,6,'Ω'],['Resistencia R2','labR2',1,100,3,'Ω'],['Tiempo','labTime',1,3600,60,'s']].map(([label,id,min,max,value,unit])=>`<div class="lab-slider-field"><label for="${id}">${label}</label><div><input id="${id}" type="range" min="${min}" max="${max}" value="${value}" step="1"><input id="${id}Num" type="number" min="${min}" max="${max}" value="${value}" step="1" aria-label="${label} numérico"><small>${unit}</small></div></div>`).join('')}
  <div class="lab-actions"><button id="labPower" class="button button-primary">ENERGIZAR CIRCUITO</button><button id="labReset" class="button button-quiet">REINICIAR PARÁMETROS</button><button id="labRecord" class="button button-outline">REGISTRAR EXPERIMENTO</button></div><p class="lab-note">Resultados calculados con un modelo ideal; no son mediciones de hardware real.</p></aside></div>
  <div class="lab-panel lab-practice"><div><p class="lab-eyebrow">MÉTODO CIENTÍFICO</p><h3>Predicción de corriente</h3><p>¿Qué ocurrirá con la intensidad si duplicas el voltaje y mantienes la resistencia?</p></div><label>Mi hipótesis<textarea id="labHypothesis" rows="2" placeholder="Escribe tu predicción"></textarea></label><div id="labObservation" class="lab-observation">Ajusta el voltaje para observar el resultado.</div></div></section>`;
}

function knowledgeMarkup() {
 const topics = [
  ['Ley de Ohm','V = I × R','Relaciona la diferencia de potencial, la corriente y la resistencia en un elemento óhmico.','Voltio (V), amperio (A), ohmio (Ω).','Una resistencia de 6 Ω conectada a 12 V conduce 2 A.','Fuentes de alimentación y resistores.'],
  ['Voltaje','V = E / q','Energía transferida por unidad de carga entre dos puntos.','Voltio (V).','Una fuente ideal mantiene 12 V entre sus terminales.','Baterías y cargadores.'],
  ['Intensidad de corriente','I = Δq / Δt','Cantidad de carga que atraviesa una sección por unidad de tiempo.','Amperio (A).','2 C que pasan en 1 s equivalen a 2 A.','Corriente de un dispositivo.'],
  ['Resistencia eléctrica','R = V / I','Oposición que presenta un elemento al paso de la corriente.','Ohmio (Ω).','12 V / 2 A = 6 Ω.','Limitación de corriente en circuitos.'],
  ['Serie y paralelo','Serie: Rₑq = ΣR · Paralelo: 1/Rₑq = Σ(1/R)','En serie circula la misma corriente; en paralelo las ramas comparten tensión.','Ohmio (Ω).','6 Ω y 3 Ω en serie suman 9 Ω; en paralelo equivalen a 2 Ω.','Iluminación y distribución eléctrica.'],
  ['Potencia eléctrica','P = V × I','Ritmo al que se transfiere energía eléctrica.','Vatio (W).','12 V × 2 A = 24 W.','Potencia nominal de aparatos.'],
  ['Energía eléctrica','E = P × t','Energía transferida durante un intervalo de tiempo.','Julio (J), Wh o kWh.','24 W durante 60 s transfieren 1440 J.','Consumo de energía.'],
  ['Efecto Joule','Q = I² × R × t','Calentamiento producido cuando la corriente atraviesa una resistencia.','Julio (J).','Una corriente mayor puede elevar el calor disipado en un resistor.','Estufas eléctricas y fusibles.'],
  ['Leyes de Kirchhoff','ΣI = 0 · ΣΔV = 0','Conservación de carga en nodos y de energía alrededor de lazos cerrados.','A y V.','La corriente que entra a un nodo es igual a la que sale.','Análisis de redes eléctricas.'],
  ['Circuitos mixtos','Reducción por grupos serie/paralelo','Combinan ramas en serie y en paralelo; se simplifican por etapas.','Ω, A, V.','R1 en serie con una rama R2∥R3.','Redes eléctricas reales simplificadas.'],
 ];
 return `<section class="lab-page" data-page="knowledge"><div class="lab-page-title"><div><p class="lab-eyebrow">02 / ARCHIVO CIENTÍFICO</p><h2>Base de conocimiento</h2></div><span class="lab-status">10 CONCEPTOS</span></div><div class="lab-knowledge-grid">${topics.map(([title,formula,definition,units,example,application],i)=>`<details class="lab-knowledge-card" ${i===0?'open':''}><summary><span class="lab-card-index">${String(i+1).padStart(2,'0')}</span><span>${title}</span><code>${formula}</code></summary><div class="lab-knowledge-body"><p>${definition}</p><p><b>Unidades</b> · ${units}</p><p><b>Ejemplo</b> · ${example}</p><p><b>Aplicación</b> · ${application}</p></div></details>`).join('')}<div class="lab-reference"><b>Referencias verificables</b><a href="https://openstax.org/details/books/college-physics-2e" target="_blank" rel="noreferrer">OpenStax · College Physics 2e</a><a href="https://phet.colorado.edu/en/simulations/circuit-construction-kit-dc" target="_blank" rel="noreferrer">PhET · Circuit Construction Kit: DC</a></div></div></section>`;
}

function experimentMarkup() {
 const cards=ACADEMIC_CARDS.map((c,i)=>`<option value="${i}">${escapeHtml(c.text)}</option>`).join('');
 return `<section class="lab-page" data-page="experiments"><div class="lab-page-title"><div><p class="lab-eyebrow">03 / ZONA DE EXPERIMENTACIÓN</p><h2>Prueba una hipótesis</h2></div><span class="lab-status">SIN PENALIZACIONES</span></div><div class="lab-experiment-grid"><article class="lab-panel lab-protocol"><p class="lab-eyebrow">PROTOCOLO · LEY DE OHM</p><ol><li>Pregunta: ¿cómo cambia I cuando cambia V?</li><li>Hipótesis: escribe tu predicción antes de cambiar variables.</li><li>Variables: ajusta voltaje y resistencia en el simulador.</li><li>Observación: compara la corriente inicial y final.</li><li>Interpretación: explica el resultado con I = V/R.</li><li>Conclusión: redacta qué aprendiste.</li></ol><label>Hipótesis<textarea id="experimentHypothesis" rows="3" placeholder="Creo que..."></textarea></label><label>Observaciones<textarea id="experimentObservation" rows="3" placeholder="Anota valores y cambios observados"></textarea></label><label>Conclusión<textarea id="experimentConclusion" rows="3" placeholder="La evidencia muestra que..."></textarea></label><p class="lab-note">Tu conclusión se guarda para revisión personal; no se califica automáticamente.</p><button id="saveExperiment" class="button button-primary">GUARDAR EN EL REGISTRO</button></article><article class="lab-panel"><p class="lab-eyebrow">EJERCICIO DE EVIDENCIA</p><h3>¿Dato, opinión o afirmación sin sustento?</h3><select id="cardSelect">${cards}</select><div class="academic-options">${choiceButtons(['Evidencia científica','Opinión','Afirmación sin sustento'],'classification')}</div><button id="classify" class="button button-outline button-small">REVISAR CLASIFICACIÓN</button><p id="academicResult" class="lab-observation" role="status"></p></article></div></section>`;
}

function logMarkup() {
 const data=readRecords();
 return `<section class="lab-page" data-page="log"><div class="lab-page-title"><div><p class="lab-eyebrow">04 / CUADERNO DE CAMPO</p><h2>Registro de investigación</h2></div><span class="lab-status">${data.length} REGISTROS</span></div><div class="lab-panel lab-log-panel"><div class="lab-log-actions"><p>Las prácticas del simulador están etiquetadas como simulaciones ideales.</p><div><button id="exportJson" class="button button-outline button-small">EXPORTAR JSON</button><button id="exportCsv" class="button button-outline button-small">EXPORTAR CSV</button></div></div><div class="lab-table-wrap"><table class="lab-table"><thead><tr><th>Fecha</th><th>Tipo</th><th>Circuito</th><th>V</th><th>R eq</th><th>I</th><th>P</th><th>Notas</th></tr></thead><tbody>${data.slice().reverse().map(x=>`<tr><td>${escapeHtml(new Date(x.date).toLocaleString())}</td><td>${escapeHtml(x.source||'práctica')}</td><td>${escapeHtml(x.topology||x.type||'—')}</td><td>${x.voltage==null?'—':`${escapeHtml(x.voltage)} V`}</td><td>${x.resistance==null?'—':`${escapeHtml(x.resistance)} Ω`}</td><td>${x.current==null?'—':`${escapeHtml(x.current)} A`}</td><td>${x.power==null?'—':`${escapeHtml(x.power)} W`}</td><td>${escapeHtml(x.hypothesis||x.observation||x.argument||'—')}</td></tr>`).join('')||'<tr><td colspan="8">Aún no hay registros. Ejecuta un experimento para empezar.</td></tr>'}</tbody></table></div><p class="lab-note">Registro local en este navegador. Las prácticas simuladas no equivalen a mediciones reales ni a calificaciones.</p></div></section>`;
}

function workshopMarkup() {
 return `<section class="lab-page" data-page="workshop"><div class="lab-page-title"><div><p class="lab-eyebrow">05 / BANCO DE CONSTRUCCIÓN</p><h2>Taller de circuitos</h2></div><span class="lab-status">INVENTARIO VIRTUAL</span></div><div class="lab-workshop-grid"><div class="lab-panel"><p class="lab-eyebrow">PLANTILLAS DISPONIBLES</p><h3>Construcción libre guiada</h3><p>Escoge una topología en el simulador para probar componentes virtuales y observar sus valores calculados.</p><div class="lab-template-list"><button data-template="simple">01 <span><b>Una resistencia</b><small>Fuente + R1 + interruptor</small></span></button><button data-template="series">02 <span><b>Rama en serie</b><small>R1 y R2 comparten corriente</small></span></button><button data-template="parallel">03 <span><b>Ramas paralelas</b><small>La corriente se divide entre resistencias</small></span></button></div></div><div class="lab-panel"><p class="lab-eyebrow">INVENTARIO DEL LABORATORIO</p><div class="lab-inventory"><div><span>FUENTES IDEALES</span><b>∞</b></div><div><span>RESISTENCIAS VIRTUALES</span><b>∞</b></div><div><span>INTERRUPTORES</span><b>∞</b></div></div><p class="lab-note">Los elementos son virtuales y no usan objetos, vidas, puntos ni Energy Bolts de la aventura.</p></div></div></section>`;
}

function wireSimulator(root, onNavigate) {
 const ids=['labVoltage','labR1','labR2','labTime'];
 const values=Object.fromEntries(ids.map(id=>[id,12])); values.labR1=6;values.labR2=3;values.labTime=60;
 let topology='simple', energized=true;
 const get=(id)=>Number(root.querySelector(`#${id}`).value);
 const update=()=>{
  topology=root.querySelector('#labTopology').value; energized=root.querySelector('#labSwitch').checked;
  const v=get('labVoltage'),r1=get('labR1'),r2=get('labR2'),t=get('labTime');
  root.querySelector('#labR2').closest('.lab-slider-field').hidden=topology==='simple';
  const req=topology==='series'?r1+r2:topology==='parallel'?1/(1/r1+1/r2):r1;
  const current=energized?v/req:0,power=energized?v*current:0,energy=power*t;
  const challenge={id:topology==='parallel'?'parallel':topology==='series'?'series':'ohm',unknown:'I = V / Rₑq',values:[`R1 = ${r1} Ω`,...(topology==='simple'?[]:[`R2 = ${r2} Ω`]),`V = ${v} V`]};
  root.querySelector('#labDiagram').innerHTML=renderCircuitDiagram(challenge,energized);
  root.querySelector('#labMetrics').innerHTML=[['TENSIÓN',fmt(v),'V','cyan'],['CORRIENTE',fmt(current),'A','yellow'],['R EQUIVALENTE',fmt(req),'Ω','violet'],['POTENCIA',fmt(power),'W','green'],['ENERGÍA',fmt(energy),'J','pink']].map(([n,val,u,c])=>`<div class="lab-metric ${c}"><small>${n}</small><b>${val}<i>${u}</i></b></div>`).join('');
  const formulas=energized?`<div><small>RELACIÓN</small><b>I = V / Rₑq</b></div><div><small>SUSTITUCIÓN</small><b>I = ${fmt(v)} / ${fmt(req)}</b></div><div><small>RESULTADO</small><b>I = ${fmt(current)} A</b></div><div><small>POTENCIA</small><b>P = ${fmt(v)} × ${fmt(current)} = ${fmt(power)} W</b></div><div><small>ENERGÍA</small><b>E = ${fmt(power)} × ${fmt(t)} = ${fmt(energy)} J</b></div>`:`<div><small>MEDICIÓN CON INTERRUPTOR ABIERTO</small><b>I = 0 A · P = 0 W · E = 0 J</b></div><div><small>REFERENCIA TEÓRICA, CIRCUITO CERRADO</small><b>I = ${fmt(v)} / ${fmt(req)} = ${fmt(v/req)} A</b></div>`;
  root.querySelector('#labFormula').innerHTML=formulas;
  const concept=topology==='series'?['Resistencias en serie','La misma corriente atraviesa todos los componentes y las caídas de tensión se reparten.']:topology==='parallel'?['Resistencias en paralelo','Cada rama recibe el voltaje de la fuente y la corriente total se divide.']:['Ley de Ohm','La corriente aumenta con el voltaje y disminuye cuando aumenta la resistencia equivalente.'];
  root.querySelector('#labConceptTitle').textContent=concept[0];root.querySelector('#labConceptBody').textContent=concept[1];
  const obs=root.querySelector('#labObservation');if(obs)obs.textContent=`${fmt(v)} V y ${fmt(req)} Ω producen ${fmt(current)} A${energized?'':' con el circuito desconectado; la medición es 0 A'}.`;

 };
 for(const id of ids){const slider=root.querySelector(`#${id}`),number=root.querySelector(`#${id}Num`);slider.addEventListener('input',()=>{number.value=slider.value;update()});number.addEventListener('input',()=>{const lo=Number(number.min),hi=Number(number.max),n=Number(number.value);if(Number.isFinite(n)&&n>=lo&&n<=hi){slider.value=number.value;update()}});number.addEventListener('change',()=>{let n=Number(number.value);if(!Number.isFinite(n))n=Number(slider.value);n=Math.min(Number(number.max),Math.max(Number(number.min),n));number.value=String(n);slider.value=String(n);update()});}
 root.querySelector('#labTopology').addEventListener('change',update);root.querySelector('#labSwitch').addEventListener('change',update);
 root.querySelector('#labPower').addEventListener('click',()=>{root.querySelector('#labSwitch').checked=!root.querySelector('#labSwitch').checked;update()});
 root.querySelector('#labReset').addEventListener('click',()=>{for(const [id,v] of Object.entries({labVoltage:12,labR1:6,labR2:3,labTime:60})){root.querySelector(`#${id}`).value=v;root.querySelector(`#${id}Num`).value=v;}root.querySelector('#labTopology').value='simple';root.querySelector('#labSwitch').checked=true;update()});
  root.querySelector('#labRecord').addEventListener('click',()=>{const v=get('labVoltage'),r1=get('labR1'),r2=get('labR2'),req=topology==='series'?r1+r2:topology==='parallel'?1/(1/r1+1/r2):r1,i=energized?v/req:0;saveRecord({type:'circuit-simulation',topology,voltage:v,resistances:topology==='simple'?[r1]:[r1,r2],resistance:req,current:i,power:energized?v*i:0,energy:energized?v*i*get('labTime'):0,participant:root.querySelector('#schoolContext')?.value||'',hypothesis:root.querySelector('#labHypothesis').value,status:energized?'energizado':'desconectado'});root.querySelector('#labObservation').textContent='Experimento registrado en el cuaderno local.';});
 root.querySelector('#classify').addEventListener('click',()=>{const card=ACADEMIC_CARDS[+root.querySelector('#cardSelect').value],choice=+root.querySelector('[name="classification"]:checked')?.value,expected={evidence:0,opinion:1,unsupported:2}[card.kind],ok=choice===expected;saveRecord({type:'evidence-classification',correct:ok,claim:card.text,classification:choice});root.querySelector('#academicResult').textContent=`${ok?'Clasificación correcta.':'Puedes intentarlo de nuevo.'} ${card.why}`;});
 root.querySelector('#saveExperiment').addEventListener('click',()=>{saveRecord({type:'scientific-method',topology:'Ohm',hypothesis:root.querySelector('#experimentHypothesis').value,observation:root.querySelector('#experimentObservation').value,conclusion:root.querySelector('#experimentConclusion').value});root.querySelector('#experimentConclusion').insertAdjacentHTML('afterend','<p class="lab-saved" role="status">Registro añadido al cuaderno de investigación.</p>');});
 root.querySelectorAll('[data-template]').forEach(b=>b.addEventListener('click',()=>{onNavigate('simulator');root.querySelector('#labTopology').value=b.dataset.template;update()}));
 update();
}

export function openAcademic(ui) {
 const pages={simulator:simulatorMarkup(),knowledge:knowledgeMarkup(),experiments:experimentMarkup(),log:logMarkup(),workshop:workshopMarkup()};
 const nav=[['simulator','◈','Simulador'],['knowledge','⌘','Biblioteca'],['experiments','◎','Experimentos'],['log','▤','Registro'],['workshop','⌂','Taller']];
 const shell=`<div class="academic-lab"><header class="lab-header"><div class="lab-brand"><span class="lab-brand-icon" aria-hidden="true">⌬</span><div><b>ACADEMIC LAB</b><small>OHM'S ADVENTURE / RESEARCH CENTER</small></div></div><div class="lab-header-status"><i></i> SISTEMA OPERATIVO</div><button class="lab-header-close" id="labHeaderClose" aria-label="Cerrar laboratorio">×</button></header><div class="lab-layout"><nav class="lab-nav" aria-label="Secciones del laboratorio"><p>ESTACIÓN DE INVESTIGACIÓN</p>${nav.map(([id,icon,label])=>`<button data-lab-nav="${id}" class="${id==='simulator'?'active':''}"><span aria-hidden="true">${icon}</span>${label}</button>`).join('')}<div class="lab-nav-note"><small>SESIÓN LOCAL</small><b>PRÁCTICA LIBRE</b><span>Sin coste de recursos</span></div></nav><main class="lab-content" id="labContent">${Object.values(pages).join('')}</main></div></div>`;
 ui.open(shell,()=>{});
 const root=document.querySelector('.academic-lab');const navigate=(id)=>{root.querySelectorAll('.lab-page').forEach(p=>p.classList.toggle('is-active',p.dataset.page===id));root.querySelectorAll('[data-lab-nav]').forEach(b=>{const active=b.dataset.labNav===id;b.classList.toggle('active',active);b.setAttribute('aria-current',active?'page':'false')});root.querySelector('#labContent').scrollTop=0;if(id==='log')refreshLog();};
 function refreshLog(){let active=root.querySelector('[data-page="log"]');if(!active)return;const fresh=logMarkup();active.outerHTML=fresh;active=root.querySelector('[data-page="log"]');active.querySelector('#exportJson').onclick=()=>download('ohm-academic-records.json',JSON.stringify(readRecords(),null,2),'application/json');active.querySelector('#exportCsv').onclick=()=>exportCsv();}
 root.querySelectorAll('[data-lab-nav]').forEach(b=>b.addEventListener('click',()=>navigate(b.dataset.labNav)));
 root.querySelector('#labHeaderClose').addEventListener('click',()=>ui.close());


 wireSimulator(root,navigate);
 const download=(name,content,type)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
 const exportCsv=()=>{const data=readRecords(),keys=[...new Set(data.flatMap(Object.keys))];download('ohm-academic-records.csv',[keys.join(','),...data.map(x=>keys.map(k=>'"'+String(x[k]??'').replaceAll('"','""')+'"').join(','))].join('\n'),'text/csv;charset=utf-8')};
 root.querySelector('[data-page="log"] #exportJson').onclick=()=>download('ohm-academic-records.json',JSON.stringify(readRecords(),null,2),'application/json');root.querySelector('[data-page="log"] #exportCsv').onclick=exportCsv;
}

export function openLibrary(ui) { openAcademic(ui);document.querySelector('[data-lab-nav="knowledge"]')?.click(); }
export function openResults(ui) { openAcademic(ui);document.querySelector('[data-lab-nav="log"]')?.click(); }





