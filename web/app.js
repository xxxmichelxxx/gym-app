(() => {
  'use strict';
  const $ = (s, root=document) => root.querySelector(s), $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const KEY='pulselog.data.v1';
  const catalog=Array.isArray(window.PULSELOG_EXERCISES)?window.PULSELOG_EXERCISES:[];
  const today=dateKey();
  const initialRoutines=[
    {id:'routine-push',name:'Push – Oberkörper',exercises:[{name:'Bankdrücken',sets:3,reps:8,weight:60,restSeconds:120},{name:'Schulterdrücken',sets:3,reps:10,weight:30,restSeconds:90},{name:'Seitheben',sets:3,reps:12,weight:8,restSeconds:60}]},
    {id:'routine-pull',name:'Pull – Rücken & Arme',exercises:[{name:'Latzug',sets:3,reps:10,weight:50,restSeconds:90},{name:'Rudern',sets:3,reps:10,weight:45,restSeconds:90},{name:'Bizepscurls',sets:3,reps:12,weight:12,restSeconds:60}]},
    {id:'routine-full',name:'Ganzkörper',exercises:[{name:'Kniebeugen',sets:3,reps:8,weight:60,restSeconds:120},{name:'Bankdrücken',sets:3,reps:8,weight:50,restSeconds:90},{name:'Rudern',sets:3,reps:10,weight:40,restSeconds:90}]}
  ];
  const seed={workouts:[{id:'demo-1',name:'Push – Oberkörper',date:shiftDate(-1),duration:58,exercises:['Bankdrücken — 4×8 × 60 kg','Schulterdrücken — 3×10 × 30 kg','Seitheben — 3×12 × 8 kg'],notes:'Gute Energie',volume:2700},{id:'demo-2',name:'Pull – Rücken & Arme',date:shiftDate(-3),duration:52,exercises:['Latzug — 4×10 × 50 kg','Rudern — 3×10 × 45 kg'],notes:'',volume:3350},{id:'demo-3',name:'Beine',date:shiftDate(-5),duration:64,exercises:['Kniebeugen — 4×8 × 70 kg','Beinpresse — 3×12 × 100 kg'],notes:'',volume:5840}],measurements:[{id:'m1',date:shiftDate(-20),weight:73.4,fat:19.2,waist:82,note:'',photo:''},{id:'m2',date:shiftDate(-13),weight:73.1,fat:'',waist:'',note:'',photo:''},{id:'m3',date:shiftDate(-6),weight:72.8,fat:18.9,waist:81.5,note:'',photo:''},{id:'m4',date:today,weight:72.6,fat:'',waist:'',note:'',photo:''}]};
  function dateKey(date=new Date()){const local=new Date(date.getTime()-date.getTimezoneOffset()*60000);return local.toISOString().slice(0,10)}
  function shiftDate(n){let d=new Date();d.setDate(d.getDate()+n);return dateKey(d)}
  let data;try{data=JSON.parse(localStorage.getItem(KEY))||seed}catch{data=seed}if(!Array.isArray(data.workouts)||!Array.isArray(data.measurements))data=seed;if(!Array.isArray(data.routines))data.routines=structuredClone(initialRoutines);if(!Array.isArray(data.exerciseLibrary))data.exerciseLibrary=[];
  for(const routine of data.routines)for(const ex of routine.exercises||[])if(!data.exerciseLibrary.some(x=>x.name.toLowerCase()===ex.name.toLowerCase()))data.exerciseLibrary.push({name:ex.name,muscle:ex.muscle||'',equipment:ex.equipment||''});
  let activeSession=null;try{activeSession=JSON.parse(localStorage.getItem(`${KEY}.active`))}catch{}
  const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(data));return true}catch{toast('Speicher voll. Entferne alte Fotos und versuche es erneut.');return false}};
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fmtDate=d=>{if(!d)return '—';let x=new Date(`${d}T12:00:00`);return x.toLocaleDateString('de-DE',{day:'numeric',month:'short',year:'numeric'})};
  const num=n=>Number(n||0).toLocaleString('de-DE',{maximumFractionDigits:1});
  const totalVolume=w=>Number(w.volume)||0;
  const elContent=$('#app-content');
  const splash=$('#splash');if(splash)window.setTimeout(()=>{splash.classList.add('splash-out');window.setTimeout(()=>splash.remove(),550)},1900);let page=activeSession?'workouts':'home',toastTimer,clockTimer=null,editingRoutineId=null,exerciseTarget='routine',statsRange='week',exerciseRange='all',exerciseMetric='',selectedExerciseName='',detailMediaUrls=[];
  function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2700)}
  function sortedWorkouts(){return [...data.workouts].sort((a,b)=>b.date.localeCompare(a.date))}
  function exerciseDefinition(ex){return data.exerciseLibrary.find(x=>x.name.toLowerCase()===String(ex.name||'').toLowerCase())||catalog.find(x=>x.name.toLowerCase()===String(ex.name||'').toLowerCase())||ex}
  function exerciseType(ex){return exerciseDefinition(ex).type||ex.type||'weight_reps'}
  const metricNames={weight_reps:[['weight','KG'],['reps','WIEDERHOLUNGEN']],reps:[['reps','WIEDERHOLUNGEN']],time:[['timeSeconds','ZEIT · SEK']],distance_time:[['distance','STRECKE · KM'],['timeSeconds','ZEIT · SEK']],calories:[['calories','KCAL']]};
  function rangeStart(range=statsRange){if(range==='all')return '0000-01-01';const now=new Date();if(range==='week')now.setDate(now.getDate()-((now.getDay()+6)%7));else if(range==='month'||range==='3months'){const day=now.getDate();now.setDate(1);now.setMonth(now.getMonth()-(range==='month'?1:3));now.setDate(Math.min(day,new Date(now.getFullYear(),now.getMonth()+1,0).getDate()))}else if(range==='year'){const month=now.getMonth(),day=now.getDate();now.setFullYear(now.getFullYear()-1);if(now.getMonth()!==month)now.setDate(0);else now.setDate(day)}return dateKey(now)}
  function filteredWorkouts(range=statsRange){const from=rangeStart(range);return data.workouts.filter(w=>w.date>=from&&w.date<=today)}
  function rangeControls(){const options=[['week','Woche'],['month','Monat'],['3months','3 Monate'],['year','Jahr'],['all','Gesamt']];return `<div class="range-switch" role="group" aria-label="Zeitraum wählen">${options.map(([id,label])=>`<button class="range-option ${statsRange===id?'selected':''}" data-action="stats-range" data-range="${id}">${label}</button>`).join('')}</div>`}
  const persistSession=()=>{try{activeSession?localStorage.setItem(`${KEY}.active`,JSON.stringify(activeSession)):localStorage.removeItem(`${KEY}.active`)}catch{}};
  function workoutStreak(){const dates=new Set(data.workouts.map(w=>w.date));let cursor=dates.has(today)?today:shiftDate(-1),count=0;while(dates.has(cursor)){count++;const previous=new Date(`${cursor}T12:00:00`);previous.setDate(previous.getDate()-1);cursor=dateKey(previous)}return count}
  function weightChart(){const points=[...data.measurements].filter(m=>Number(m.weight)>0).sort((a,b)=>a.date.localeCompare(b.date)).slice(-8);if(!points.length)return '<div class="empty">Füge Messungen hinzu, um deinen Verlauf zu sehen.</div>';let vals=points.map(p=>Number(p.weight)),min=Math.min(...vals)-1,max=Math.max(...vals)+1;if(max-min<2){min-=1;max+=1}let coords=vals.map((v,i)=>[25+i*(350/Math.max(1,vals.length-1)),145-((v-min)/(max-min))*112]);let line=coords.map((p,i)=>`${i?'L':'M'}${p[0]} ${p[1]}`).join(' '),area=`${line} L${coords.at(-1)[0]} 158 L${coords[0][0]} 158 Z`;return `<div class="chart"><svg viewBox="0 0 400 170" preserveAspectRatio="none" aria-label="Gewichtsverlauf"><defs><linearGradient id="fade" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#b7f36b" stop-opacity=".2"/><stop offset="1" stop-color="#b7f36b" stop-opacity="0"/></linearGradient></defs>${[35,75,115,155].map(y=>`<path class="chart-grid" d="M0 ${y}H400"/>`).join('')}<path class="chart-fill" d="${area}"/><path class="chart-line" d="${line}"/>${coords.map(([x,y])=>`<circle class="chart-dot" cx="${x}" cy="${y}" r="4"/>`).join('')}</svg></div><div class="chart-labels">${points.map(p=>`<span>${fmtDate(p.date).replace(/\s\d{4}$/,'')}</span>`).join('')}</div>`}
  function workoutRow(w){let vol=totalVolume(w),logged=w.exerciseLogs||[],count=logged.length||(w.exercises||[]).length;return `<article class="workout-card clickable" role="button" tabindex="0" data-action="view-workout" data-id="${esc(w.id)}"><div class="workout-icon">↗</div><div class="workout-row-main"><h3>${esc(w.name||'Training')}</h3><p>${fmtDate(w.date)} · ${Number(w.duration)||'—'} Min. · ${count} Übungen</p></div><div class="workout-volume">${vol?`${num(vol)} kg`:''}<small>${esc((logged.length?logged.map(x=>x.name):w.exercises||[]).slice(0,2).join(' · '))}</small></div><span class="row-arrow">›</span></article>`}
  function renderHome(){
    const workouts=sortedWorkouts(),period=filteredWorkouts(),weekCount=workouts.filter(w=>w.date>=rangeStart('week')).length;
    const latest=[...data.measurements].filter(m=>Number(m.weight)>0).sort((a,b)=>b.date.localeCompare(a.date)),current=latest[0],prev=latest[1],diff=current&&prev?Number(current.weight)-Number(prev.weight):0;
    const rangeLabels={week:'diese Woche',month:'letzten Monat','3months':'letzten 3 Monaten',year:'dieses Jahr',all:'insgesamt'},label=rangeLabels[statsRange]||'diese Woche';
    const currentPeriodLabel=statsRange==='week'?'Diese Woche':statsRange==='month'?'Letzter Monat':statsRange==='3months'?'Letzte 3 Monate':statsRange==='year'?'Dieses Jahr':'Gesamter Zeitraum';
    const dates=new Set(period.map(w=>w.date));
    elContent.innerHTML=`<section class="welcome"><div><div class="eyebrow">${new Date().toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long'})}</div><h1>Violet Forge</h1><p>Dein Training, deine Routinen und dein Fortschritt.</p></div><button class="btn primary" data-action="new-workout">＋ Training starten <span>↗</span></button></section>${rangeControls()}<section class="stats"><article class="stat-card"><div class="stat-top">Training · ${currentPeriodLabel}<span class="stat-icon">▤</span></div><div class="stat-value">${period.length}</div><div class="stat-sub">Einheiten ${label}</div></article><article class="stat-card"><div class="stat-top">Alle Trainings<span class="stat-icon">∞</span></div><div class="stat-value">${data.workouts.length}</div><div class="stat-sub">Seit dem ersten Eintrag</div></article><article class="stat-card"><div class="stat-top">Aktuelle Serie<span class="stat-icon">♨</span></div><div class="stat-value">${workoutStreak()} <small style="font-size:14px">Tage</small></div><div class="stat-sub">Trainingstage in Folge</div></article><article class="stat-card"><div class="stat-top">Körpergewicht<span class="stat-icon">⌁</span></div><div class="stat-value">${current?`${num(current.weight)} <small style="font-size:14px">kg</small>`:'—'}</div><div class="stat-sub">${current?`${diff<0?'↓':diff>0?'↑':'→'} ${Math.abs(diff).toLocaleString('de-DE',{maximumFractionDigits:1})} kg zur letzten Messung`:'Noch keine Messung'}</div></article></section><div class="section-head"><h2>Dein Überblick</h2><button class="text-btn" data-page="progress">Fortschritt ansehen →</button></div><section class="grid-main"><article class="panel"><div class="panel-title"><h3>Gewichtsverlauf</h3><span>Letzte Messungen</span></div>${weightChart()}</article><article class="panel"><div class="panel-title"><h3>Trainings ${label}</h3><span>${period.length} Einheiten</span></div><div class="streak"><span class="streak-icon">✦</span><div><b>${period.length} Training${period.length===1?'':'s'}</b><small>${data.workouts.length} insgesamt · ${num(period.reduce((sum,w)=>sum+(Number(w.duration)||0),0))} Trainingsminuten im Zeitraum</small></div></div>${statsRange==='week'?`<div class="week">${['Mo','Di','Mi','Do','Fr','Sa','So'].map((d,i)=>{let dt=new Date();dt.setDate(dt.getDate()-((dt.getDay()+6)%7)+i);let key=dateKey(dt);return `<div class="day ${dates.has(key)?'done':''} ${key===today?'today':''}">${d}<i>${dates.has(key)?'✓':dt.getDate()}</i></div>`}).join('')}</div>`:''}<button class="btn secondary" style="width:100%" data-action="new-workout">＋ Training eintragen</button></article></section><div class="section-head"><h2>Letzte Trainings</h2><button class="text-btn" data-page="workouts">Alle ansehen →</button></div><section class="list">${workouts.length?workouts.slice(0,4).map(workoutRow).join(''):'<div class="panel empty">Noch keine Trainings. Starte deine erste Einheit.</div>'}</section><section class="feature-row"><article class="feature"><span class="feature-badge">KÖRPERDATEN</span><h3>Dein Fortschritt in Bildern</h3><p>Dokumentiere Messwerte und Fotos über die Zeit.</p><button class="btn secondary" data-page="body">Messung hinzufügen <span>↗</span></button></article><article class="feature"><span class="feature-badge">MICHEL FITNESS ASSISTENT</span><h3>Einfach beschreiben</h3><p>Schreib Messwerte in eigenen Worten und lass Zahlen erkennen.</p><button class="btn secondary" data-action="open-ai">Notiz dokumentieren <span>✦</span></button></article></section>`;
  }
    function routineCard(r){const sets=r.exercises.reduce((n,x)=>n+Number(x.sets||0),0);return `<article class="workout-card routine-card"><div class="routine-icon">▤</div><div class="routine-details"><h3>${esc(r.name)}</h3><p>${r.exercises.length} Übungen · ${sets} Sätze</p></div><div class="routine-actions"><button class="btn secondary" data-action="edit-routine" data-id="${esc(r.id)}">Bearbeiten</button><button class="btn primary" data-action="start-routine" data-id="${esc(r.id)}">Starten <span>▶</span></button><button class="remove-exercise" aria-label="Routine löschen" title="Routine löschen" data-action="delete-routine" data-id="${esc(r.id)}">×</button></div></article>`}
  function renderWorkouts(){
    if(activeSession){renderActiveWorkout();return}
    const workouts=sortedWorkouts();
    elContent.innerHTML=`<section class="page-header"><div><div class="eyebrow">DEIN TRAINING</div><h1>Workouts</h1><p>Routine auswählen oder ein leeres Training starten.</p></div><div class="mini-actions"><button class="btn secondary" data-action="new-routine">＋ Routine erstellen</button><button class="btn primary" data-action="new-workout">Leeres Workout <span>▶</span></button></div></section><div class="section-head"><h2>Meine Routinen <span style="color:var(--muted);font:400 12px 'DM Sans'">(${data.routines.length})</span></h2><button class="text-btn" data-action="new-routine">＋ Neue Routine</button></div><section class="list">${data.routines.length?data.routines.map(routineCard).join(''):'<div class="panel empty">Erstelle eine Routine, damit du sie später mit einem Tipp starten kannst.</div>'}</section><div class="section-head"><h2>Letzte Workouts <span style="color:var(--muted);font:400 12px 'DM Sans'">(${workouts.length})</span></h2><button class="text-btn" data-action="open-import">Hevy-Daten importieren ⇧</button></div><section class="list">${workouts.length?workouts.map(workoutRow).join(''):'<div class="panel empty">Noch keine Workouts gespeichert.</div>'}</section>`;
  }
  function clockText(seconds){const s=Math.max(0,Math.floor(seconds)),m=Math.floor(s/60);return `${String(m).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`}
  function renderActiveWorkout(){
    const session=activeSession;
    const elapsed=Math.max(0,Math.floor((Date.now()-session.startedAt)/1000));
    const restLeft=session.rest?Math.max(0,Math.ceil((session.rest.endsAt-Date.now())/1000)):0;
    const exerciseHtml=session.exercises.map((exercise,ei)=>{
      const fields=metricNames[exerciseType(exercise)]||metricNames.weight_reps,definition=exerciseDefinition(exercise),cover=definition.cover?`<img class="exercise-cover-thumb" src="${definition.cover}" alt="">`:'';
      const last=lastExerciseLog(exercise.name),previous=last?`Letztes Mal (${fmtDate(last.workout.date)}): ${last.exercise.sets.map(setSummary).join(' · ')}`:'Noch kein früheres Training';
      const setsHtml=exercise.sets.map((set,si)=>{
        const feedback=set.completed?setFeedback(exercise,si,ei):null;
        const feedbackHtml=setFeedbackMarkup(feedback);
        return `<div class="set-entry"><div class="set-row metric-set-grid ${set.completed?'completed':''}" style="grid-template-columns:30px repeat(${fields.length},minmax(0,1fr)) 42px 38px"><span class="set-number">${si+1}</span>${fields.map(([key,label])=>`<input type="number" min="0" step="${key==='weight'?'.5':key==='reps'||key==='calories'?'1':'.01'}" aria-label="${label} Satz ${si+1}" placeholder="${key==='timeSeconds'?'Sek.':key==='distance'?'km':''}" value="${set[key]??''}" data-metric="${key}" data-set-index="${ei}:${si}">`).join('')}<button class="set-check" aria-label="${set.completed?'Satz abhaken zurücknehmen':'Satz als fertig abhaken'}" title="${set.completed?'Zurücknehmen':'Satz fertig'}" data-action="complete-set" data-exercise="${ei}" data-set="${si}">${set.completed?'✓':'○'}</button><button class="set-remove" aria-label="Satz ${si+1} entfernen" title="Satz entfernen" data-action="remove-set" data-exercise="${ei}" data-set="${si}" ${exercise.sets.length<=1?'disabled':''}>−</button></div>${feedbackHtml}</div>`;
      }).join('');
      return `<article class="exercise-log"><div class="exercise-log-head"><div class="exercise-title-row">${cover}<div><h3><button class="exercise-name-link" data-action="exercise-stats" data-name="${esc(exercise.name)}">${esc(exercise.name)}</button></h3><div class="muted" style="font-size:12px">${exercise.sets.length} Sätze · ${esc(exercise.muscle||definition.muscle||'')} · ${esc(exercise.equipment||definition.equipment||'')}</div></div></div><label class="rest-setting">Pause <input type="number" min="0" max="900" step="15" value="${Number(exercise.restSeconds)||0}" data-rest-exercise="${ei}"> s</label></div><div class="previous-set-line">${esc(previous)}</div><div class="set-head metric-set-grid" style="grid-template-columns:30px repeat(${fields.length},minmax(0,1fr)) 42px 38px"><span>SATZ</span>${fields.map(([,label])=>`<span>${label}</span>`).join('')}<span>FERTIG</span><span></span></div>${setsHtml}<button class="small-link" data-action="add-set" data-exercise="${ei}">＋ Satz hinzufügen</button></article>`;
    }).join('');
    const totalSets=session.exercises.reduce((n,ex)=>n+ex.sets.length,0),doneSets=session.exercises.reduce((n,ex)=>n+ex.sets.filter(x=>x.completed).length,0),pct=totalSets?Math.round(doneSets/totalSets*100):0;
    const progressHtml=`<section class="workout-progress ${totalSets&&doneSets===totalSets?'done':''}"><div class="workout-progress-text"><b>${doneSets} / ${totalSets} Sätze</b><span>${pct} %</span></div><div class="workout-progress-track" role="progressbar" aria-label="Sätze erledigt" aria-valuemin="0" aria-valuemax="${totalSets}" aria-valuenow="${doneSets}"><div class="workout-progress-fill" style="width:${pct}%"></div></div></section>`;
    elContent.innerHTML=`<section class="active-workout-top"><div><div class="eyebrow">${session.routineId?'ROUTINE':'FREIES WORKOUT'} · ${fmtDate(session.date)}</div><h1>${esc(session.name)}</h1><span class="muted">Trainingszeit <b id="workout-elapsed" class="active-workout-clock">${clockText(elapsed)}</b></span></div><button class="btn secondary" data-action="cancel-workout">Verwerfen</button></section>${progressHtml}<section id="rest-card" class="active-timer ${session.rest&&restLeft===0?'finished':''}"><div><div class="active-timer-label">${session.rest?'PAUSE LÄUFT':'PAUSENTIMER'}</div><div id="rest-countdown" class="active-timer-value">${session.rest?clockText(restLeft):'—:—'}</div><div id="rest-hint" class="active-timer-label">${session.rest?'Zwischen den Sätzen':'Satz abhaken, dann startet die Pause'}</div></div><div class="timer-buttons"><button data-action="rest-minus" ${session.rest?'':'disabled'}>−15 s</button><button data-action="rest-plus" ${session.rest?'':'disabled'}>+15 s</button><button data-action="rest-skip" ${session.rest?'':'disabled'}>Überspringen</button></div></section><section>${exerciseHtml||'<div class="panel empty">Füge deine erste Übung hinzu.</div>'}<button class="btn secondary" data-action="add-active-exercise">＋ Übung hinzufügen</button></section><label style="display:block;margin-top:14px;font-size:12px;color:var(--muted)">Workout-Notiz<textarea rows="2" id="active-notes" placeholder="Wie lief das Training?">${esc(session.notes||'')}</textarea></label><div class="active-bottom"><button class="btn primary" data-action="finish-workout">Workout beenden <span>✓</span></button></div>`;
  }
  function renderProgress(){
    const measurements=[...data.measurements].sort((a,b)=>b.date.localeCompare(a.date)),valid=measurements.filter(m=>Number(m.weight)>0),latest=valid[0],first=valid.at(-1),change=latest&&first?Number(latest.weight)-Number(first.weight):0,period=filteredWorkouts();
    const exerciseNames=[...new Set([...catalog,...data.exerciseLibrary,...data.workouts.flatMap(w=>(w.exerciseLogs||[]).map(ex=>({name:ex.name})))].map(ex=>ex.name))].sort((a,b)=>a.localeCompare(b,'de'));
    elContent.innerHTML=`<section class="page-header"><div><div class="eyebrow">KONSTANZ ZAHLT SICH AUS</div><h1>Fortschritt</h1><p>Trainingsverlauf, persönliche Rekorde und Körperdaten.</p></div><button class="btn primary" data-action="new-body">＋ Messung eintragen</button></section>${rangeControls()}<section class="stats"><article class="stat-card"><div class="stat-top">Trainings im Zeitraum<span class="stat-icon">▤</span></div><div class="stat-value">${period.length}</div><div class="stat-sub">${statsRange==='all'?'Alle Einheiten':statsRange==='week'?'Diese Woche':statsRange==='month'?'Letzter Monat':statsRange==='3months'?'Letzte 3 Monate':'Dieses Jahr'}</div></article><article class="stat-card"><div class="stat-top">Alle Trainings<span class="stat-icon">∞</span></div><div class="stat-value">${data.workouts.length}</div><div class="stat-sub">Seit Trainingsbeginn</div></article><article class="stat-card"><div class="stat-top">Aktuelles Gewicht<span class="stat-icon">⌁</span></div><div class="stat-value">${latest?`${num(latest.weight)} <small style="font-size:14px">kg</small>`:'—'}</div><div class="stat-sub">${latest?fmtDate(latest.date):'Noch keine Messung'}</div></article><article class="stat-card"><div class="stat-top">Veränderung<span class="stat-icon">↗</span></div><div class="stat-value">${latest&&first?`${change>0?'+':''}${num(change)} <small style="font-size:14px">kg</small>`:'—'}</div><div class="stat-sub">Seit erster Messung</div></article></section><div class="section-head"><h2>Übungsfortschritt & Rekorde</h2></div><section class="panel exercise-picker-panel"><label>Übung auswählen<select id="exercise-stat-select"><option value="">Übung suchen …</option>${exerciseNames.map(name=>`<option value="${esc(name)}">${esc(name)}</option>`).join('')}</select></label><div class="exercise-quick-grid">${exerciseNames.filter(name=>exerciseHistory(name).length).slice(0,10).map(name=>`<button class="exercise-quick" data-action="exercise-stats" data-name="${esc(name)}"><span>${esc(name)}</span><small>${exerciseHistory(name).length} Einheiten</small></button>`).join('')||'<p class="muted">Nach deinen ersten Workouts erscheinen hier Übungs-Verläufe und Bestleistungen.</p>'}</div></section><div class="section-head"><h2>Körpergewicht</h2><span class="muted">Alle eingetragenen Werte</span></div><section class="panel">${weightChart()}</section><div class="section-head"><h2>Messhistorie</h2><button class="text-btn" data-page="body">Körperdaten verwalten →</button></div><section class="panel" style="overflow-x:auto"><table class="table"><thead><tr><th>DATUM</th><th>GEWICHT</th><th>KÖRPERFETT</th><th>TAILLE</th></tr></thead><tbody>${measurements.map(m=>`<tr><td>${fmtDate(m.date)}</td><td>${m.weight?`${num(m.weight)} kg`:'—'}</td><td>${m.fat?`${num(m.fat)} %`:'—'}</td><td>${m.waist?`${num(m.waist)} cm`:'—'}</td></tr>`).join('')||'<tr><td colspan="4">Noch keine Messungen eingetragen.</td></tr>'}</tbody></table></section>`;
  }
    function renderBody(){let ms=[...data.measurements].sort((a,b)=>b.date.localeCompare(a.date)),latest=ms[0]||{},photos=ms.filter(m=>m.photo),extraKeys=[...new Set(ms.flatMap(m=>Object.keys(m.extra||{})))],label=k=>k.replace(/_/g,' ').replace(/\b\w/g,c=>c.toUpperCase()),displayExtra=(m,k)=>{let v=m.extra?.[k];return v===undefined?'—':`${num(v)}${/(weight|mass)/i.test(k)?' kg':/(percent|fat)/i.test(k)?' %':' cm'}`};elContent.innerHTML=`<section class="page-header"><div><div class="eyebrow">DEIN KÖRPER, DEINE DATEN</div><h1>Körperdaten</h1><p>Messwerte und Fortschrittsfotos sicher auf diesem Gerät dokumentieren.</p></div><div class="mini-actions"><button class="btn secondary" data-action="open-ai">✦ Eingabehilfe</button><button class="btn primary" data-action="new-body">＋ Messung</button></div></section><section class="metric-grid"><article class="metric-card"><label>GEWICHT</label><strong>${latest.weight?`${num(latest.weight)} kg`:'—'}</strong><small>${latest.date?fmtDate(latest.date):'Noch kein Wert'}</small></article><article class="metric-card"><label>KÖRPERFETT</label><strong>${latest.fat?`${num(latest.fat)} %`:'—'}</strong><small>${latest.date?fmtDate(latest.date):'Optional'}</small></article><article class="metric-card"><label>TAILLE</label><strong>${latest.waist?`${num(latest.waist)} cm`:'—'}</strong><small>${latest.date?fmtDate(latest.date):'Optional'}</small></article>${extraKeys.slice(0,3).map(k=>`<article class="metric-card"><label>${esc(label(k).toUpperCase())}</label><strong>${displayExtra(latest,k)}</strong><small>${latest.date?fmtDate(latest.date):''}</small></article>`).join('')}</section><div class="body-grid"><div><section class="panel"><div class="panel-title"><h3>Messhistorie</h3><span>${ms.length} Einträge</span></div><div style="overflow-x:auto"><table class="table"><thead><tr><th>DATUM</th><th>GEWICHT</th><th>KÖRPERFETT</th><th>TAILLE</th>${extraKeys.map(k=>`<th>${esc(label(k).toUpperCase())}</th>`).join('')}</tr></thead><tbody>${ms.map(m=>`<tr><td>${fmtDate(m.date)}</td><td>${m.weight!==''&&m.weight!=null?`${num(m.weight)} kg`:'—'}</td><td>${m.fat!==''&&m.fat!=null?`${num(m.fat)} %`:'—'}</td><td>${m.waist!==''&&m.waist!=null?`${num(m.waist)} cm`:'—'}</td>${extraKeys.map(k=>`<td>${displayExtra(m,k)}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${4+extraKeys.length}">Noch keine Werte.</td></tr>`}</tbody></table></div></section><section class="panel" style="margin-top:13px"><div class="panel-title"><h3>Fortschrittsfotos</h3><span>${photos.length} Fotos</span></div><div class="photo-grid">${photos.map(m=>`<img class="photo" src="${m.photo}" alt="Fortschrittsfoto vom ${esc(fmtDate(m.date))}" title="${esc(fmtDate(m.date))}">`).join('')}<button class="photo-placeholder" data-action="new-body"><span>＋</span>Foto hinzufügen</button></div></section></div><section class="panel"><div class="panel-title"><h3>Hevy-Messwerte</h3><span>LOKAL</span></div><p class="muted">Körpermessungen und zusätzliche Umfänge aus measurement_data.csv erscheinen in der Messhistorie. Trainings und Übungen importierst du separat über workout_data.csv.</p><div class="streak" style="margin-top:14px"><span class="streak-icon">🔒</span><div><b>Privat auf deinem Gerät</b><small>Messwerte und Fotos werden lokal gespeichert.</small></div></div></section></div>`}
  function render(){let names={home:'Übersicht',workouts:activeSession?'Aktives Workout':'Training',progress:'Fortschritt',body:'Körperdaten'};$('#page-name').textContent=names[page]||'Training';$$('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.page===page));({home:renderHome,workouts:renderWorkouts,progress:renderProgress,body:renderBody}[page]||renderWorkouts)();if(activeSession)updateClock()}
  function openDialog(id){const d=$(id);if(d.showModal)d.showModal();else d.setAttribute('open','')}
  function setDate(form){const input=$('[name="date"]',form);if(input)input.value=today}
  function openWorkout(name=''){let f=$('#workout-form');f.reset();setDate(f);if(name){f.elements.name.value=name;const routines={'Push – Oberkörper':['Bankdrücken — 3×8 × 60 kg','Schulterdrücken — 3×10 × 30 kg','Seitheben — 3×12 × 8 kg'],'Pull – Rücken & Arme':['Latzug — 3×10 × 50 kg','Rudern — 3×10 × 45 kg','Bizepscurls — 3×12 × 12 kg'],'Ganzkörper':['Kniebeugen — 3×8 × 60 kg','Bankdrücken — 3×8 × 50 kg','Rudern — 3×10 × 40 kg']};f.elements.exercises.value=(routines[name]||[]).join('\n')}openDialog('#workout-dialog')}
  function startWorkout(routine=null){
    persist();const source=routine||{name:'Freies Workout',exercises:[]};
    activeSession={id:crypto.randomUUID?.()||String(Date.now()),routineId:routine?.id||'',name:source.name,date:today,startedAt:Date.now(),notes:'',rest:null,exercises:(source.exercises||[]).map(ex=>({...exerciseDefinition(ex),...ex,type:exerciseType(ex),restSeconds:Number(ex.restSeconds)||90,sets:Array.from({length:Math.max(1,Number(ex.sets)||1)},()=>({weight:ex.weight??'',reps:ex.reps??8,timeSeconds:ex.timeSeconds??'',distance:ex.distance??'',calories:ex.calories??'',completed:false}))}))};
    page='workouts';persistSession();render();startClock();
  }
  function routineTargetMarkup(ex,type){if(type==='weight_reps')return `<label>Wdh. Ziel<input class="routine-target-reps" type="number" min="1" max="200" value="${Number(ex.reps)||8}"></label><label>Gewicht (kg)<input class="routine-target-weight" type="number" min="0" step="0.5" value="${ex.weight??''}" placeholder="—"></label>`;if(type==='reps')return `<label>Wdh. Ziel<input class="routine-target-reps" type="number" min="1" max="200" value="${Number(ex.reps)||8}"></label>`;if(type==='time')return `<label>Zeit (Sek.)<input class="routine-target-time" type="number" min="1" step="1" value="${ex.timeSeconds??''}" placeholder="z. B. 60"></label>`;if(type==='distance_time')return `<label>Strecke (km)<input class="routine-target-distance" type="number" min="0.01" step="0.01" value="${ex.distance??''}" placeholder="z. B. 5"></label><label>Zeit (Min.)<input class="routine-target-time" type="number" min="0.1" step="0.1" value="${ex.timeMinutes??(ex.timeSeconds?Number(ex.timeSeconds)/60:'')}" placeholder="z. B. 30"></label>`;return `<label>Ziel (kcal)<input class="routine-target-calories" type="number" min="1" step="1" value="${ex.calories??''}" placeholder="z. B. 250"></label>`}
  function routineExerciseMarkup(ex={}){const type=ex.type||exerciseType(ex);return `<div class="routine-exercise"><div class="routine-exercise-top"><input class="routine-exercise-name" list="exercise-library-options" value="${esc(ex.name||'')}" placeholder="Übung suchen oder Namen eingeben" maxlength="70"><button type="button" class="remove-exercise" data-action="remove-routine-exercise" aria-label="Übung entfernen">×</button></div><div class="routine-exercise-fields"><label>Messart<select class="routine-exercise-type"><option value="weight_reps" ${type==='weight_reps'?'selected':''}>Gewicht + Wdh.</option><option value="reps" ${type==='reps'?'selected':''}>Wiederholungen</option><option value="time" ${type==='time'?'selected':''}>Zeit</option><option value="distance_time" ${type==='distance_time'?'selected':''}>Strecke + Zeit</option><option value="calories" ${type==='calories'?'selected':''}>Kalorien</option></select></label><label>Sätze<input class="routine-exercise-sets" type="number" min="1" max="20" value="${Number(ex.sets)||3}"></label><div class="routine-target-fields">${routineTargetMarkup(ex,type)}</div><label>Pause (Sek.)<input class="routine-exercise-rest" type="number" min="0" max="900" step="15" value="${Number(ex.restSeconds)||90}"></label></div></div>`}
  function addRoutineExercise(ex={}){$('#routine-exercises').insertAdjacentHTML('beforeend',routineExerciseMarkup(ex));$$('.routine-exercise-name',$('#routine-exercises')).at(-1)?.focus()}
  function openRoutineEditor(id=''){
    editingRoutineId=id;const form=$('#routine-form'),routine=data.routines.find(r=>r.id===id);form.reset();$('#routine-exercises').innerHTML='';
    $('#routine-dialog-title').textContent=routine?'Routine bearbeiten':'Neue Routine';
    if(routine){form.elements.name.value=routine.name;routine.exercises.forEach(ex=>addRoutineExercise(ex))}else addRoutineExercise();
    openDialog('#routine-dialog');
  }
  function saveRoutine(e){
    e.preventDefault();const form=e.currentTarget,name=form.elements.name.value.trim();
    const exercises=$$('.routine-exercise',$('#routine-exercises')).map(row=>{const name=$('.routine-exercise-name',row).value.trim(),def=exerciseDefinition({name}),type=$('.routine-exercise-type',row).value,read=(selector)=>$(selector,row)?.value??'';return {...def,name,type,sets:Math.max(1,Number($('.routine-exercise-sets',row).value)||3),reps:Number(read('.routine-target-reps'))||8,weight:read('.routine-target-weight')===''?'':Number(read('.routine-target-weight')),distance:read('.routine-target-distance')===''?'':Number(read('.routine-target-distance')),timeSeconds:type==='distance_time'?(Number(read('.routine-target-time'))||0)*60:Number(read('.routine-target-time'))||0,calories:read('.routine-target-calories')===''?'':Number(read('.routine-target-calories')),restSeconds:Math.max(0,Number($('.routine-exercise-rest',row).value)||0)}}).filter(ex=>ex.name);
    if(!exercises.length){toast('Füge mindestens eine Übung hinzu.');return}
    const routine={id:editingRoutineId||crypto.randomUUID?.()||String(Date.now()),name,exercises};
    const index=data.routines.findIndex(r=>r.id===editingRoutineId);if(index>=0)data.routines[index]=routine;else data.routines.push(routine);
    for(const ex of exercises)if(!data.exerciseLibrary.some(x=>x.name.toLowerCase()===ex.name.toLowerCase()))data.exerciseLibrary.push({name:ex.name,muscle:ex.muscle||'',equipment:ex.equipment||'',type:ex.type||'weight_reps',cover:ex.cover||''});
    persist();syncExerciseOptions();$('#routine-dialog').close();page='workouts';render();toast('Routine gespeichert. Du kannst sie jederzeit starten.');
  }
  function syncExerciseOptions(){const all=[...catalog,...data.exerciseLibrary].filter((ex,i,arr)=>arr.findIndex(x=>x.name.toLowerCase()===ex.name.toLowerCase())===i);$('#exercise-library-options').innerHTML=all.map(ex=>`<option value="${esc(ex.name)}">${esc([ex.muscle,ex.equipment].filter(Boolean).join(' · '))}</option>`).join('')}
  function openExerciseCreator(target='routine'){exerciseTarget=target;$('#exercise-form').reset();openDialog('#exercise-dialog')}
  async function saveCustomExercise(e){e.preventDefault();const form=e.currentTarget,name=form.elements.name.value.trim();if(!name)return;let item=data.exerciseLibrary.find(x=>x.name.toLowerCase()===name.toLowerCase())||catalog.find(x=>x.name.toLowerCase()===name.toLowerCase());if(!item){let cover='';try{cover=await resizePhoto(form.elements.cover.files[0])}catch(err){toast(err.message);return}item={id:crypto.randomUUID?.()||String(Date.now()),name,muscle:form.elements.muscle.value.trim(),equipment:form.elements.equipment.value.trim(),type:form.elements.type.value,cover};data.exerciseLibrary.push(item)}else if(!data.exerciseLibrary.some(x=>x.name.toLowerCase()===name.toLowerCase()))data.exerciseLibrary.push({...item});syncExerciseOptions();$('#exercise-dialog').close();if(exerciseTarget==='active'&&activeSession){activeSession.exercises.push({...item,name:item.name,type:item.type||'weight_reps',restSeconds:90,sets:Array.from({length:3},()=>({weight:'',reps:8,timeSeconds:'',distance:'',calories:'',completed:false}))});persistSession();render()}else if(exerciseTarget==='routine'){addRoutineExercise(item)}persist();toast('Übung zur Auswahl hinzugefügt.');}
  function updateClock(){
    if(!activeSession)return;
    const elapsed=Math.max(0,Math.floor((Date.now()-activeSession.startedAt)/1000));const elapsedEl=$('#workout-elapsed');if(elapsedEl)elapsedEl.textContent=clockText(elapsed);
    if(activeSession.rest&&activeSession.rest.endsAt<=Date.now()){
      activeSession.rest=null;persistSession();navigator.vibrate?.(180);toast('Pause beendet. Weiter mit dem nächsten Satz!');
    }
    const restEl=$('#rest-countdown'),card=$('#rest-card'),hint=$('#rest-hint');
    if(restEl)restEl.textContent=activeSession.rest?clockText(Math.ceil((activeSession.rest.endsAt-Date.now())/1000)):'—:—';
    if(card)card.classList.toggle('finished',!!activeSession.rest&&activeSession.rest.endsAt<=Date.now());
    if(hint)hint.textContent=activeSession.rest?'Zwischen den Sätzen':'Satz abhaken, dann startet die Pause';
    $$('.timer-buttons button').forEach(button=>button.disabled=!activeSession.rest);
  }
  function startClock(){clearInterval(clockTimer);if(activeSession)clockTimer=setInterval(updateClock,300)}
  function setSummary(set,type='weight_reps'){const base=setSummaryBase(set,type);return set.warmup?`${base} · Aufwärmen`:base}
  function setSummaryBase(set,type='weight_reps'){
    if(type==='weight_reps')return `${set.weight!==''&&set.weight!=null?`${num(set.weight)} kg`:''}${set.reps!==''&&set.reps!=null?` × ${num(set.reps)} Wdh.`:''}`.trim()||'—';
    if(type==='reps')return `${num(set.reps)} Wdh.`;
    if(type==='time')return `${clockText(set.timeSeconds||0)} min`;
    if(type==='distance_time')return `${num(set.distance)} km · ${clockText(set.timeSeconds||0)} min`;
    if(type==='calories')return `${num(set.calories)} kcal`;
    return '—';
  }
  function lastExerciseLog(name){for(const workout of sortedWorkouts()){const exercise=(workout.exerciseLogs||[]).find(x=>x.name.toLowerCase()===name.toLowerCase());if(exercise)return {workout,exercise}}return null}
  function setFeedback(exercise,setIndex,exerciseIndex){
    const type=exerciseType(exercise);if(type!=='weight_reps'&&type!=='reps')return null;
    const previous=lastExerciseLog(exercise.name)?.exercise;
    const previousSet=(previous?.sets||[]).filter(set=>!set.warmup)[setIndex];
    const currentSet=exercise.sets[setIndex];if(!currentSet)return null;
    const keys=type==='weight_reps'?['weight','reps']:['reps'];
    const labels={weight:'kg',reps:'Wdh.'};
    const changes=[];
    if(previousSet)for(const key of keys){
      const now=currentSet[key],before=previousSet[key];
      if(now!==''&&now!=null&&before!==''&&before!=null&&Number.isFinite(Number(now))&&Number.isFinite(Number(before))){
        const delta=Number(now)-Number(before);if(delta!==0)changes.push({key,delta});
      }
    }
    const ups=changes.filter(change=>change.delta>0),downs=changes.filter(change=>change.delta<0);
    let state='';if(ups.length&&downs.length)state='mixed';else if(ups.length)state='improved';else if(downs.length)state='declined';
    const format=({key,delta})=>`${delta>0?'+':'−'}${num(Math.abs(delta))} ${labels[key]}`;
    const note=state?`${state==='improved'?'Fortschritt':state==='declined'?'Weniger als letztes Mal':'Gemischt'} · ${changes.map(format).join(' · ')}`:'';
    const priorSets=(exerciseHistory(exercise.name).flatMap(item=>item.exercise.sets||[])).filter(set=>!set.warmup);
    const earlierSets=[...activeSession.exercises.slice(0,exerciseIndex).filter(item=>item.name.toLowerCase()===exercise.name.toLowerCase()).flatMap(item=>item.sets),...exercise.sets.slice(0,setIndex)].filter(set=>set.completed&&!set.warmup);
    const records=[];
    if(priorSets.length)for(const key of keys){
      const now=Number(currentSet[key]);if(currentSet[key]===''||currentSet[key]==null||!Number.isFinite(now))continue;
      const best=Math.max(0,...priorSets.map(set=>Number(set[key])||0),...earlierSets.map(set=>Number(set[key])||0));
      if(now>best)records.push(`${key==='weight'?'Gewicht':'Wiederholungen'}: ${num(now)} ${labels[key]}`);
    }
    if(!state&&!records.length)return null;
    return {state,note,records};
  }
  function setFeedbackMarkup(feedback){return feedback?`<div class="set-feedback ${feedback.state}">${feedback.note?`<span>${esc(feedback.note)}</span>`:''}${feedback.records.length?`<strong>🏆 Neue persönliche Bestleistung · ${esc(feedback.records.join(' · '))}</strong>`:''}</div>`:''}
  function exerciseMetricSnapshot(exercise){const sets=(exercise.sets||[]).filter(x=>!x.warmup),type=exercise.type||'weight_reps';return {weight:Math.max(0,...sets.map(s=>Number(s.weight)||0)),reps:Math.max(0,...sets.map(s=>Number(s.reps)||0)),volume:sets.reduce((n,s)=>n+(Number(s.weight)||0)*(Number(s.reps)||0),0),timeSeconds:Math.max(0,...sets.map(s=>Number(s.timeSeconds)||0)),distance:Math.max(0,...sets.map(s=>Number(s.distance)||0)),calories:Math.max(0,...sets.map(s=>Number(s.calories)||0)),type}}
  function exerciseHistory(name){return data.workouts.slice().sort((a,b)=>a.date.localeCompare(b.date)).flatMap(workout=>(workout.exerciseLogs||[]).filter(ex=>ex.name.toLowerCase()===name.toLowerCase()).map(ex=>({workout,exercise:ex,snapshot:exerciseMetricSnapshot(ex)})))}
  function exerciseRecordRows(history){const type=history.at(-1)?.exercise.type||'weight_reps',metrics=type==='weight_reps'?[['weight','Schwerstes Gewicht','kg'],['reps','Meiste Wiederholungen','Wdh.'],['volume','Höchstes Trainingsvolumen','kg']]:type==='reps'?[['reps','Meiste Wiederholungen','Wdh.']]:type==='time'?[['timeSeconds','Längste Zeit','Sek.']]:type==='distance_time'?[['distance','Größte Strecke','km'],['timeSeconds','Längste Zeit','Sek.']]:[['calories','Meiste Kalorien','kcal']];return metrics.map(([key,label,unit])=>{const best=history.reduce((a,item)=>item.snapshot[key]>a.value?{value:item.snapshot[key],date:item.workout.date}:a,{value:0,date:''});return best.value?`<div class="record-chip"><span>${label}</span><b>${num(best.value)} ${unit}</b><small>${fmtDate(best.date)}</small></div>`:''}).join('')||'<div class="muted">Noch keine Rekorde. Speichere dein erstes Training mit dieser Übung.</div>'}
  function exerciseChart(history,type){
    const options=type==='weight_reps'?[['weight','Gewicht','kg'],['reps','Wiederholungen','Wdh.'],['volume','Volumen','kg']]:type==='reps'?[['reps','Wiederholungen','Wdh.']]:type==='time'?[['timeSeconds','Zeit','Sek.']]:type==='distance_time'?[['distance','Strecke','km'],['timeSeconds','Zeit','Sek.']]:[['calories','Kalorien','kcal']];
    if(!options.some(([key])=>key===exerciseMetric))exerciseMetric=options[0][0];
    const [key,label,unit]=options.find(([id])=>id===exerciseMetric),points=history.filter(item=>item.workout.date>=rangeStart(exerciseRange)).map(item=>({date:item.workout.date,value:item.snapshot[key]})).filter(item=>item.value>0);
    const graph=points.length?(()=>{let vals=points.map(point=>point.value),min=Math.min(...vals),max=Math.max(...vals);if(min===max){min=Math.max(0,min-1);max=max+1}const coords=vals.map((value,i)=>[25+i*(310/Math.max(1,vals.length-1)),142-((value-min)/(max-min))*105]),line=coords.map((point,i)=>`${i?'L':'M'}${point[0]} ${point[1]}`).join(' ');return `<div class="exercise-chart"><div class="exercise-chart-current"><span>${label}</span><b>${num(points.at(-1).value)} ${unit}</b></div><svg viewBox="0 0 360 170" preserveAspectRatio="none" aria-label="${label} im Verlauf"><path class="chart-grid" d="M0 38H360 M0 88H360 M0 138H360"/><path class="exercise-chart-line" d="${line}"/>${coords.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4"/>`).join('')}</svg><div class="chart-labels">${points.map(point=>`<span>${fmtDate(point.date).replace(/\s\d{4}$/,'')}</span>`).join('')}</div></div>`})():'<div class="empty">In diesem Zeitraum gibt es noch keine Werte für den Verlauf.</div>';
    return `<div class="exercise-chart-controls"><label>Messwert<select id="exercise-chart-metric">${options.map(([id,text])=>`<option value="${id}" ${exerciseMetric===id?'selected':''}>${text}</option>`).join('')}</select></label><div class="exercise-range">${[['week','Woche'],['month','Monat'],['3months','3 Monate'],['year','Jahr'],['all','Gesamt']].map(([id,text])=>`<button class="range-option ${exerciseRange===id?'selected':''}" data-action="exercise-range" data-range="${id}">${text}</button>`).join('')}</div></div>${graph}`;
  }
  function renderExerciseDetail(name){
    const history=exerciseHistory(name),definition=exerciseDefinition({name}),type=history.at(-1)?.exercise.type||definition.type||'weight_reps';
    $('#exercise-detail-title').textContent=name;
    $('#exercise-detail-content').innerHTML=`${definition.cover?`<img class="exercise-cover-large" src="${definition.cover}" alt="Cover: ${esc(name)}">`:''}<p class="muted">${esc([definition.muscle,definition.equipment].filter(Boolean).join(' · ')||'Übungsverlauf')}</p><section class="exercise-stats-panel"><h3>Verlauf</h3>${exerciseChart(history,type)}</section><h3 class="stats-subheading">Persönliche Rekorde</h3><div class="record-grid">${exerciseRecordRows(history)}</div><div class="section-head"><h3>Einheiten</h3><span class="muted">${history.length} Einträge</span></div>${history.length?`<div class="exercise-history-list">${history.slice().reverse().map(({workout,exercise,snapshot})=>`<article class="history-row"><div><b>${fmtDate(workout.date)}</b><small>${esc(workout.name)}</small><small>${exercise.sets.map(set=>esc(setSummary(set,exercise.type))).join(' · ')}</small></div><strong>${snapshot.volume?`${num(snapshot.volume)} kg`:''}</strong></article>`).join('')}</div>`:'<div class="empty">Hier erscheinen deine Sätze, sobald du diese Übung trainierst.</div>'}`;
  }
  function showExerciseDetail(name){selectedExerciseName=name;exerciseRange='all';exerciseMetric='';renderExerciseDetail(name);openDialog('#exercise-detail-dialog')}
  function mediaDB(){return new Promise((resolve,reject)=>{const request=indexedDB.open('michel-erhardt-media',1);request.onupgradeneeded=()=>request.result.createObjectStore('workoutMedia',{keyPath:'id'});request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error)})}
  async function saveWorkoutMedia(workoutId,files){if(!files.length)return;const db=await mediaDB();await new Promise((resolve,reject)=>{const tx=db.transaction('workoutMedia','readwrite'),store=tx.objectStore('workoutMedia');files.forEach((file,index)=>store.put({id:`${workoutId}:${index}`,workoutId,name:file.name,type:file.type,blob:file}));tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)});db.close()}
  async function getWorkoutMedia(workoutId){const db=await mediaDB();const items=await new Promise((resolve,reject)=>{const request=db.transaction('workoutMedia').objectStore('workoutMedia').getAll();request.onsuccess=()=>resolve(request.result.filter(item=>item.workoutId===workoutId));request.onerror=()=>reject(request.error)});db.close();return items}
  async function showWorkoutDetail(id){const workout=data.workouts.find(w=>w.id===id);if(!workout)return;detailMediaUrls.forEach(url=>URL.revokeObjectURL(url));detailMediaUrls=[];$('#detail-title').textContent=workout.name||'Training';const logs=workout.exerciseLogs||[];$('#workout-detail-content').innerHTML=`<div class="detail-meta">${fmtDate(workout.date)} · ${Number(workout.duration)||'—'} Min. · ${logs.length||workout.exercises?.length||0} Übungen · ${workout.volume?`${num(workout.volume)} kg Gesamtvolumen`:''}</div>${workout.records?.length?`<div class="workout-note">🏆 Neue persönliche Rekorde<br>${workout.records.map(record=>`• ${esc(record)}`).join('<br>')}</div>`:''}${workout.notes?`<div class="workout-note">${esc(workout.notes)}</div>`:''}<div class="detail-exercises">${logs.length?logs.map(ex=>`<article class="detail-exercise"><h3><button class="exercise-name-link" data-action="exercise-stats" data-name="${esc(ex.name)}">${esc(ex.name)} · Verlauf & Rekorde ↗</button></h3><div class="detail-set-head"><span>SATZ</span><span>ERGEBNIS</span></div>${ex.sets.map((set,index)=>`<div class="detail-set-row"><span>${index+1}</span><b>${esc(setSummary(set,ex.type))}</b></div>`).join('')}</article>`).join(''):(workout.exercises||[]).map(line=>`<article class="detail-exercise"><p>${esc(line)}</p></article>`).join('')||'<div class="empty">Keine Übungsdetails vorhanden.</div>'}</div><div id="workout-media" class="workout-media"></div>`;openDialog('#workout-detail-dialog');try{const media=await getWorkoutMedia(id),holder=$('#workout-media');if(media.length){holder.innerHTML=`<h3>Fotos und Videos</h3><div class="workout-media-grid">${media.map(item=>{const url=URL.createObjectURL(item.blob);detailMediaUrls.push(url);return item.type.startsWith('video/')?`<video controls preload="metadata" src="${url}"></video>`:`<img src="${url}" alt="${esc(item.name)}">`}).join('')}</div>`}}catch{}}
  function finishWorkout(){
    if(!activeSession)return;
    const hasValues=activeSession.exercises.some(ex=>ex.sets.some(set=>(metricNames[exerciseType(ex)]||metricNames.weight_reps).some(([key])=>set[key]!==''&&set[key]!=null)));
    if(!hasValues){toast('Trage mindestens einen Satz ein, bevor du das Training abschließt.');return}
    const form=$('#finish-form');form.reset();form.elements.notes.value=activeSession.notes||'';$('#finish-media-list').textContent='';openDialog('#finish-dialog');
  }
  async function finalizeWorkout(e){
    e.preventDefault();if(!activeSession)return;const form=e.currentTarget,files=[...form.elements.media.files];if(files.length>6){toast('Du kannst bis zu 6 Fotos oder Videos anhängen.');return}if(files.reduce((sum,file)=>sum+file.size,0)>100*1024*1024){toast('Die ausgewählten Medien sind zusammen größer als 100 MB.');return}
    const exerciseLogs=activeSession.exercises.map(ex=>({name:ex.name,type:exerciseType(ex),sets:ex.sets.filter(set=>set.completed||(metricNames[exerciseType(ex)]||metricNames.weight_reps).some(([key])=>set[key]!==''&&set[key]!=null)).map(set=>({...set}))})).filter(ex=>ex.sets.length);
    if(!exerciseLogs.length){toast('Trage mindestens einen Satz ein.');return}
    const duration=Math.max(1,Math.round((Date.now()-activeSession.startedAt)/60000)),volume=exerciseLogs.reduce((sum,ex)=>sum+ex.sets.reduce((n,set)=>n+(Number(set.weight)||0)*(Number(set.reps)||0),0),0),notes=form.elements.notes.value.trim(),id=activeSession.id;
    const oldBest=new Map(exerciseLogs.map(ex=>[ex.name.toLowerCase(),exerciseHistory(ex.name).map(x=>x.snapshot)]));
    const newRecords=[];for(const ex of exerciseLogs){const prev=oldBest.get(ex.name.toLowerCase())||[],now=exerciseMetricSnapshot(ex);if(ex.type==='weight_reps'){if(now.weight>Math.max(0,...prev.map(x=>x.weight)))newRecords.push(`${ex.name}: neues Gewicht (${num(now.weight)} kg)`);if(now.reps>Math.max(0,...prev.map(x=>x.reps)))newRecords.push(`${ex.name}: neue Wiederholungs-Bestleistung (${num(now.reps)})`);if(now.volume>Math.max(0,...prev.map(x=>x.volume)))newRecords.push(`${ex.name}: neues Satzvolumen (${num(now.volume)} kg)`)}else {const key=ex.type==='reps'?'reps':ex.type==='time'?'timeSeconds':ex.type==='distance_time'?'distance':'calories';if(now[key]>Math.max(0,...prev.map(x=>x[key])))newRecords.push(`${ex.name}: neue Bestleistung (${num(now[key])} ${key==='timeSeconds'?'Sek.':key==='distance'?'km':key==='calories'?'kcal':'Wdh.'})`)}}
    const exercises=exerciseLogs.map(ex=>`${ex.name} — ${ex.sets.map(set=>setSummary(set,ex.type)).join(', ')}`);
    data.workouts.push({id,name:activeSession.name,date:activeSession.date,duration,exerciseLogs,exercises,notes,volume,routineId:activeSession.routineId||'',mediaCount:files.length,records:newRecords});
    if(activeSession.routineId){const routine=data.routines.find(r=>r.id===activeSession.routineId);if(routine)for(const plan of routine.exercises){const done=exerciseLogs.find(ex=>ex.name===plan.name)?.sets;if(done?.length){const last=done.at(-1);if(last.weight!=='')plan.weight=Number(last.weight);if(last.reps!=='')plan.reps=Number(last.reps)}}}
    try{await saveWorkoutMedia(id,files)}catch{data.workouts=data.workouts.filter(w=>w.id!==id);toast('Medien konnten nicht gespeichert werden. Prüfe den freien Gerätespeicher.');return}
    persist();$('#finish-dialog').close();activeSession=null;persistSession();clearInterval(clockTimer);render();toast(newRecords.length?`Training gespeichert · ${newRecords.length} persönlicher Rekord!`:'Workout gespeichert.');
  }
  function openBody(){let f=$('#body-form');f.reset();setDate(f);openDialog('#body-dialog')}
  function saveWorkout(e){e.preventDefault();let f=e.currentTarget,lines=f.elements.exercises.value.split(/\n/).map(s=>s.trim()).filter(Boolean);let volume=0;for(const line of lines){let matches=[...line.matchAll(/(\d+(?:[.,]\d+)?)\s*kg/gi)];if(matches.length){let kg=parseFloat(matches.at(-1)[1].replace(',','.'));let sets=(line.match(/(\d+)\s*[×x]/i)||[])[1]||1;let reps=(line.match(/[×x]\s*(\d+)/i)||[])[1]||1;volume+=kg*Number(sets)*Number(reps)}}data.workouts.push({id:crypto.randomUUID?.()||String(Date.now()),name:f.elements.name.value.trim(),date:f.elements.date.value,duration:Number(f.elements.duration.value)||0,exercises:lines,notes:f.elements.notes.value.trim(),volume});persist();$('#workout-dialog').close();page='workouts';render();toast('Training gespeichert.')}
  function resizePhoto(file){return new Promise((resolve,reject)=>{if(!file){resolve('');return}if(!file.type.startsWith('image/')){reject(new Error('Bitte wähle eine Bilddatei.'));return}let reader=new FileReader();reader.onerror=()=>reject(new Error('Foto konnte nicht gelesen werden.'));reader.onload=()=>{let img=new Image();img.onerror=()=>reject(new Error('Bild konnte nicht geöffnet werden.'));img.onload=()=>{let ratio=Math.min(1,1000/Math.max(img.width,img.height)),canvas=document.createElement('canvas');canvas.width=Math.round(img.width*ratio);canvas.height=Math.round(img.height*ratio);canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);resolve(canvas.toDataURL('image/jpeg',.72))};img.src=reader.result};reader.readAsDataURL(file)})}
  async function saveBody(e){e.preventDefault();let f=e.currentTarget;try{let photo=await resizePhoto(f.elements.photo.files[0]);let m={id:crypto.randomUUID?.()||String(Date.now()),date:f.elements.date.value,weight:f.elements.weight.value?Number(f.elements.weight.value):'',fat:f.elements.fat.value?Number(f.elements.fat.value):'',waist:f.elements.waist.value?Number(f.elements.waist.value):'',note:f.elements.note.value.trim(),photo};if(!m.weight&&!m.fat&&!m.waist&&!photo){toast('Trage mindestens einen Messwert oder ein Foto ein.');return}data.measurements.push(m);persist();$('#body-dialog').close();render();toast('Messung gespeichert.')}catch(err){toast(err.message||'Foto konnte nicht gespeichert werden.')}}
  function csvRows(text){
    const first=text.split(/\r?\n/,1)[0]||'';
    const delimiter=(first.split(';').length>first.split(',').length)?';':',';
    let rows=[],row=[],cell='',quoted=false;
    for(let i=0;i<text.length;i++){
      let c=text[i];
      if(quoted){if(c==='"'&&text[i+1]==='"'){cell+='"';i++}else if(c==='"')quoted=false;else cell+=c}
      else if(c==='"')quoted=true;
      else if(c===delimiter){row.push(cell);cell=''}
      else if(c==='\n'){row.push(cell.replace(/\r$/,''));rows.push(row);row=[];cell=''}
      else cell+=c;
    }
    if(cell||row.length){row.push(cell.replace(/\r$/,''));rows.push(row)}
    return rows.filter(r=>r.some(v=>v.trim()));
  }
  const normalizeHeader=s=>s.replace(/^\uFEFF/,'').trim().toLowerCase().replace(/[\s-]+/g,'_');
  function headerIndex(headers,choices){return headers.findIndex(h=>choices.includes(normalizeHeader(h)))}
  function headerIndexOr(headers,re,choices){const i=headerIndex(headers,choices);return i>=0?i:headers.findIndex(h=>re.test(h))}
  function csvDate(raw){let value=(raw||'').trim();let iso=value.match(/^(\d{4}-\d{2}-\d{2})/);if(iso)return iso[1];let de=value.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})/);if(de)return `${de[3]}-${de[2].padStart(2,'0')}-${de[1].padStart(2,'0')}`;let date=new Date(value);return Number.isNaN(date.getTime())?'':dateKey(date)}
  function parseNumber(raw){if(!raw)return NaN;let value=String(raw).trim().replace(',','.');let number=Number.parseFloat(value);return Number.isFinite(number)?number:NaN}
  let parsedImport={kind:'workouts',items:[]};
  $('#hevy-file').addEventListener('change',async e=>{
    const file=e.target.files[0],result=$('#import-result'),btn=$('#do-import');
    parsedImport={kind:'workouts',items:[]};btn.disabled=true;result.textContent='';result.style.color='';
    if(!file)return;
    try{
      if(/\.zip$/i.test(file.name))throw Error('Das ist eine ZIP-Datei. Bitte zuerst entpacken und dann die CSV-Datei auswählen.');
      const rows=csvRows(await file.text());
      if(rows.length<2)throw Error('Die Datei enthält keine Datenzeilen.');
      const headers=rows.shift().map(normalizeHeader);
      const dateIndex=headerIndex(headers,['start_time','date','workout_date','measurement_date','datetime']);
      const titleIndex=headerIndex(headers,['title','workout_name','workout','training_name']);
      const exerciseIndex=headerIndex(headers,['exercise_title','exercise_name','exercise']);
      const repsIndex=headerIndex(headers,['reps','repetitions']);
      const setIndex=headerIndex(headers,['set_index','set_order','set']);
      const kgIndex=headerIndex(headers,['weight_kg','weight_(kg)','weight','kilograms']);
      const lbsIndex=headerIndex(headers,['weight_lbs','weight_(lbs)','weight_lb']);
      const distanceIndex=headerIndex(headers,['distance_km','distance','distance_meters','distance_m']);
      const secondsIndex=headerIndex(headers,['duration_seconds','duration_s','time_seconds','seconds']);
      const caloriesIndex=headerIndex(headers,['calories','calories_kcal','kcal']);
      const descriptionIndex=headerIndex(headers,['description','workout_notes','notes']);
      const endIndex=headerIndex(headers,['end_time','endtime']);const setTypeIndex=headerIndex(headers,['set_type']);
      const bodyWeightIndex=headerIndex(headers,['bodyweight_kg','body_weight_kg','bodyweight','body_weight','weight_kg','weight_(kg)','weight']);
      const fatIndex=headerIndexOr(headers,/fat/,['body_fat_percentage','bodyfat_percentage','body_fat_percent','body_fat','bodyfat','body_fat_%','bodyfat_%','body_fat_percentage_(%)','body_fat_percent_(%)','body_fat_(%)','bodyfat_percent','body_fat_percent','body_fat_percent_']);
      const waistIndex=headerIndexOr(headers,/^waist/,['waist_cm','waist_(cm)','waist','waist_circumference_cm','waist_circumference']);
      const isWorkout=titleIndex>=0&&dateIndex>=0&&exerciseIndex>=0;
      const isMeasurement=!isWorkout&&dateIndex>=0&&(bodyWeightIndex>=0||fatIndex>=0||waistIndex>=0||headers.some(h=>/(neck|chest|shoulder|hip|bicep|forearm|thigh|calf|arm|leg|circumference)/i.test(h)));
      if(!isWorkout&&!isMeasurement)throw Error('CSV nicht erkannt. Wähle den Hevy-Workout-Export oder den Messwerte-Export aus.');
      if(isMeasurement){
        const items=[];
        for(const row of rows){
          const date=csvDate(row[dateIndex]),weight=parseNumber(row[bodyWeightIndex]);
          const fat=fatIndex>=0?parseNumber(row[fatIndex]):NaN,waist=waistIndex>=0?parseNumber(row[waistIndex]):NaN;
          if(!date)continue;
          const known=new Set([dateIndex,bodyWeightIndex,fatIndex,waistIndex]),extra={};headers.forEach((header,index)=>{if(known.has(index)||!header||/(^id$|date|time|note|comment|photo)/i.test(header))return;const value=parseNumber(row[index]);if(Number.isFinite(value))extra[header]=value});if(!Number.isFinite(weight)&&!Number.isFinite(fat)&&!Number.isFinite(waist)&&!Object.keys(extra).length)continue;items.push({id:'import-m-'+date+'-'+items.length,date,weight:Number.isFinite(weight)?weight:'',fat:Number.isFinite(fat)?fat:'',waist:Number.isFinite(waist)?waist:'',extra,note:'Hevy-Import',photo:''});
        }
        parsedImport={kind:'measurements',items};
        const existing=new Set(data.measurements.map(m=>`${m.date}|${m.weight}|${m.fat}|${m.waist}`));
        const count=items.filter(m=>!existing.has(`${m.date}|${m.weight}|${m.fat}|${m.waist}`)).length;
        result.textContent=`Messwerte-Datei erkannt: ${items.length} Einträge, ${count} neu.`;btn.disabled=count===0;
      }else{
        const groups=new Map();
        for(const row of rows){
          const date=csvDate(row[dateIndex]),name=(row[titleIndex]||'Training').trim()||'Training';if(!date)continue;
          const key=`${date}|${name}|${row[dateIndex]||''}`;
          if(!groups.has(key))groups.set(key,{id:'import-'+key,name,date,duration:0,exercises:[],notes:descriptionIndex>=0?(row[descriptionIndex]||'').trim():'',volume:0,_exercises:{},_start:row[dateIndex],_end:endIndex>=0?row[endIndex]:''});
          const workout=groups.get(key),exercise=(row[exerciseIndex]||'').trim();if(!exercise)continue;
          const record=workout._exercises[exercise]||(workout._exercises[exercise]={sets:[],weight:NaN,reps:'',type:'weight_reps'});
          let weight=kgIndex>=0?parseNumber(row[kgIndex]):NaN;
          if(lbsIndex>=0){const lbs=parseNumber(row[lbsIndex]);if(Number.isFinite(lbs))weight=lbs*0.45359237}
          const reps=repsIndex>=0?parseNumber(row[repsIndex]):NaN;
          const rawDistance=distanceIndex>=0?parseNumber(row[distanceIndex]):NaN,distance=Number.isFinite(rawDistance)?(headers[distanceIndex].includes('meter')?rawDistance/1000:rawDistance):NaN;
          const timeSeconds=secondsIndex>=0?parseNumber(row[secondsIndex]):NaN,calories=caloriesIndex>=0?parseNumber(row[caloriesIndex]):NaN;
          const warmup=setTypeIndex>=0&&/warm/i.test(row[setTypeIndex]||'');if(weight>0)record.hasWeight=true;
          if(distance>0)record.type='distance_time';else if(timeSeconds>0&&!(reps>0))record.type='time';else if(calories>0)record.type='calories';else if(weight>0)record.type='weight_reps';else if(reps>0&&!record.hasWeight)record.type='reps';
          const entry={};if(Number.isFinite(weight))entry.weight=weight;if(Number.isFinite(reps))entry.reps=reps;if(distance>0)entry.distance=distance;if(timeSeconds>0)entry.timeSeconds=timeSeconds;if(calories>0)entry.calories=calories;if(warmup)entry.warmup=true;record.sets.push(entry);
          if(Number.isFinite(weight))record.weight=weight;if(Number.isFinite(reps))record.reps=reps;
          if(Number.isFinite(weight)&&Number.isFinite(reps)&&!warmup)workout.volume+=weight*reps;
        }
        const items=[...groups.values()].map(workout=>{
          const start=new Date(workout._start),end=new Date(workout._end);
          if(!Number.isNaN(start.getTime())&&!Number.isNaN(end.getTime())&&end>start)workout.duration=Math.round((end-start)/60000);
          workout.exerciseLogs=Object.entries(workout._exercises).map(([name,exercise])=>({name,type:exercise.type,sets:exercise.sets}));workout.volume=Math.round(workout.volume*10)/10;
          workout.exercises=Object.entries(workout._exercises).map(([name,exercise])=>{
            const sets=exercise.sets,first=sets[0];
            const same=sets.every(s=>s.weight===first.weight&&s.reps===first.reps&&s.distance===first.distance&&s.timeSeconds===first.timeSeconds&&s.calories===first.calories);
            const setText=same?`${sets.length}×${setSummary(first,exercise.type)}`:sets.map(s=>setSummary(s,exercise.type)).join(', ');
            return `${name} — ${setText}`;
          });delete workout._exercises;delete workout._start;delete workout._end;return workout;
        });
        parsedImport={kind:'workouts',items};
        const existing=new Set(data.workouts.map(w=>`${w.date}|${w.name.toLowerCase()}`));
        const count=items.filter(w=>!existing.has(`${w.date}|${w.name.toLowerCase()}`)).length;
        result.textContent=`Trainingsdatei erkannt: ${items.length} Einheiten, ${count} neu.`;btn.disabled=count===0;
      }
    }catch(err){result.textContent=err.message;result.style.color='#efb26c'}
  });
  $('#do-import').addEventListener('click',e=>{
    e.preventDefault();const {kind,items}=parsedImport;
    if(kind==='measurements'){
      const existing=new Set(data.measurements.map(m=>`${m.date}|${m.weight}|${m.fat}|${m.waist}`));
      const fresh=items.filter(m=>!existing.has(`${m.date}|${m.weight}|${m.fat}|${m.waist}`));if(!fresh.length)return;
      data.measurements.push(...fresh);if(!persist()){data.measurements.splice(-fresh.length);toast('Speicher voll – Import abgebrochen.');return}$('#import-dialog').close();$('#hevy-file').value='';parsedImport={kind:'workouts',items:[]};page='body';render();toast(`${fresh.length} Messwerte importiert.`);return;
    }
    const existing=new Set(data.workouts.map(w=>`${w.date}|${w.name.toLowerCase()}`));
    const fresh=items.filter(w=>!existing.has(`${w.date}|${w.name.toLowerCase()}`));if(!fresh.length)return;
    data.workouts.push(...fresh);if(!persist()){data.workouts.splice(-fresh.length);toast('Speicher voll – Import abgebrochen.');return}$('#import-dialog').close();$('#hevy-file').value='';parsedImport={kind:'workouts',items:[]};page='workouts';render();toast(`${fresh.length} Trainingseinheiten importiert.`);
  });
  $('#ai-parse').addEventListener('click',()=>{let raw=$('#ai-input').value,extract=(re)=>{let m=raw.match(re);return m?m[1].replace(',','.'):''};let weight=extract(/(?:gewicht|wiege|wiegt)?\s*(\d{2,3}(?:[.,]\d+)?)\s*(?:kg|kilo)\b/i),waist=extract(/(?:taille|bauchumfang)\s*(?:ist|:)?\s*(\d{2,3}(?:[.,]\d+)?)\s*(?:cm)?/i),fat=extract(/(?:körperfett|kfa|fettanteil)\s*(?:ist|:)?\s*(\d{1,2}(?:[.,]\d+)?)\s*%?/i);let findings=[];if(weight)findings.push(`Gewicht: <b>${esc(weight)} kg</b>`);if(fat)findings.push(`Körperfett: <b>${esc(fat)} %</b>`);if(waist)findings.push(`Taille: <b>${esc(waist)} cm</b>`);$('#ai-output').innerHTML=findings.length?`Erkannte Angaben:<br>${findings.join('<br>')}`:'Ich habe keine eindeutigen Messwerte erkannt. Beispiel: „Gewicht 72,5 kg, Taille 81 cm“. Bitte prüfe erkannte Zahlen immer selbst.';$('#ai-use').disabled=!findings.length;$('#ai-use').dataset.weight=weight;$('#ai-use').dataset.fat=fat;$('#ai-use').dataset.waist=waist;$('#ai-use').dataset.note=raw});
  $('#ai-use').addEventListener('click',e=>{e.preventDefault();let b=e.currentTarget;$('#ai-dialog').close();openBody();let f=$('#body-form');f.elements.weight.value=b.dataset.weight||'';f.elements.fat.value=b.dataset.fat||'';f.elements.waist.value=b.dataset.waist||'';f.elements.note.value=b.dataset.note||''});
  $('#workout-form').addEventListener('submit',saveWorkout);$('#body-form').addEventListener('submit',saveBody);
  document.addEventListener('click',e=>{
    const pageButton=e.target.closest('[data-page]');if(pageButton){page=pageButton.dataset.page;render();return}
    const action=e.target.closest('[data-action]');if(!action)return;
    const ei=Number(action.dataset.exercise),si=Number(action.dataset.set);
    switch(action.dataset.action){
      case'new-workout':startWorkout();break;
      case'new-routine':openRoutineEditor();break;
      case'edit-routine':openRoutineEditor(action.dataset.id);break;
      case'delete-routine':if(confirm('Diese Routine löschen?')){data.routines=data.routines.filter(r=>r.id!==action.dataset.id);persist();render();toast('Routine gelöscht.')}break;
      case'start-routine':{const routine=data.routines.find(r=>r.id===action.dataset.id);if(routine)startWorkout(routine);break}
      case'remove-routine-exercise':action.closest('.routine-exercise')?.remove();break;
      case'add-active-exercise':openExerciseCreator('active');break;
      case'new-exercise':openExerciseCreator('routine');break;
      case'add-set':{const ex=activeSession?.exercises[ei];if(ex){const prev=ex.sets.at(-1)||{};ex.sets.push({...prev,completed:false});persistSession();render()}break}
      case'remove-set':{const ex=activeSession?.exercises[ei];if(!ex||ex.sets.length<=1)break;ex.sets.splice(si,1);if(activeSession.rest?.exerciseIndex===ei){if(activeSession.rest.setIndex===si)activeSession.rest=null;else if(activeSession.rest.setIndex>si)activeSession.rest.setIndex--}persistSession();render();startClock();toast('Satz entfernt.');break}
      case'complete-set':{const ex=activeSession?.exercises[ei],set=ex?.sets[si];if(!set)break;set.completed=!set.completed;if(set.completed){const rest=Number(ex.restSeconds)||0;activeSession.rest=rest?{endsAt:Date.now()+rest*1000,exerciseIndex:ei,setIndex:si}:null}else if(activeSession.rest?.exerciseIndex===ei&&activeSession.rest?.setIndex===si)activeSession.rest=null;persistSession();render();startClock();break}
      case'rest-plus':if(activeSession?.rest){activeSession.rest.endsAt+=15000;persistSession();updateClock()}break;
      case'rest-minus':if(activeSession?.rest){activeSession.rest.endsAt=Math.max(Date.now(),activeSession.rest.endsAt-15000);persistSession();updateClock()}break;
      case'rest-skip':if(activeSession){activeSession.rest=null;persistSession();updateClock()}break;
      case'add-routine-exercise':addRoutineExercise();break;
      case'finish-workout':finishWorkout();break;
      case'stats-range':statsRange=action.dataset.range;render();break;
      case'exercise-range':exerciseRange=action.dataset.range;renderExerciseDetail(selectedExerciseName);break;
      case'view-workout':showWorkoutDetail(action.dataset.id);break;
      case'exercise-stats':showExerciseDetail(action.dataset.name);break;
      case'close-workout-detail':$('#workout-detail-dialog').close();break;
      case'close-exercise-detail':$('#exercise-detail-dialog').close();break;
      case'cancel-workout':if(confirm('Workout verwerfen? Nicht gespeicherte Sätze gehen verloren.')){activeSession=null;persistSession();clearInterval(clockTimer);render()}break;
      case'new-body':openBody();break;
      case'open-import':openDialog('#import-dialog');break;
      case'open-ai':$('#ai-form').reset();$('#ai-output').innerHTML='';$('#ai-use').disabled=true;openDialog('#ai-dialog');break;
    }
  });
  document.addEventListener('input',e=>{
    const target=e.target;
    if(target.matches('[data-metric]')){const [ei,si]=target.dataset.setIndex.split(':');const ex=activeSession?.exercises[Number(ei)],set=ex?.sets[Number(si)];if(set){set[target.dataset.metric]=target.value===''?'':Number(target.value);persistSession();if(set.completed){const entry=target.closest('.set-entry'),existing=$('.set-feedback',entry),markup=setFeedbackMarkup(setFeedback(ex,Number(si),Number(ei)));if(existing){if(markup)existing.outerHTML=markup;else existing.remove()}else if(markup)entry.insertAdjacentHTML('beforeend',markup)}}}
    else if(target.matches('[data-set-weight],[data-set-reps]')){const [ei,si]=target.dataset.setWeight?.split(':')||target.dataset.setReps.split(':');const set=activeSession?.exercises[Number(ei)]?.sets[Number(si)];if(set){if(target.hasAttribute('data-set-weight'))set.weight=target.value===''?'':Number(target.value);else set.reps=target.value===''?'':Number(target.value);persistSession()}}
    else if(target.matches('[data-rest-exercise]')){const ex=activeSession?.exercises[Number(target.dataset.restExercise)];if(ex){ex.restSeconds=Math.max(0,Number(target.value)||0);persistSession()}}
    else if(target.id==='active-notes'&&activeSession){activeSession.notes=target.value;persistSession()}
  });
  document.addEventListener('change',e=>{
    const target=e.target;
    if(target.matches('.routine-exercise-name')){const def=exerciseDefinition({name:target.value}),row=target.closest('.routine-exercise'),select=$('.routine-exercise-type',row);if(select&&def.type){select.value=def.type;$('.routine-target-fields',row).innerHTML=routineTargetMarkup(def,def.type)}}
    if(target.matches('.routine-exercise-type')){$('.routine-target-fields',target.closest('.routine-exercise')).innerHTML=routineTargetMarkup({},target.value)}
    if(target.matches('#exercise-form [name="name"]')){const def=exerciseDefinition({name:target.value}),form=$('#exercise-form');if(def.type){form.elements.muscle.value=def.muscle||'';form.elements.equipment.value=def.equipment||'';form.elements.type.value=def.type}}
    if(target.id==='exercise-stat-select'&&target.value)showExerciseDetail(target.value);
    if(target.id==='exercise-chart-metric'){exerciseMetric=target.value;renderExerciseDetail(selectedExerciseName)}
    if(target.matches('#finish-form [name="media"]'))$('#finish-media-list').textContent=[...target.files].map(file=>`${file.name} (${num(file.size/1024/1024)} MB)`).join(' · ');
  });
  $('#import-open').addEventListener('click',()=>openDialog('#import-dialog'));
  $('#routine-form').addEventListener('submit',saveRoutine);
  $('#exercise-form').addEventListener('submit',saveCustomExercise);
  $('#finish-form').addEventListener('submit',finalizeWorkout);
  $('#add-routine-exercise').addEventListener('click',()=>addRoutineExercise());
  syncExerciseOptions();
  let installPrompt=null;
  const installButton=$('#install-app');
  window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();installPrompt=event;installButton.hidden=false});
  installButton.addEventListener('click',async()=>{if(!installPrompt){toast('Öffne das Browsermenü und wähle „App installieren“.');return}installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;installButton.hidden=true});
  window.addEventListener('appinstalled',()=>{installButton.hidden=true;toast('Violet Forge wurde installiert.')});
  $('#today').textContent=new Date().toLocaleDateString('de-DE',{weekday:'short',day:'numeric',month:'short'});
  render();
  if(activeSession)startClock();
})();
