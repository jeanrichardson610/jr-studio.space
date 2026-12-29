// Vector is a deterministic browser-only concept, never a vehicle integration.
export const DESTINATIONS = ['North Ridge'];
export const COMMANDS = ['lock', 'unlock', 'climate', 'schedule', 'pause', 'resume', 'route'];
export const JOURNEY = ['Prepare route', 'Transfer pending', 'Synchronized', 'Navigate', 'Low charge', 'Confirm stop', 'Charging', 'Complete'];
const clamp = (value, lo, hi) => Math.max(lo, Math.min(hi, value));
export function initialState() {
  return {
    theme: 'night', connected: true, motion: 'parked', speed: 0, charge: 75, range: 240,
    mode: 'Comfort', locked: true, climate: false, driverTemp: 72, passengerTemp: 74,
    target: 100, schedule: false, scheduleTime: '22:00', notify: true, charging: 'idle',
    route: 'none', destination: 'North Ridge', stop: false, warning: 'none', speedLimit: 55,
    onePedal: true, autoHold: true, walkAway: true, welcome: false, driverHeat: true,
    passengerHeat: false, syncZones: false, recirculate: true, defrost: false, fan: 3,
    airflow: 'Face', source: 'Talk', volume: 12, muted: false, playing: true, track: 0,
    centerTab: 'Navigation', phoneTab: 'Vehicle', phoneView: 'overview', pending: null,
    nextId: 1, lastCommand: null, error: null, stage: 0, clock: '18:20',
  };
}
export const parked = s => s.motion === 'parked';
export const critical = s => s.warning === 'critical';
export const vehicleConfigAllowed = s => parked(s) && s.connected && !critical(s);
export function commandAllowed(s, kind) {
  if (!COMMANDS.includes(kind) || !vehicleConfigAllowed(s) || s.pending) return false;
  if (kind === 'lock') return !s.locked;
  if (kind === 'unlock') return s.locked;
  if (kind === 'pause') return s.charging === 'charging';
  if (kind === 'resume') return s.charging === 'paused';
  if (kind === 'route') return s.charging !== 'charging' && s.charging !== 'paused' && ['none','synced','complete'].includes(s.route);
  if (kind === 'schedule') return true;
  return kind === 'climate';
}
const commandNames = { lock:'Lock', unlock:'Unlock', climate:'Climate', schedule:'Schedule', pause:'Pause charging', resume:'Resume charging', route:'Route transfer' };
export const commandLabel = kind => commandNames[kind] || 'Command';
function failPending(s, reason) {
  return { ...s, pending: null, error: reason, lastCommand: s.pending ? { kind: s.pending.kind, status: 'failed' } : s.lastCommand,
    stage: s.pending?.kind === 'route' ? (s.route === 'synced' ? 2 : 0) : s.stage };
}
function ack(s, id) {
  if (!s.pending || s.pending.id !== id) return s;
  const p = s.pending;
  const available = {...s, pending: null};
  if (!commandAllowed(available, p.kind)) return failPending(s, 'Request not confirmed. Last verified vehicle state retained.');
  let next = {...available, lastCommand:{kind:p.kind, status:'acknowledged'}, error:null, clock:'18:21'};
  switch(p.kind) {
    case 'lock': next.locked = true; break;
    case 'unlock': next.locked = false; break;
    case 'climate': next.climate = p.payload.enabled; if (p.payload.temp != null) next.driverTemp = p.payload.temp; break;
    case 'schedule': next.schedule = p.payload.enabled; next.scheduleTime = p.payload.time; break;
    case 'pause': next.charging = 'paused'; break;
    case 'resume': next.charging = 'charging'; break;
    case 'route': next.destination = p.payload.destination; next.route = 'synced'; next.stage = 2; next.stop = false; break;
    default: return s;
  }
  return next;
}
const allowedTabs = ['Navigation','Energy','Climate','Vehicle','Media'];
const phoneTabs = ['Vehicle','Climate','Charge','Trips'];
const settings = ['onePedal','autoHold','walkAway','welcome','driverHeat','passengerHeat','syncZones','recirculate','defrost','notify','muted'];
export function reducer(s, a) {
  switch(a.type) {
    case 'RESET': return {...initialState(), nextId:s.nextId + 1};
    case 'THEME': return {...s, theme: s.theme === 'night' ? 'day' : 'night'};
    case 'CENTER_TAB': return allowedTabs.includes(a.tab) ? {...s, centerTab:a.tab} : s;
    case 'PHONE_TAB': return phoneTabs.includes(a.tab) ? {...s, phoneTab:a.tab, phoneView:'overview'} : s;
    case 'PHONE_VIEW': return {...s, phoneView:a.view, error:null, lastCommand:null};
    case 'DISMISS': return {...s, error:null, lastCommand:null};
    case 'REQUEST': {
      if (!commandAllowed(s, a.kind)) return {...s, error:'Request unavailable. Park, restore connection and resolve any active warning.'};
      let payload = {};
      if (a.kind === 'route') { if (!DESTINATIONS.includes(a.payload?.destination)) return s; payload = {destination:a.payload.destination}; }
      if (a.kind === 'climate') payload = {enabled:!!a.payload?.enabled, temp:clamp(Number(a.payload?.temp) || s.driverTemp, 60, 84)};
      if (a.kind === 'schedule') {
        if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(a.payload?.time || '')) return {...s,error:'Choose a valid start time.'};
        payload = {enabled:!!a.payload.enabled,time:a.payload.time};
      }
      return {...s, pending:{id:s.nextId,kind:a.kind,payload},nextId:s.nextId+1,lastCommand:null,error:null,
        stage:a.kind==='route'?1:s.stage, phoneTab:a.kind==='route'?'Trips':a.kind==='climate'?'Climate':['pause','resume','schedule'].includes(a.kind)?'Charge':'Vehicle', phoneView:'overview'};
    }
    case 'ACK': return ack(s, a.id);
    case 'FAIL': return s.pending?.id === a.id ? failPending(s,'Vehicle did not acknowledge the request. Try again when available.') : s;
    case 'START_GUIDANCE':
      if (!vehicleConfigAllowed(s) || s.route !== 'synced' || s.pending || ['charging','paused'].includes(s.charging)) return s;
      return {...s,route:'active',motion:'moving',speed:45,stage:3,centerTab:'Navigation',clock:'18:24',charging:'idle',lastCommand:null};
    case 'END_ROUTE':
      return s.connected && !critical(s) && !['charging','paused'].includes(s.charging) && ['active','charge-stop'].includes(s.route) ? {...s,route:'none',stop:false,stage:0} : s;
    case 'LOW_CHARGE':
      return s.connected && !critical(s) && s.route==='active' && !s.stop && s.stage===3 ? {...s,charge:10,range:32,mode:'Eco',stage:4,clock:'18:31',centerTab:'Navigation'} : s;
    case 'CONFIRM_STOP':
      return s.connected && !critical(s) && s.stage===4 && s.motion==='moving' ? {...s,route:'charge-stop',stop:true,stage:5,clock:'18:32'} : s;
    case 'ARRIVE_CHARGER':
      return s.connected && !critical(s) && s.stage===5 ? {...s, motion:'parked',speed:0,charge:75,range:240,charging:'charging',stage:6,centerTab:'Energy',phoneTab:'Charge',clock:'18:42'} : s;
    case 'COMPLETE':
      return s.connected && !critical(s) && s.stage===6 && s.charging==='charging' && !s.pending ? {...s,charge:s.target,range:Math.round(s.target*3.2),charging:'complete',route:'complete',stage:7,stop:false,motion:'parked',speed:0,clock:'19:00',phoneTab:'Vehicle',phoneView:'overview'} : s;
    case 'MOTION':
      if (critical(s) || !s.connected || s.motion==='parked' && ['charging','paused'].includes(s.charging)) return s;
      if (parked(s)) {
        let next = s.pending ? failPending(s,'Vehicle began moving before acknowledgement. Request not applied.') : s;
        return {...next,motion:'moving',speed:45};
      }
      return {...s,motion:'parked',speed:0,warning:s.warning==='speed'?'none':s.warning};
    case 'CONNECTION':
      if (!s.connected) return {...s,connected:true,error:null};
      return {...(s.pending?failPending(s,'Connection lost before acknowledgement. Last confirmed state retained.'):s),connected:false};
    case 'WARNING': {
      if (a.warning==='critical') {
        const next=s.pending?failPending(s,'Critical interruption. Request not applied.'):s;
        return {...next,warning:'critical',speed:parked(s)?0:24,centerTab:'Navigation'};
      }
      if (a.warning==='speed' && !parked(s) && s.connected && !critical(s)) return {...s,warning:'speed',speed:65};
      if (a.warning==='none') return {...s,warning:'none',speed:parked(s)?0:45};
      return s;
    }
    case 'MODE': return vehicleConfigAllowed(s) && ['Comfort','Eco','Sport'].includes(a.mode) ? {...s,mode:a.mode}:s;
    case 'TOGGLE': {
      if (!settings.includes(a.key) || !s.connected || critical(s)) return s;
      if (['onePedal','autoHold','walkAway','welcome','notify'].includes(a.key) && (!parked(s)||s.pending)) return s;
      return {...s,[a.key]:!s[a.key],...(a.key==='syncZones'&&!s.syncZones?{passengerTemp:s.driverTemp}:{})};
    }
    case 'STEP': {
      if (!s.connected || critical(s) || ![-1,1].includes(a.delta)) return s;
      const bounds={driverTemp:[60,84],passengerTemp:[60,84],fan:[1,7],volume:[0,30],target:[80,100]};
      if (!bounds[a.key] || a.key==='target'&&(!parked(s)||s.pending)) return s;
      const v=clamp(s[a.key]+a.delta*(a.key==='target'?5:1),...bounds[a.key]);
      return {...s,[a.key]:v,...(s.syncZones&&a.key==='driverTemp'?{passengerTemp:v}:s.syncZones&&a.key==='passengerTemp'?{driverTemp:v}:{})};
    }
    case 'AIRFLOW': return s.connected&&!critical(s)&&['Face','Feet','Defog'].includes(a.value)?{...s,airflow:a.value}:s;
    case 'SOURCE': return s.connected&&!critical(s)&&['Radio','Talk','Phone'].includes(a.value)?{...s,source:a.value}:s;
    case 'PLAY': return s.connected&&!critical(s)?{...s,playing:!s.playing}:s;
    case 'TRACK': return s.connected&&!critical(s)?{...s,track:(s.track+a.delta+3)%3}:s;
    default: return s;
  }
}
export function nextManeuver(s) {
  if (critical(s)) return {label:'CRITICAL',title:'Brake system warning',detail:'Stop safely when possible.'};
  if (!s.connected) return {label:'OFFLINE',title:'Navigation unavailable',detail:'Last route retained'};
  if (s.stage===6) return {label:'CHARGER',title:'Desert Loop Station',detail:s.charging==='paused'?'Charging paused':'Connector connected'};
  if (s.stage===7) return {label:'TRIP COMPLETE',title:'North Ridge',detail:'Parked · charge complete'};
  if (s.stage===4 || s.route==='charge-stop') return {label:'CONTINUE',title:'2.4 mi',detail:'Desert Loop Station'};
  if (s.route==='active') return {label:'TURN RIGHT',title:'0.8 mi',detail:'Desert Loop'};
  return {label:'NAVIGATION',title:s.route==='synced'?'Route ready':'No active route',detail:s.route==='synced'?s.destination:'Awaiting destination'};
}
