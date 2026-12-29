import { useEffect, useReducer, useRef, useState } from 'react';
import { ArrowRight, ArrowUp, Bolt, CarFront, Check, ChevronRight, CircleAlert, Moon, RotateCcw, Sun, Wifi, WifiOff } from 'lucide-react';
import { initialState, reducer, commandAllowed, commandLabel, critical, parked, vehicleConfigAllowed, JOURNEY, nextManeuver } from './model';
import './vector.css';

const ASSET = '/images/figma-projects/vector/assets/';
const CENTER_TABS = ['Navigation', 'Energy', 'Climate', 'Vehicle', 'Media'];
const PHONE_TABS = ['Vehicle','Climate','Charge','Trips'];
const pad = value => String(value).padStart(2,'0');
const Button = ({children, primary=false, className='', ...props}) => <button type="button" className={`v-btn ${primary?'v-primary':''} ${className}`} {...props}>{children}</button>;
function Signal({type='info',title,children}) {
  return <div className={`v-signal v-${type}`}><span className="v-mono">{type==='success'?'SUCCESS':type==='critical'?'CRITICAL':type==='advisory'?'ADVISORY':type==='offline'?'OFFLINE':'INFO'}</span><strong>{title}</strong><p>{children}</p></div>;
}
function Status({label,detail,value='NORMAL',tone='success'}) {
  return <div className={`v-status v-tone-${tone}`}><div><strong>{label}</strong><span>{detail}</span></div><span className="v-mono">{value}</span></div>;
}
function Charge({s,compact=false}) {
  return <div className={`v-charge ${s.charge<=10?'v-low':''} ${compact?'v-charge-compact':''}`}><span className="v-mono">{s.charge<=10?'LOW BATTERY':'STATE OF CHARGE'}</span><strong className="v-display">{s.connected?s.charge+'%':'—'}</strong><div className="v-track" aria-label={s.connected?`Battery ${s.charge}%`:'Battery unavailable'}><div style={{width:s.connected?`${s.charge}%`:'0%'}}/></div><p>{s.connected?s.range+' mi est.':'Last known: '+s.charge+'% · '+s.range+' mi'}</p></div>;
}
function VehicleHeader({s,small=false}) {
  return <header className="v-vehicle-header"><div className="v-brand v-display">VECTOR <small className="v-mono">{s.charging==='charging'?'CHARGING':'READY'}</small></div><div className="v-gear"><strong className="v-display">{parked(s)?'P':'D'}</strong><span>{parked(s)?'Parked':s.mode}</span></div><div className="v-telemetry v-mono">{!small&&<span className={s.charge<=10?'v-advisory-text':'v-energy'}>{s.connected?s.charge+'%':'—'}</span>}<span>78°F</span><span>{s.clock}</span></div></header>;
}
function Maneuver({s}) {
  const m=nextManeuver(s);
  return <div className={`v-maneuver ${critical(s)?'v-critical-maneuver':!s.connected?'v-muted-maneuver':''}`}>
    <div className="v-maneuver-icon">{critical(s)?<CircleAlert/>:!s.connected?<WifiOff/>:m.label==='CONTINUE'?<ArrowUp/>:<ArrowRight/>}</div><div><div className="v-mono">{m.label}</div><strong className="v-display">{m.title}</strong><p>{m.detail}</p></div></div>;
}
function Cluster({s}) {
  return <section aria-label="Digital instrument cluster" className="v-cluster"><VehicleHeader s={s} small/><div className="v-cluster-grid">
    <div className="v-cluster-side"><div className="v-panel"><Charge s={s} compact/></div><div className="v-panel v-power"><span className="v-mono">POWER BALANCE</span><strong className="v-route v-display">{s.connected?(parked(s)?0:62)+' kW':'—'}</strong><div className="v-track"><div style={{width:parked(s)?'0%':'57%'}}/></div><p className="v-mono">REGEN <span>POWER</span></p></div></div>
    <div className="v-panel v-speed"><span className="v-mono">VEHICLE SPEED</span><strong className="v-display">{s.speed}</strong><span className="v-mono">MPH</span><div className={s.warning==='speed'?'v-advisory-text':''}>{s.warning==='speed'?'Speed advisory · ':''}Posted limit {s.speedLimit} mph</div></div>
    <div className="v-cluster-side"><div className="v-panel"><Maneuver s={s}/></div><div className="v-panel v-arrival"><span>{critical(s)?'Brake system':s.connected?(s.stage>=4&&s.stage<=5?'Low battery':s.stage===6?'Current charge':'Arrival charge'):'Data unavailable'}</span><strong className="v-display" style={{color:critical(s)?'var(--critical)':s.charge<=10?'var(--advisory)':'var(--energy)'}}>{critical(s)?'CRITICAL':!s.connected?'—':s.stage>=4&&s.stage<=7?s.charge+'%':s.route==='none'?'—':'61%'}</strong><small>{critical(s)?'Immediate attention':s.connected?'Estimated':'Last confirmed data'}</small></div></div>
  </div></section>;
}
function HUD({s}) {
  return <section aria-label="Head-up display" className="v-hud"><div className="v-hud-speed"><span className="v-mono">VEHICLE SPEED</span><strong className="v-display">{s.speed}</strong><span className="v-mono">MPH</span></div><Maneuver s={s}/></section>;
}
function MapArt({s}) {
  const chargeRoute=s.stage===4||s.route==='charge-stop';
  // The original Day and Night illustrations remain in their original 1160×824 frame.
  // Day charging uses the original charging-path geometry with the Day semantic route color.
  const day=s.theme==='day';
  const image=(name,style,dayAware=true)=> <img className="v-map-layer" key={name} src={ASSET+(day&&dayAware?'Day':'')+name+'.svg'} style={style} alt="" draggable="false"/>;
  const pos=(x,y,w,h=w)=>({left:x/1160*100+'%',top:y/824*100+'%',width:w/1160*100+'%',height:h/824*100+'%'});
  const label=(name,x,y,extra='')=><span className={'v-map-label '+extra} style={{left:x/1160*100+'%',top:y/824*100+'%'}}>{name}</span>;
  const showRoute=s.connected&&['synced','active','charge-stop'].includes(s.route);
  return <div className="v-map" aria-label="Fictional schematic of Desert Loop area, not to scale">
    {['TerrainAreas','NeighborhoodRoads','ArterialRoads'].map(name=>image(name,pos(0,0,1160,824)))}
    {label('CANYON PARK',56,176,'v-map-region')}{label('NORTH RIDGE',590,78,'v-map-region')}{label('SOUTH MESA',932,690,'v-map-region')}
    {label('Mesa Avenue',100,386,'v-map-road')}{label('Desert Loop',595,388,'v-map-road')}{label('Ridge Parkway',530,602,'v-map-road')}
    {showRoute&&(!chargeRoute?<>{image('HighlightedRoute',pos(0,0,1160,824))}{image('DestinationPoint',pos(994,194,32))}{label('North Ridge',930,138,'v-map-pin')}{image('ChargingOption',pos(408,218,24))}{label('Desert Loop Station',446,205,'v-map-pin v-map-energy')}</>:<>{day?<div className="v-day-charge-route" style={pos(0,0,1160,824)} aria-hidden="true"/>:image('HighlightedChargingRoute',pos(0,0,1160,824),false)}{day?image('ChargingOption',pos(408,218,24)):image('ChargeStopPoint',pos(404,214,32),false)}{label('Desert Loop Station',446,205,'v-map-pin v-map-energy')}</>)}
    {image('CurrentPosition',pos(403,663,34))}{label(s.connected?'Current':'Last known',441,655,'v-map-pin')}
    <div className="v-map-heading"><span className="v-mono">{!s.connected?'DATA UNAVAILABLE':chargeRoute?(s.stage===6?'CHARGER ARRIVAL':'CHARGE STOP AHEAD'):s.route==='active'?'ACTIVE ROUTE':'ROUTE PLANNING'}</span><strong>Desert Loop area</strong></div>
    <span className="v-map-scale v-mono">SCHEMATIC · NOT TO SCALE</span>
  </div>;
}
function Stepper({label,value,unit='',onChange,disabled=false,min,max}) {
  return <div className="v-stepper"><Button aria-label={'Decrease '+label} onClick={()=>onChange(-1)} disabled={disabled||value<=min}>−</Button><strong className="v-display">{value}{unit}</strong><Button aria-label={'Increase '+label} onClick={()=>onChange(1)} disabled={disabled||value>=max}>+</Button></div>;
}
function Toggle({label,value,onChange,disabled}) {
  return <button className="v-toggle" type="button" role="switch" aria-checked={value} disabled={disabled} onClick={onChange}><span><strong>{label}</strong><small className="v-mono">{value?'On':'Off'}</small></span><span aria-hidden="true" className={`v-switch ${value?'on':''}`}><i/></span></button>;
}
function Choices({label,values,selected,onChange,disabled}) {
  return <div className="v-choices" role="group" aria-label={label}>{values.map(([value,detail])=><button key={value} type="button" disabled={disabled} aria-pressed={selected===value} onClick={()=>onChange(value)}><strong>{value}</strong><small className="v-mono">{detail}</small></button>)}</div>;
}
function Center({s,dispatch}) {
  const [settings,setSettings]=useState(false);
  const [library,setLibrary]=useState(false);
  const [advanced,setAdvanced]=useState(false);
  const [scheduleTime,setScheduleTime]=useState('22:00');
  const enabled=s.connected&&!critical(s);
  const config=vehicleConfigAllowed(s)&&!s.pending;
  const step=(key,delta)=>dispatch({type:'STEP',key,delta});
  const toggle=key=>dispatch({type:'TOGGLE',key});
  const request=(kind,payload)=>dispatch({type:'REQUEST',kind,payload});
  const nav=s.centerTab==='Navigation';
  const chargeRoute=s.stage===4||s.route==='charge-stop';
  function navigation() {
    return <>
      <MapArt s={s}/>
      <div className="v-panel v-route-info">
        <span className={`v-mono ${chargeRoute?'v-advisory-text':'v-route'}`}>{!s.connected?'CONNECTION UNAVAILABLE':chargeRoute?'CHARGING ADVISORY':s.route==='active'?'ROUTE TO DESTINATION':'DESTINATION'}</span>
        <h3 className="v-display">{!s.connected?'Navigation offline':chargeRoute?'Desert Loop Station':s.destination}</h3>
        <p>{!s.connected?'Live route information unavailable':chargeRoute?(s.stage===6?'At Desert Loop Station · connector connected':'Charging option ahead · 2.4 mi'):s.route==='active'?'Route active · synced with driver display':s.route==='synced'?'Destination synchronized · ready to start':s.route==='complete'?'Trip complete · vehicle parked':'Plan the journey while parked'}</p>
        {!s.connected?<Signal type="offline" title="Live data unavailable">Last confirmed destination: {s.destination}. Reconnect in Simulator controls.</Signal>:<>
          <Maneuver s={s}/>
          <div className="v-data-pair">{chargeRoute?<Charge s={s} compact/>:<div><small>Arrival</small><strong className="v-route v-display">{s.route==='complete'?'19:00':'18:42'}</strong><small className="v-mono">ETA</small></div>}<div><small>{chargeRoute?'Arrival':'Arrival charge'}</small><strong className={`v-display ${chargeRoute?'v-route':'v-energy'}`}>{chargeRoute?'18:38':s.route==='complete'?s.charge:'61'}</strong><small className="v-mono">{chargeRoute?'ETA · Charge stop':'%'}</small></div></div>
          {chargeRoute?<Signal type={s.stop?'success':'advisory'} title={s.stop?'Charge stop confirmed':'Charge stop suggested'}>{s.stop?'Guidance updated across displays.':'Charging destination ahead.'}</Signal>:<Status label={s.route==='active'?'Route active':s.route==='synced'?'Route synchronized':s.route==='complete'?'Trip complete':'Ready to plan'} detail="Synchronized across displays" value="NORMAL"/>}
        </>}
        <div className="v-panel-bottom">
          {s.stage===4?<Button primary disabled={!enabled} onClick={()=>dispatch({type:'CONFIRM_STOP'})}>Confirm charge stop</Button>:s.route==='charge-stop'?<Button disabled={!enabled||['charging','paused'].includes(s.charging)} onClick={()=>dispatch({type:'END_ROUTE'})}>{['charging','paused'].includes(s.charging)?'At charger':'End route'}</Button>:s.route==='active'?<Button disabled={!enabled} onClick={()=>dispatch({type:'END_ROUTE'})}>End route</Button>:s.route==='synced'?<Button primary disabled={!config} onClick={()=>dispatch({type:'START_GUIDANCE'})}>Start guidance</Button>:<Button primary disabled={!commandAllowed(s,'route')} onClick={()=>request('route',{destination:'North Ridge'})}>{s.pending?.kind==='route'?'Transfer pending':'Synchronize route'}</Button>}
        </div>
      </div>
    </>;
  }
  function energy() {
    const session=['charging','paused','complete'].includes(s.charging);
    return <><div className="v-panel v-center-main"><h3 className="v-display">{s.charging==='charging'?'Charging in progress':s.charging==='paused'?'Charging paused':s.charging==='complete'?'Charge complete':'Energy overview'}</h3><p>{session?'Desert Loop Station · connector connected':'Estimated energy & range'}</p><div className="v-energy-stats"><div><h4>Charge session</h4><Charge s={s}/></div><div><h4>Power</h4><strong className="v-display v-energy">{s.charging==='charging'?'125':'0'} kW</strong><p>{s.charging==='charging'?'18 min remaining':s.charging==='paused'?'Session paused':'No active charging'}</p><h4>Energy added</h4><strong className="v-display v-energy">{s.charging==='complete'?'54.0':session?'36.0':'0.0'} kWh</strong><p>Illustrative session</p></div></div><h4>Charging power trend</h4><p>Illustrative session history · kW</p><div className="v-bars" aria-label="Sample charging power trend">{[40,70,105,125,142,136,130,125].map((v,i)=><div key={i}><span className="v-mono">{session?v:0}</span><i style={{height:session?v/142*100+'%':'2%'}}/></div>)}</div></div><div className="v-panel v-center-side"><h4 className="v-display">Charge controls</h4><p>Available while parked</p><div className="v-control"><span className="v-mono">CHARGE TARGET</span><Stepper label="charge target" value={s.target} unit="%" min={80} max={100} disabled={!config} onChange={d=>step('target',d)}/></div><Toggle label="Charge schedule" value={s.schedule} disabled={!config} onChange={()=>request('schedule',{enabled:!s.schedule,time:scheduleTime})}/><label className="v-field">Start time <input type="time" value={scheduleTime} disabled={!config} onChange={e=>setScheduleTime(e.target.value)}/></label><Toggle label="Notify on finish" value={s.notify} disabled={!config} onChange={()=>toggle('notify')}/><Status label="Connector status" detail={s.charging==='charging'?'Session active':s.charging==='paused'?'Session paused':'Available'} value={s.charging==='paused'?'PAUSED':'NORMAL'}/><div className="v-panel-bottom">{s.charging==='charging'||s.charging==='paused'?<Button disabled={!commandAllowed(s,s.charging==='charging'?'pause':'resume')} onClick={()=>request(s.charging==='charging'?'pause':'resume')}>{s.charging==='charging'?'Pause charging':'Resume charging'}</Button>:<Signal type="info" title={s.charging==='complete'?'Charge complete':'No charging session'}>Use the journey controls to simulate arrival at a charger.</Signal>}</div></div></>;
  }
  function climate() {
    return <><div className="v-panel v-center-main"><h3 className="v-display">Cabin climate</h3><p>Direct temperature and comfort adjustment</p><div className="v-control-grid">{[['Driver zone','driverTemp'],['Passenger zone','passengerTemp']].map(([l,k])=><div key={k}><h4>{l}</h4><div className="v-control"><Stepper label={l} value={s[k]} unit="°" min={60} max={84} disabled={!enabled} onChange={d=>step(k,d)}/></div><p>Automatic climate active</p></div>)}</div><h4>Comfort</h4><div className="v-control-grid">{[['Driver seat heating','driverHeat'],['Passenger seat heating','passengerHeat'],['Sync zones','syncZones'],['Recirculation','recirculate']].map(([l,k])=><Toggle key={k} label={l} value={s[k]} disabled={!enabled} onChange={()=>toggle(k)}/>)}</div></div><div className="v-panel v-center-side"><h4 className="v-display">Airflow</h4><p>Simple controls available while driving</p><div className="v-control"><span className="v-mono">FAN SPEED</span><Stepper label="fan speed" value={s.fan} min={1} max={7} disabled={!enabled} onChange={d=>step('fan',d)}/></div><h4>Airflow direction</h4><Choices label="Airflow direction" values={ [['Face','Upper'],['Feet','Lower'],['Defog','Glass']] } selected={s.airflow} disabled={!enabled} onChange={value=>dispatch({type:'AIRFLOW',value})}/><Toggle label="Rear defrost" value={s.defrost} disabled={!enabled} onChange={()=>toggle('defrost')}/><Signal title={parked(s)?'Settings available':'Advanced settings deferred'}>{parked(s)?'Adjust detailed climate preferences while parked.':'Available when the vehicle is parked.'}</Signal>{advanced&&config&&<p>Automatic climate · Both zones follow the selected airflow and fan speed.</p>}<div className="v-panel-bottom"><Button disabled={!config} onClick={()=>setAdvanced(v=>!v)}>{advanced&&config?'Close advanced settings':'Advanced settings'}</Button></div></div></>;
  }
  function vehicle() {
    return <><div className="v-panel v-center-main"><h3 className="v-display">Vehicle controls</h3><p>Personalize the driving experience while parked</p><div className="v-control-grid"><div><h4>Drive mode</h4><Choices label="Drive mode" values={ [['Comfort','Balanced'],['Eco','Efficiency'],['Sport','Response']] } selected={s.mode} disabled={!config} onChange={mode=>dispatch({type:'MODE',mode})}/><p>{s.mode==='Eco'?'Prioritize efficiency.':s.mode==='Sport'?'Responsive power delivery.':'Balanced power delivery for everyday driving.'}</p></div><div><h4>Driving preferences</h4><Toggle label="One-pedal driving" value={s.onePedal} disabled={!config} onChange={()=>toggle('onePedal')}/><Toggle label="Auto hold" value={s.autoHold} disabled={!config} onChange={()=>toggle('autoHold')}/></div></div><h4>Convenience</h4><div className="v-control-grid"><Toggle label="Walk-away lock" value={s.walkAway} disabled={!config} onChange={()=>toggle('walkAway')}/><Toggle label="Welcome lighting" value={s.welcome} disabled={!config} onChange={()=>toggle('welcome')}/></div><Signal type={config?'success':'advisory'} title={config?'Settings available':'Parked-only controls locked'}>{config?'Your preferences can be edited while parked.':'Vehicle configuration is not available while moving, disconnected or interrupted.'}</Signal></div><div className="v-panel v-center-side"><h4 className="v-display">System status</h4><p>Vehicle status remains available in either motion state</p><Status label="Vehicle systems" detail={critical(s)?'Brake system warning':'No active warnings'} value={critical(s)?'CRITICAL':'NORMAL'} tone={critical(s)?'critical':'success'}/><Status label="Tire pressure" detail="Within configured range"/><Status label="Charging system" detail="Available"/><Status label="Software update" detail="Available when parked" value="ADVISORY" tone="advisory"/>{settings&&config&&<p>Vehicle preferences are saved to the current simulation session.</p>}<div className="v-panel-bottom"><Button disabled={!config} onClick={()=>setSettings(v=>!v)}>{settings&&config?'Close settings':'Vehicle settings'}</Button></div></div></>;
  }
  function media() {
    const tracks=['The road ahead','Designing for the journey','Signals from the desert'];
    return <><div className="v-panel v-center-main"><h3 className="v-display">Now playing</h3><p>Talk program · fictional sample content · no audio playback</p><div className="v-media-art"><span className="v-mono v-route">DESERT SIGNALS</span><h3 className="v-display">{tracks[s.track]}</h3><p>Episode {pad(4+s.track)} · Conversation</p><span className="v-mono v-energy">{s.playing?'PLAYING':'PAUSED'}</span></div><div className="v-track v-media-track"><div style={{width:'12%'}}/></div><div className="v-clockline v-mono"><span>02:14</span><span>18:30</span></div><div className="v-row-buttons"><Button disabled={!enabled} onClick={()=>dispatch({type:'TRACK',delta:-1})}>Previous</Button><Button primary disabled={!enabled} onClick={()=>dispatch({type:'PLAY'})}>{s.playing?'Pause':'Play'}</Button><Button disabled={!enabled} onClick={()=>dispatch({type:'TRACK',delta:1})}>Next</Button></div></div><div className="v-panel v-center-side"><h4 className="v-display">Audio controls</h4><p>Direct controls available while driving</p><h4>Source</h4><Choices label="Source" values={ [['Radio','Live'],['Talk','Current'],['Phone','Paired']] } selected={s.source} disabled={!enabled} onChange={value=>dispatch({type:'SOURCE',value})}/><div className="v-control"><span className="v-mono">VOLUME</span><Stepper label="volume" min={0} max={30} value={s.volume} disabled={!enabled} onChange={d=>step('volume',d)}/></div><Toggle label="Mute audio" value={s.muted} disabled={!enabled} onChange={()=>toggle('muted')}/><Signal title={parked(s)?'Library available':'Browsing deferred'}>{parked(s)?'Browse the fictional talk program while parked.':'Browse the media library when parked.'}</Signal>{library&&config&&<div className="v-library">{tracks.map((track,i)=><Button key={track} onClick={()=>dispatch({type:'TRACK',delta:i-s.track})}>{track}</Button>)}</div>}<div className="v-panel-bottom"><Button disabled={!config} onClick={()=>setLibrary(v=>!v)}>{library&&config?'Close library':'Browse library'}</Button></div></div></>;
  }
  return <section className="v-center" aria-label="Center infotainment"><VehicleHeader s={s}/>{critical(s)?<div className="v-center-body v-interruption"><div className="v-panel"><Signal type="critical" title="Brake system warning">Stop safely when possible. Guidance and vehicle configuration are interrupted.</Signal><Maneuver s={s}/></div><div className="v-panel"><h3 className="v-display">Vehicle attention required</h3><p>Persistent warning across cluster, HUD, center and companion. Clear the simulated event using the external controls.</p></div></div>:<div className={'v-center-body '+(nav?'v-nav-body':'')}>{nav?navigation():s.centerTab==='Energy'?energy():s.centerTab==='Climate'?climate():s.centerTab==='Vehicle'?vehicle():media()}</div>}
    <footer className="v-center-footer"><nav aria-label="Center display destinations">{CENTER_TABS.map(tab=><button type="button" key={tab} aria-pressed={s.centerTab===tab} disabled={critical(s)} onClick={()=>dispatch({type:'CENTER_TAB',tab})}>{tab}</button>)}</nav><div className="v-footer-temp"><span className="v-mono">CABIN</span><Stepper label="cabin temperature" value={s.driverTemp} unit="°" min={60} max={84} disabled={!enabled} onChange={d=>step('driverTemp',d)}/></div></footer>
  </section>;
}
function Companion({s,dispatch}) {
  const [requestedTemp,setRequestedTemp]=useState(72);
  const [time,setTime]=useState('22:00');
  const allowed=kind=>commandAllowed(s,kind);
  const request=(kind,payload)=>dispatch({type:'REQUEST',kind,payload});
  const view=v=>dispatch({type:'PHONE_VIEW',view:v});
  const tab=t=>dispatch({type:'PHONE_TAB',tab:t});
  const pending=s.pending;
  const ack=s.lastCommand?.status==='acknowledged'?s.lastCommand:null;
  const lockKind=s.locked?'unlock':'lock';
  const lockName=s.locked?'Unlock':'Lock';
  const isVehicle=s.phoneTab==='Vehicle';
  const diverted=s.stage>=4&&s.stage<=6;
  const offline=!s.connected;
  let title=isVehicle?'Your Vector':s.phoneTab==='Climate'?'Cabin climate':s.phoneTab==='Charge'?'Charging':'Saved trips';
  let subtitle=parked(s)?'Parked · updated just now':'Vehicle moving · read-only';
  let body,actions;
  const door=<Status label="Doors" detail={offline?'Last verified before disconnection':pending?'Last confirmed state':'Last verified just now'} value={s.locked?'LOCKED':'UNLOCKED'} tone={pending?'info':'success'}/>;
  const portrait=<img className="v-vehicle-image" src={ASSET+'VehicleImage.png'} alt="Original Vector silver electric crossover concept"/>;
  if (critical(s)) {
    title='Vehicle warning';subtitle='Attention required';
    body=<>{portrait}<Signal type="critical" title="Brake system warning">Stop safely when possible. Review vehicle status.</Signal>{door}</>;
    actions=<Button disabled>Remote controls unavailable</Button>;
  } else if(offline) {
    title='Connection unavailable';subtitle='Last confirmed vehicle snapshot';
    body=<>{portrait}<Charge s={s}/>{door}<Signal type="offline" title="Vehicle offline">No fresh telemetry or remote requests. Last confirmed settings retained.</Signal></>;
    actions=<Button disabled>Remote controls unavailable</Button>;
  } else if(pending) {
    title=commandLabel(pending.kind)+' requested';subtitle='Waiting for vehicle acknowledgement';
    body=<>{['lock','unlock'].includes(pending.kind)?<>{portrait}{door}</>:pending.kind==='route'?<Status label="Destination" detail="Last confirmed route" value={s.route==='synced'?s.destination:'NOT SYNCED'} tone="info"/>:pending.kind==='climate'?<Status label="Cabin climate" detail="Last confirmed state" value={s.climate?'ON':'OFF'} tone="info"/>:<Status label={pending.kind==='schedule'?'Charge schedule':'Charging'} detail="Last confirmed state" value={pending.kind==='schedule'?(s.schedule?'ON':'OFF'):s.charging.toUpperCase()} tone="info"/>}<Signal title="Request pending">Vehicle has not acknowledged {commandLabel(pending.kind).toLowerCase()}.</Signal></>;
    actions=<Button disabled>Request pending</Button>;
  } else if(isVehicle) {
    if(s.phoneView==='authorize'){
      title=lockName+' vehicle?'; subtitle='Remote access · parked vehicle'; body=<>{portrait}{door}<Signal title="Confirm authorization">Simulate a device authorization before sending.</Signal></>;
      actions=<><Button primary disabled={!allowed(lockKind)} onClick={()=>request(lockKind)}>Authorize {lockKind}</Button><Button onClick={()=>view('overview')}>Cancel</Button></>;
    } else if(s.phoneView==='health'){
      title='Vehicle health';body=<>{portrait}{door}<Status label="Vehicle systems" detail="No active warnings"/><Status label="Tire pressure" detail="Within configured range"/><Status label="Charging system" detail="Available"/><Status label="Software update" detail="Available when parked" value="ADVISORY" tone="advisory"/></>;actions=<Button onClick={()=>view('overview')}>Back to vehicle</Button>;
    } else{
      if(ack&&['lock','unlock'].includes(ack.kind)){title=s.locked?'Vehicle locked':'Vehicle unlocked';subtitle='Acknowledged by vehicle at '+s.clock;}
      if(s.stage===7){title='Trip complete';subtitle='Parked · arrived North Ridge';}
      body=<>{portrait}<Charge s={s}/>{door}{ack&&['lock','unlock'].includes(ack.kind)&&<Signal type="success" title={lockName==='Unlock'?'Lock confirmed':'Unlock confirmed'}>Vehicle reported {s.locked?'locked':'unlocked'} state.</Signal>}{s.stage===7&&<Signal type="success" title="Trip complete">Route complete · {s.charge}% charge reported.</Signal>}</>;
      actions=<><Button primary disabled={!allowed(lockKind)} onClick={()=>view('authorize')}>{lockName} vehicle</Button><Button onClick={()=>view('health')}>Vehicle health</Button></>;
    }
  }else if(s.phoneTab==='Climate'){
    subtitle='Set cabin comfort while parked';body=<><Status label="Cabin climate" detail="Last confirmed state" value={s.climate?'ON':'OFF'}/><div className="v-panel v-phone-control"><span className="v-mono">REQUESTED TEMPERATURE</span><Stepper label="requested temperature" value={requestedTemp} unit="°" min={60} max={84} disabled={!allowed('climate')} onChange={d=>setRequestedTemp(v=>v+d)}/><p>Confirmed cabin setting · {s.driverTemp}°</p></div>{ack?.kind==='climate'?<Signal type="success" title="Climate acknowledged">Vehicle confirmed {s.climate?'preconditioning active':'climate stopped'}.</Signal>:<Signal title="Remote climate">Temperature is a request until acknowledged.</Signal>}</>;
    actions=<Button primary disabled={!allowed('climate')} onClick={()=>request('climate',{enabled:!s.climate,temp:requestedTemp})}>{s.climate?'Stop climate':'Start climate'}</Button>;
  }else if(s.phoneTab==='Charge'){
    const kind=s.charging==='paused'?'resume':'pause';
    title=s.charging==='charging'?'Charging':s.charging==='paused'?'Charging paused':s.charging==='complete'?'Charge complete':'Charge overview';body=<><Charge s={s}/><Status label="Charge session" detail="Last verified" value={s.charging.toUpperCase()}/><div className="v-panel v-phone-control"><h4>Charge schedule</h4><p>Confirmed: {s.schedule?s.scheduleTime:'Off'}</p><label className="v-field">Requested start <input aria-label="Requested charge start" type="time" value={time} disabled={!allowed('schedule')} onChange={e=>setTime(e.target.value)}/></label><Button disabled={!allowed('schedule')} onClick={()=>request('schedule',{enabled:true,time})}>Save schedule</Button>{s.schedule&&<Button disabled={!allowed('schedule')} onClick={()=>request('schedule',{enabled:false,time:s.scheduleTime})}>Turn schedule off</Button>}</div>{ack&&['schedule','pause','resume'].includes(ack.kind)&&<Signal type="success" title={commandLabel(ack.kind)+' acknowledged'}>Vehicle confirmed the requested change.</Signal>}</>;
    actions=['charging','paused'].includes(s.charging)?<Button primary disabled={!allowed(kind)} onClick={()=>request(kind)}>{commandLabel(kind)}</Button>:<Button onClick={()=>tab('Vehicle')}>Back to vehicle</Button>;
  }else{
    title=s.route==='synced'?'Route synchronized':['active','charge-stop'].includes(s.route)?(diverted?(s.stage===6?'At charger':'Charge stop ahead'):'Guidance active'):s.phoneView==='review'?'Review route':'Saved trips';subtitle=parked(s)?'Prepare your route before driving':'Guidance on vehicle · phone read-only';
    body=<><div className="v-panel v-trip-card"><span className="v-mono v-route">{diverted?'CHARGING STOP':'SAVED DESTINATION'}</span><h3 className="v-display">{diverted?'Desert Loop Station':'North Ridge'}</h3><p>Desert Loop area · fictional route</p>{parked(s)&&<MapArt s={diverted?s:{...s,route:'synced',stage:2}}/>}<div className="v-data-pair"><div><small>{s.stage===6?'Arrived':'Estimated arrival'}</small><strong className="v-display v-route">{s.stage===6?'18:42':diverted?'18:38':s.stage===7?'19:00':'18:42'}</strong></div><div><small>{diverted?'Current charge':'Arrival charge'}</small><strong className={`v-display ${s.charge<=10?'v-advisory-text':'v-energy'}`}>{diverted||s.stage===7?s.charge+'%':'61%'}</strong></div></div></div>{s.route==='synced'?<Signal type="success" title="Route synchronized">Ready on the center display.</Signal>:s.stage===6?<Signal type="success" title="At charger">A synchronized charging session is available on the Energy display.</Signal>:<Signal title={parked(s)?'Prepare before driving':'Guidance on center display'}>{parked(s)?'Review the route and send it to your vehicle.':'Phone commands are unavailable while moving.'}</Signal>}</>;
    actions=s.route==='synced'?<Button onClick={()=>tab('Vehicle')}>Back to vehicle</Button>:s.phoneView==='review'?<Button primary disabled={!allowed('route')} onClick={()=>request('route',{destination:'North Ridge'})}>Send to vehicle</Button>:<Button primary disabled={!allowed('route')} onClick={()=>view('review')}>Review route</Button>;
  }
  return <section className="v-phone" aria-label="Mobile companion"><header><strong className="v-display">VECTOR</strong><div className="v-mono"><span className={offline?'v-advisory-text':pending?'v-route':'v-energy'}>{offline?'OFFLINE':pending?'PENDING':'SYNCED'}</span> {s.clock}</div></header><div className="v-phone-content"><h3 className="v-display">{title}</h3><p className="v-phone-subtitle">{subtitle}</p>{body}{s.error&&!offline&&!critical(s)&&<Signal type="advisory" title="Request not confirmed">{s.error}</Signal>}</div><div className="v-phone-actions">{actions}</div><nav aria-label="Mobile companion destinations">{PHONE_TABS.map(t=><button type="button" key={t} aria-pressed={s.phoneTab===t} disabled={!!pending||offline||critical(s)} onClick={()=>tab(t)}>{t}</button>)}</nav></section>;
}

export default function Vector() {
  const [s,dispatch]=useReducer(reducer,undefined,initialState);
  const [failure,setFailure]=useState(false);
  const companionRef=useRef(null);
  useEffect(()=>{
    if(!s.pending)return undefined;
    const id=s.pending.id;
    const timer=setTimeout(()=>dispatch({type:failure?'FAIL':'ACK',id}),1900);
    return ()=>clearTimeout(timer);
  },[s.pending,failure]);
  const running=!!s.pending;
  const blocked=!s.connected||critical(s);
  const phaseAction=()=>{if(s.stage===0){dispatch({type:'PHONE_TAB',tab:'Trips'});dispatch({type:'PHONE_VIEW',view:'review'});companionRef.current?.scrollIntoView({block:'nearest'});}else if(s.stage===2)dispatch({type:'START_GUIDANCE'});else if(s.stage===3)dispatch({type:'LOW_CHARGE'});else if(s.stage===4)dispatch({type:'CONFIRM_STOP'});else if(s.stage===5)dispatch({type:'ARRIVE_CHARGER'});else if(s.stage===6)dispatch({type:'COMPLETE'});else if(s.stage===7){dispatch({type:'RESET'});setFailure(false);}};
  const stageLabels=['Review route on phone','Waiting for acknowledgement','Start guidance','Simulate low charge','Confirm charge stop','Simulate arrival & charging','Complete charging & trip','Restart journey'];
  const stageDisabled=blocked||running||s.stage===1||s.stage===2&&!parked(s)||s.stage===4&&parked(s)||s.stage===6&&s.charging!=='charging'||s.stage===0&&!parked(s);
  return <main className="vector-app" data-theme={s.theme}>
    <div className="v-shell">
      <header className="v-shell-head"><div className="v-shell-brand"><div className="v-mark"><CarFront size={21}/></div><div><h1 className="v-display">VECTOR <span>· COCKPIT SIMULATOR</span></h1><p>JR Studio · Fictional EV concept</p></div></div><div className="v-shell-actions"><Button onClick={()=>dispatch({type:'THEME'})} aria-label={`Switch to ${s.theme==='night'?'Day':'Night'} mode`}>{s.theme==='night'?<Sun size={17}/>:<Moon size={17}/>} {s.theme==='night'?'Day':'Night'} mode</Button><Button onClick={()=>{dispatch({type:'RESET'});setFailure(false);}}><RotateCcw size={16}/> Reset</Button></div></header>
      <section className="v-sim-controls" aria-label="Simulator controls">
        <div className="v-journey-top"><div><span className="v-mono v-route">CONNECTED JOURNEY · SIMULATOR CONTROLS</span><h2 className="v-display">{JOURNEY[s.stage]}</h2></div><Button primary disabled={stageDisabled} onClick={phaseAction}>{stageLabels[s.stage]} <ChevronRight size={18}/></Button></div>
        <ol className="v-journey" aria-label="Journey progress">{JOURNEY.map((title,i)=><li key={title} aria-current={i===s.stage?'step':undefined} className={i<s.stage?'done':i===s.stage?'current':''}><span>{i<s.stage?<Check size={13}/>:pad(i+1)}</span><small>{title}</small></li>)}</ol>
        <div className="v-scenario"><span className="v-mono">SIMULATE</span><Button aria-pressed={!parked(s)} disabled={critical(s)||!s.connected||parked(s)&&['charging','paused'].includes(s.charging)} onClick={()=>dispatch({type:'MOTION'})}>{parked(s)?'Driving':'Park vehicle'}</Button><Button aria-pressed={!s.connected} onClick={()=>dispatch({type:'CONNECTION'})}>{s.connected?<WifiOff size={15}/>:<Wifi size={15}/>} {s.connected?'Offline':'Reconnect'}</Button><Button aria-pressed={critical(s)} onClick={()=>dispatch({type:'WARNING',warning:critical(s)?'none':'critical'})}><CircleAlert size={15}/> {critical(s)?'Clear critical':'Critical warning'}</Button><Button aria-pressed={s.warning==='speed'} disabled={parked(s)||critical(s)||!s.connected} onClick={()=>dispatch({type:'WARNING',warning:s.warning==='speed'?'none':'speed'})}>{s.warning==='speed'?'Clear advisory':'Speed advisory'}</Button><Button aria-pressed={failure} disabled={running} onClick={()=>setFailure(v=>!v)}>{failure?'Acknowledgement failure on':'Fail acknowledgements'}</Button></div>
        <p className="v-demo-note" role="status" aria-live="polite">{running?`${commandLabel(s.pending.kind)} pending · confirmed readings remain unchanged until acknowledgement.`:s.error?s.error:critical(s)?'Critical interruption active. Clear the simulated warning to resume.':!s.connected?'Offline · last confirmed remote state retained.':failure?'Failure simulation armed; remote commands will not change confirmed state.':'All readings and event controls are fictional. No vehicle, maps, audio or remote service is connected.'}</p>
      </section>
      <div className="v-surfaces">
        <div className="v-cockpit">
          <div className="v-driver-row">
            <div className="v-surface"><div className="v-surface-label v-mono">DIGITAL CLUSTER <span>1280 × 480</span></div><Cluster s={s}/></div>
            <div className="v-surface"><div className="v-surface-label v-mono">HEAD-UP DISPLAY <span>800 × 240</span></div><HUD s={s}/></div>
          </div>
          <div className="v-surface"><div className="v-surface-label v-mono">CENTER DISPLAY <span>1920 × 1080</span></div><Center s={s} dispatch={dispatch}/></div>
        </div>
        <aside className="v-companion-area" ref={companionRef}><div className="v-surface-label v-mono">MOBILE COMPANION <span>390 × 844</span></div><Companion s={s} dispatch={dispatch}/><p className="v-companion-note"><Bolt size={14}/> Remote requests are separate from confirmed vehicle state.</p></aside>
      </div>
      <footer className="v-shell-foot"><span>VECTOR · Original concept by Jean Richardson</span><a href="https://www.figma.com/design/8Rl2mVz7V0AkNqlRftoyV7/Vector?node-id=70-2" target="_blank" rel="noopener noreferrer">Figma case study ↗</a></footer>
    </div>
  </main>;
}
