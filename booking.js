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
  let step='depart',selection={outbound:null,inbound:null},displayed=[];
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
    const chosen=step==='return'?selection.inbound:selection.outbound;const selected=!!chosen&&itineraryKey(chosen)===itineraryKey(item);
    const segments=item.legs.map((f,i)=>`<li><strong>${esc(f.number)} · ${f.origin} to ${f.destination}</strong><p>${esc(prettyDate(localDate(f.departure,zones[f.origin])))} · ${timeMarkup(f.departure,f.origin,date)} ${f.origin} to ${timeMarkup(f.arrival,f.destination,date)} ${f.destination}</p><p>${duration(f.duration_minutes)} · Boeing 737 MAX 8</p>${i<item.legs.length-1?`<p class="layover-note">${duration(Math.round((item.legs[i+1].departure-f.arrival)/minute))} connection in ${esc(airports[f.destination].city)} (${f.destination})${localDate(item.legs[i+1].departure,zones[f.destination])!==localDate(f.arrival,zones[f.destination])?' · Overnight connection':''}</p>`:''}</li>`).join('');
    return `<article class="flight-card${selected?' is-selected':''}" aria-label="${first.origin} to ${last.destination}, option ${index+1}"><div class="flight-card-top"><div><span class="flight-time">${timeMarkup(first.departure,first.origin,date)}</span><span class="flight-airport">${first.origin}<small>${esc(airports[first.origin].city)}</small></span></div><div class="flight-path"><span>${duration(item.duration)}</span><div class="flight-path-line" aria-hidden="true"></div><span>${stops?'1 stop · '+first.destination:'Nonstop'}</span>${seasonal?'<span class="seasonal-result">Seasonal</span>':''}</div><div><span class="flight-time">${timeMarkup(last.arrival,last.destination,date)}</span><span class="flight-airport">${last.destination}<small>${esc(airports[last.destination].city)}</small></span></div><div class="fare-block"><strong>$${item.fare}</strong><small>per traveler</small>${seated>1?`<small>$${groupFare} for ${seated} seated travelers</small>`:''}${current.infants?`<small>${current.infants} lap infant${current.infants===1?'':'s'} · $0</small>`:''}<button class="button select-flight" type="button" data-flight-key="${esc(itineraryKey(item))}" aria-pressed="${selected}" aria-label="${selected?'Selected':'Select'} flight option ${index+1}">${selected?'Selected':'Select'}</button></div></div><details><summary>Flight details</summary><ol class="segment-list">${segments}</ol></details></article>`;
  }
  function itineraryKey(item){return item.legs.map(f=>f.number+'@'+f.departure).join('/');}
  function queryFor(targetStep){
    const query=new URLSearchParams({from:current.from,to:current.to,trip:current.trip,adults:current.adults,children:current.children,infants:current.infants,depart:current.depart});
    if(current.trip==='roundtrip')query.set('return',current.return);
    if(current.nonstop)query.set('nonstop','1');
    if(selection.outbound)query.set('outbound',itineraryKey(selection.outbound));
    if(targetStep==='return'){query.set('step','return');if(selection.inbound)query.set('inbound',itineraryKey(selection.inbound));}
    return query;
  }
  function candidates(returning){
    const options=itineraries(returning?current.to:current.from,returning?current.from:current.to,returning?current.return:current.depart,current.nonstop);
    return returning&&selection.outbound?options.filter(x=>x.departure>=selection.outbound.arrival+data.connection_min_minutes*minute):options;
  }
  function render(){
    const returning=step==='return';const from=returning?current.to:current.from,to=returning?current.from:current.to,date=returning?current.return:current.depart;
    document.title=(returning?'Choose your return':'Choose your departure')+' | Go!';
    document.getElementById('step-label').textContent=returning?'Choose your return':'Choose your departure';
    document.getElementById('results-title').textContent=airports[from].city+' to '+airports[to].city;
    document.getElementById('results-summary').textContent=prettyDate(date)+' · '+travelerText(current.adults,current.children,current.infants);
    document.getElementById('flight-steps').innerHTML=current.trip==='roundtrip'?(returning?`<a class="step-complete" href="booking.html?${esc(queryFor('depart'))}">1 Departure</a><span class="step-current" aria-current="step">2 Return</span>`:'<span class="step-current" aria-current="step">1 Departure</span><span>2 Return</span>'):'<span class="step-current" aria-current="step">Choose your flight</span>';
    const chosen=document.getElementById('chosen-outbound');chosen.hidden=!returning;
    if(returning){const item=selection.outbound,first=item.legs[0],last=item.legs.at(-1);chosen.innerHTML=`<span><strong>Departure selected</strong> · ${first.origin} to ${last.destination} · ${esc(prettyDate(current.depart))} · ${timeMarkup(first.departure,first.origin,current.depart)} to ${timeMarkup(last.arrival,last.destination,current.depart)}</span><a href="booking.html?${esc(queryFor('depart'))}">Change</a>`;}
    const sort=document.getElementById('flight-sort').value;
    displayed=candidates(returning);
    displayed.sort((a,b)=>sort==='duration'?a.duration-b.duration||a.departure-b.departure:sort==='departure'?a.departure-b.departure||a.duration-b.duration:a.fare-b.fare||a.duration-b.duration);
    document.getElementById('flight-options').innerHTML=displayed.length?displayed.map((x,i)=>card(x,date,i)).join(''):`<div class="no-flights"><h4>No flights match this search.</h4><p>${current.nonstop?'Turn off “Nonstop only” in Change search for connecting options.':returning?'Try another return date in Change search. Returns must leave after your selected arrival.':'Try another date or airport in Change search.'}</p></div>`;
    document.getElementById('results-status').textContent=`${displayed.length} ${returning?'return':'departure'} flight options.`;
    updateSelectionBar();
  }
  function updateSelectionBar(){
    const returning=step==='return',item=returning?selection.inbound:selection.outbound;
    const label=document.getElementById('selection-label'),detail=document.getElementById('selection-detail'),next=document.getElementById('continue-return');
    next.hidden=returning||current.trip==='oneway';next.disabled=!selection.outbound;
    if(!item){label.textContent=returning?'Select your return flight':'Select your departure flight';detail.textContent='';return;}
    const first=item.legs[0],last=item.legs.at(-1),seated=current.adults+current.children;
    const total=(item.fare+(returning?selection.outbound.fare:0))*seated;
    label.textContent=returning?'Your flights are selected':current.trip==='roundtrip'?'Departure selected':'Flight selected';
    detail.innerHTML=`${first.origin} to ${last.destination} · <strong>$${total}</strong> sample ${returning?'trip':'flight'} total${seated>1?' for '+seated+' seated travelers':''}`;
  }
  document.getElementById('flight-options').addEventListener('click',event=>{
    const button=event.target.closest('[data-flight-key]');if(!button)return;
    const item=displayed.find(x=>itineraryKey(x)===button.dataset.flightKey);if(!item)return;
    if(step==='return')selection.inbound=item;else{selection.outbound=item;selection.inbound=null;}
    history.replaceState(null,'',location.pathname+'?'+queryFor(step));render();
    [...document.querySelectorAll('[data-flight-key]')].find(x=>x.dataset.flightKey===itineraryKey(item))?.focus({preventScroll:true});
  });
  document.getElementById('continue-return').addEventListener('click',()=>{
    if(selection.outbound&&current.trip==='roundtrip')location.assign('booking.html?'+queryFor('return'));
  });
  async function search(scroll,restore=false){
    if(!validate()){document.getElementById('edit-search').open=true;return;}
    current={from:el('from').value,to:el('to').value,trip:el('trip').value,adults:count('adults'),children:count('children'),infants:count('infants'),depart:el('depart').value,return:el('return').value,nonstop:el('nonstop').checked};
    step='depart';selection={outbound:null,inbound:null};
    const submit=form.querySelector('[type=submit]');submit.disabled=true;submit.textContent='Finding flights…';
    document.querySelector('main').setAttribute('aria-busy','true');
    try{
      await loadData();
      if(restore){
        selection.outbound=candidates(false).find(x=>itineraryKey(x)===params.get('outbound'))||null;
        if(current.trip==='roundtrip'&&params.get('step')==='return'&&selection.outbound){step='return';selection.inbound=candidates(true).find(x=>itineraryKey(x)===params.get('inbound'))||null;}
      }
      history.replaceState(null,'',location.pathname+'?'+queryFor(step));
      render();results.hidden=false;document.body.classList.add('has-results');document.getElementById('edit-search').open=false;
      if(scroll){document.querySelector('main').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});document.getElementById('results-title').focus({preventScroll:true});}
    }
    catch(e){error.textContent='We couldn’t load the timetable. Please try again.';error.hidden=false;results.hidden=true;document.getElementById('edit-search').open=true;loading=null;}
    finally{submit.disabled=false;submit.textContent='Let’s Go!';document.querySelector('main').removeAttribute('aria-busy');}
  }
  form.addEventListener('submit',event=>{event.preventDefault();search(true);});
  document.getElementById('flight-sort').addEventListener('change',()=>{if(data&&current)render();});
  if(params.has('from')&&params.has('to')){document.body.classList.add('search-requested');document.getElementById('edit-search').open=false;search(false,true);}
})();
