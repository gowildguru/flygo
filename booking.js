'use strict';
(() => {
  const form = document.querySelector('[data-flight-search]');
  if (!form) return;
  const el = name => form.elements.namedItem(name);
  const results = document.getElementById('flight-results');
  const error = form.querySelector('[data-search-error]');
  const params = new URLSearchParams(location.search);
  const zones = {BNA:'America/Chicago',ATL:'America/New_York',BOS:'America/New_York',YYC:'America/Edmonton',MDW:'America/Chicago',DFW:'America/Chicago',DEN:'America/Denver',FLL:'America/New_York',KEF:'Atlantic/Reykjavik',LAS:'America/Los_Angeles',LAX:'America/Los_Angeles',LGA:'America/New_York',OMA:'America/Chicago',MCO:'America/New_York',PNS:'America/Chicago',PHL:'America/New_York',SJU:'America/Puerto_Rico',SEA:'America/Los_Angeles',STL:'America/Chicago',SFO:'America/Los_Angeles',MCI:'America/Chicago',CUN:'America/Cancun'};
  const minute = 60000;
  const dayMs = 86400000;
  const esc = text => String(text).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const parts = (ms,zone) => Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(ms).filter(p=>p.type!=='literal').map(p=>[p.type,p.value]));
  const localDate = (ms,zone) => {const p=parts(ms,zone);return `${p.year}-${p.month}-${p.day}`;};
  const addDays = (date,n) => new Date(Date.parse(date+'T12:00:00Z')+n*dayMs).toISOString().slice(0,10);
  const prettyDate = date => new Intl.DateTimeFormat('en-US',{timeZone:'UTC',weekday:'short',month:'short',day:'numeric',year:'numeric'}).format(new Date(date+'T12:00:00Z'));
  const duration = mins => `${Math.floor(mins/60)}h${mins%60?' '+mins%60+'m':''}`;
  function wallTime(date,clock,zone) {
    const target=Date.parse(date+'T'+clock+':00Z');let guess=target;
    for(let i=0;i<4;i++){const p=parts(guess,zone);const apparent=Date.parse(`${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:00Z`);const adjustment=target-apparent;if(!adjustment)break;guess+=adjustment;}
    // A nonexistent spring-forward wall time must not silently move to another flight time.
    const p=parts(guess,zone);return `${p.year}-${p.month}-${p.day}`===date&&`${p.hour}:${p.minute}`===clock?guess:null;
  }
  const today=localDate(Date.now(),Intl.DateTimeFormat().resolvedOptions().timeZone);
  function validDate(value){return /^\d{4}-\d{2}-\d{2}$/.test(value)&&!Number.isNaN(Date.parse(value+'T12:00:00Z'))&&new Date(value+'T12:00:00Z').toISOString().slice(0,10)===value;}
  function useAirport(name,fallback){const value=params.get(name);el(name).value=[...el(name).options].some(o=>o.value===value)?value:fallback;}
  useAirport('from','BNA');useAirport('to','FLL');
  el('trip').value=params.get('trip')==='oneway'?'oneway':'roundtrip';
  for(const name of ['adults','children','infants']){
    const value=params.get(name)||(name==='adults'?params.get('travelers'):null);
    el(name).value=/^\d{1,2}$/.test(value||'')&&Number(value)>=(name==='adults'?1:0)?value:(name==='adults'?'1':'0');
  }
  const picker=form.querySelector('.traveler-picker');
  const count=name=>Number(el(name).value)||0;
  const travelerText=(adults,children,infants)=>[`${adults} adult${adults===1?'':'s'}`,children?`${children} child${children===1?'':'ren'}`:'',infants?`${infants} lap infant${infants===1?'':'s'}`:''].filter(Boolean).join(', ');
  function updateTravelers(){
    form.querySelector('[data-traveler-summary]').textContent=travelerText(count('adults'),count('children'),count('infants'));
    el('infants').max=Math.max(1,count('adults'));
    for(const button of form.querySelectorAll('[data-counter]')){
      const name=button.dataset.counter,delta=Number(button.dataset.delta),value=count(name);
      button.disabled=delta<0?value<=(name==='adults'?1:0):name==='infants'?value>=count('adults'):value>=99;
    }
  }
  for(const button of form.querySelectorAll('[data-counter]'))button.addEventListener('click',()=>{
    const name=button.dataset.counter;el(name).value=Math.max(name==='adults'?1:0,count(name)+Number(button.dataset.delta));updateTravelers();
  });
  for(const name of ['adults','children','infants'])el(name).addEventListener('input',updateTravelers);
  form.querySelector('.traveler-done').addEventListener('click',()=>{picker.open=false;picker.querySelector('summary').focus();});
  document.addEventListener('click',event=>{if(!picker.contains(event.target))picker.open=false;});
  picker.addEventListener('keydown',event=>{if(event.key==='Escape'){picker.open=false;picker.querySelector('summary').focus();}});
  updateTravelers();
  el('nonstop').checked=params.get('nonstop')==='1';
  el('depart').min=today;el('depart').value=validDate(params.get('depart')||'')&&params.get('depart')>=today?params.get('depart'):addDays(today,1);
  el('return').value=validDate(params.get('return')||'')&&params.get('return')>=el('depart').value?params.get('return'):addDays(el('depart').value,4);
  function syncDates(){el('return').disabled=el('trip').value==='oneway';el('return').required=!el('return').disabled;el('return').min=el('depart').value||today;}
  syncDates();el('trip').addEventListener('change',syncDates);el('depart').addEventListener('change',syncDates);
  form.querySelector('.swap-airports').addEventListener('click',()=>{const from=el('from').value;el('from').value=el('to').value;el('to').value=from;});
  function validate(){let message='';if(!Number.isInteger(count('adults'))||count('adults')<1||!Number.isInteger(count('children'))||count('children')<0||!Number.isInteger(count('infants'))||count('infants')<0)message='Choose whole-number traveler counts, including at least one adult.';else if(count('infants')>count('adults'))message='Each lap infant needs an adult. Please add an adult or reduce the lap infant count.';else if(el('from').value===el('to').value)message='Choose two different airports for your adventure.';else if(!validDate(el('depart').value)||el('depart').value<today)message='Choose a departure date today or later.';else if(!el('return').disabled&&(!validDate(el('return').value)||el('return').value<el('depart').value))message='Your return date must be on or after your departure date.';error.textContent=message;error.hidden=!message;return !message;}
  if(!results){form.addEventListener('submit',event=>{if(!validate())event.preventDefault();});return;}
  let data,airports,current;
  let loading;
  async function loadData(){if(!loading)loading=Promise.all(['data/schedules.json','data/network.json'].map(async url=>{const response=await fetch(url);if(!response.ok)throw Error('Schedule unavailable');return response.json();})).then(([s,n])=>{data=s;airports=Object.fromEntries(n.destinations.map(d=>[d.code,d]));});return loading;}
  function occurrences(date){
    const list=[];
    for(let delta=-2;delta<=4;delta++){
      const hqDate=addDays(date,delta);const weekday=(new Date(hqDate+'T12:00:00Z').getUTCDay()+6)%7+1;
      for(const schedule of data.schedules)for(const f of schedule.flights){
        if(!f.days.includes(weekday))continue;
        const departure=wallTime(hqDate,f.departure_hq,data.time_zone);if(departure===null)continue;
        list.push({...f,departure,arrival:departure+f.duration_minutes*minute,schedule:schedule.id});
      }
    }
    return list;
  }
  function itineraries(from,to,date,nonstop){
    const all=occurrences(date);const onward=new Map();
    for(const f of all){if(!onward.has(f.origin))onward.set(f.origin,[]);onward.get(f.origin).push(f);}
    for(const flights of onward.values())flights.sort((a,b)=>a.departure-b.departure);
    const found=[];const seen=new Set();
    function add(legs){const key=legs.map(x=>x.number+'@'+x.departure).join('/');if(seen.has(key))return;seen.add(key);const block=legs.reduce((n,f)=>n+f.duration_minutes,0);const sampleFare=Math.round((35+block*.22+(legs.length-1)*15)/10)*10-1;found.push({legs,departure:legs[0].departure,arrival:legs.at(-1).arrival,duration:Math.round((legs.at(-1).arrival-legs[0].departure)/minute),fare:sampleFare});}
    for(const first of onward.get(from)||[]){
      if(localDate(first.departure,zones[from])!==date)continue;
      if(first.destination===to){add([first]);continue;}
      if(nonstop)continue;
      for(const second of onward.get(first.destination)||[]){
        const layover=(second.departure-first.arrival)/minute;
        if(second.destination!==to||layover<data.connection_min_minutes||layover>data.connection_max_minutes)continue;
        add([first,second]);
      }
    }
    return found;
  }
  function timeMarkup(ms,airport,baseDate){
    const date=localDate(ms,zones[airport]);const difference=Math.round((Date.parse(date+'T12:00:00Z')-Date.parse(baseDate+'T12:00:00Z'))/dayMs);
    const time=new Intl.DateTimeFormat('en-US',{timeZone:zones[airport],hour:'numeric',minute:'2-digit'}).format(ms);
    const badge=difference?` <sup class="date-change" title="${esc(prettyDate(date))}" aria-label="${difference>0?difference+' day'+(difference>1?'s':'')+' later':Math.abs(difference)+' day earlier'}, ${esc(prettyDate(date))}">${difference>0?'+':''}${difference}</sup>`:'';
    return `<time datetime="${new Date(ms).toISOString()}" title="${esc(prettyDate(date))} · ${airport} local">${time}${badge}</time>`;
  }
  function card(item,date,index){
    const first=item.legs[0],last=item.legs.at(-1);const stops=item.legs.length-1;
    const seasonal=item.legs.some(f=>f.origin==='KEF'||f.destination==='KEF');
    const seated=current.adults+current.children;const groupFare=item.fare*seated;
    const segments=item.legs.map((f,i)=>`<li><strong>${esc(f.number)} · ${f.origin} to ${f.destination}</strong><p>${esc(prettyDate(localDate(f.departure,zones[f.origin])))} · ${timeMarkup(f.departure,f.origin,date)} ${f.origin} to ${timeMarkup(f.arrival,f.destination,date)} ${f.destination}</p><p>${duration(f.duration_minutes)} · Boeing 737 MAX 8</p>${i<item.legs.length-1?`<p class="layover-note">${duration(Math.round((item.legs[i+1].departure-f.arrival)/minute))} connection in ${esc(airports[f.destination].city)} (${f.destination})${localDate(item.legs[i+1].departure,zones[f.destination])!==localDate(f.arrival,zones[f.destination])?' · Overnight connection':''}</p>`:''}</li>`).join('');
    return `<article class="flight-card" aria-label="${first.origin} to ${last.destination}, option ${index+1}"><div class="flight-card-top"><div><span class="flight-time">${timeMarkup(first.departure,first.origin,date)}</span><span class="flight-airport">${first.origin}<small>${esc(airports[first.origin].city)}</small></span></div><div class="flight-path"><span>${duration(item.duration)}</span><div class="flight-path-line" aria-hidden="true"></div><span>${stops?'1 stop · '+first.destination:'Nonstop'}</span>${seasonal?'<span class="seasonal-result">Seasonal</span>':''}</div><div><span class="flight-time">${timeMarkup(last.arrival,last.destination,date)}</span><span class="flight-airport">${last.destination}<small>${esc(airports[last.destination].city)}</small></span></div><div class="fare-block"><span class="sample-pill">Sample fare</span><strong>$${item.fare}</strong><small>per seated traveler · one way</small>${seated>1?`<small>$${groupFare} for ${seated} seated travelers</small>`:''}${current.infants?`<small>${current.infants} lap infant${current.infants===1?'':'s'} · $0 sample fare</small>`:''}</div></div><details><summary>Flight details</summary><ol class="segment-list">${segments}</ol></details></article>`;
  }
  function renderLeg(target,title,from,to,date){
    const items=itineraries(from,to,date,current.nonstop);const sort=document.getElementById('flight-sort').value;
    items.sort((a,b)=>sort==='duration'?a.duration-b.duration||a.departure-b.departure:sort==='departure'?a.departure-b.departure||a.duration-b.duration:a.fare-b.fare||a.duration-b.duration);
    const limit=12;const heading=`<div class="leg-heading"><h3>${title} · ${from} to ${to}</h3><p>${esc(prettyDate(date))} · ${items.length} option${items.length===1?'':'s'}</p></div>`;
    target.innerHTML=heading+(items.length?items.slice(0,limit).map((x,i)=>card(x,date,i)).join('')+(items.length>limit?`<p class="results-note">Showing the first ${limit} of ${items.length} matching options. Change the sort order to explore more.</p>`:''):`<div class="no-flights"><h4>No matching flights for this search.</h4><p>${current.nonstop?'Try turning off “Nonstop only” to see connecting flights.':'This search includes nonstop and one-stop trips with connections from 45 minutes to 24 hours. Try a different airport pair or date.'}</p></div>`);
    return items.length;
  }
  function render(){
    document.getElementById('results-title').textContent=airports[current.from].city+' to '+airports[current.to].city;
    document.getElementById('results-summary').textContent=`${current.trip==='oneway'?'One way':'Round trip'} · ${travelerText(current.adults,current.children,current.infants)} · ${current.nonstop?'Nonstop flights':'Nonstop and one-stop flights'}`;
    const a=renderLeg(document.getElementById('outbound-results'),'Outbound',current.from,current.to,current.depart);
    const inbound=document.getElementById('inbound-results');inbound.hidden=current.trip==='oneway';let b=0;
    if(!inbound.hidden)b=renderLeg(inbound,'Return',current.to,current.from,current.return);else inbound.innerHTML='';
    document.getElementById('results-status').textContent=`Found ${a+b} flight options. Connections allow 45 minutes to 24 hours. Schedule snapshot: December 23, 2026.`;
  }
  async function search(scroll){
    if(!validate())return;
    current={from:el('from').value,to:el('to').value,trip:el('trip').value,adults:count('adults'),children:count('children'),infants:count('infants'),depart:el('depart').value,return:el('return').value,nonstop:el('nonstop').checked};
    const query=new URLSearchParams({from:current.from,to:current.to,trip:current.trip,adults:current.adults,children:current.children,infants:current.infants,depart:current.depart});if(current.trip==='roundtrip')query.set('return',current.return);if(current.nonstop)query.set('nonstop','1');
    history.replaceState(null,'',location.pathname+'?'+query);
    const submit=form.querySelector('[type=submit]');submit.disabled=true;submit.textContent='Finding flights…';
    try{await loadData();render();results.hidden=false;if(scroll){results.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});document.getElementById('results-title').focus({preventScroll:true});}}
    catch(e){error.textContent='We couldn’t load the timetable. Please try again in a moment.';error.hidden=false;results.hidden=true;loading=null;}
    finally{submit.disabled=false;submit.textContent='Let’s Go!';}
  }
  form.addEventListener('submit',event=>{event.preventDefault();search(true);});
  document.getElementById('flight-sort').addEventListener('change',()=>{if(data&&current)render();});
  if(params.has('from')&&params.has('to'))search(false);
})();
