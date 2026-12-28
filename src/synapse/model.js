/* Synapse / Relay – fictional Project Atlas. No network services or side effects. */
export const STORAGE = "jr-studio.synapse.v1";
export const DEMO_PROMPT = "Compare the customer interviews and market notes. Which customer segments should we prioritize for the pilot?";
export const SOURCES = [
  { id:"SRC-024", title:"Interview synthesis", label:"Interview notes", description:"6 interviews · 12 passages", type:"Interview", date:"Dec 22", access:"available", excerpts:[
    { id:"P04", text:"We want to show why we made the decision.", claim:"Teams need visible evidence and rationale." },
    { id:"P07", text:"Preserve rationale before optimizing speed.", claim:"Traceability is a recurring adoption concern." }
  ]},
  { id:"SRC-025", title:"Market notes", label:"Market notes", description:"3 notes · 4 highlights", type:"Research", date:"Dec 24", access:"available", excerpts:[
    {id:"H02",text:"Shared decision records are a recurring requirement.",claim:"Shared decision records support cross-functional work."},
    {id:"H03",text:"Time saved may be the strongest adoption driver.",claim:"The primary value remains uncertain."}
  ]},
  { id:"SRC-026", title:"Pilot planning", label:"Pilot planning", description:"Planning document · 3 milestones", type:"Document", date:"Today", access:"available", excerpts:[{id:"P01",text:"Validate adoption barriers with pilot teams and agree on a success measure before launch.",claim:"Validate the pilot before expansion."}] },
  { id:"SRC-027", title:"Private archive", label:"Private archive", description:"Restricted resource · permission required", type:"Archive", date:"Dec 18", access:"restricted", excerpts:[] }
];
export const STEPS = ["Collect sources","Compare evidence","Save private draft","Request approval"];
export const PLAN = { goal:"Prepare an evidence-aware expansion decision brief.", recipient:"Project Atlas reviewers", effect:"External read-only link (simulated)" };
export const DEFAULT_BODY = "The pilot should prioritize teams with recurring cross-functional decision cycles. The strongest need is preserving evidence and rationale.";
export const REWRITE = "Prioritize a small cross-functional pilot with teams that need to document recurring decisions. Validate adoption barriers, agree on evidence review criteria, and define a success measure before expansion.";
export const ref = (sourceId,passageId) => ({sourceId,passageId});
export const sourceFor = id => SOURCES.find(s=>s.id===id);
export const excerptFor = ({sourceId,passageId}) => sourceFor(sourceId)?.excerpts.find(e=>e.id===passageId);
export const permitted = ids => SOURCES.filter(s=>s.access==="available" && ids.includes(s.id)).map(s=>s.id);
export const revision = artifact => artifact?.revisions.find(r=>r.id===artifact.currentRevisionId);
const refs = [ref("SRC-024","P04"),ref("SRC-025","H02")];
const doc = (id,title,body,sourceRefs,origin="seed",version=1) => ({
  id,title,projectId:"atlas",originResponseId:origin,sourceRefs,visibility:"private",
  currentRevisionId:id+"-v"+version,
  revisions:Array.from({length:version},(_,i)=>({id:id+"-v"+(i+1),version:i+1,body:i===0&&version>1?"Explore a limited pilot with recurring decision-making teams.":body,author:i===0?"Maya":"Maya · reviewed",reason:i===0?"Private draft":"Reviewed recommendation"}))
});
export function initialState(){
  return {
    schema:1, serial:100,theme:"ink",view:"home",scope:permitted(SOURCES.map(s=>s.id)),
    prompt:"", request:null, failNext:false, messages:[{id:"sample",prompt:DEMO_PROMPT,scope:["SRC-024","SRC-025","SRC-026"],body:DEFAULT_BODY,refs,status:"complete"}],
    selectedArtifact:"brief",artifacts:[
      doc("brief","Expansion decision brief",DEFAULT_BODY,refs,"sample",2),
      doc("interviews","Interview synthesis","Teams consistently describe the need for a shared decision record and visible rationale.",[refs[0]],"seed")
    ],proposal:null,
    canvas:[{id:"n1",title:"Interview synthesis",detail:"6 interviews · 12 passages",kind:"source",sourceRef:refs[0]},
      {id:"n2",title:"Market notes",detail:"3 notes · 4 highlights",kind:"source",sourceRef:refs[1]},
      {id:"n3",title:"Pilot segment?",detail:"Which teams need this most?",kind:"open"},
      {id:"n4",title:"Traceable decisions",detail:"Evidence and rationale.",kind:"insight",sourceRef:refs[0]},
      {id:"n5",title:"Prioritize teams",detail:"Cross-functional pilot.",kind:"decision",sourceRef:refs[1]}],
    canvasProposal:null,conflict:"conflict", plan:{...PLAN},run:null,agentFail:false
  };
}
export function restore(raw){
  try{
    const saved=JSON.parse(raw);
    if(saved?.schema!==1 || !Array.isArray(saved.artifacts) || !Array.isArray(saved.messages))return initialState();
    return {...initialState(),...saved,scope:permitted(saved.scope||[]),
      request: saved.request && ["queued","generating"].includes(saved.request.status)?{...saved.request,status:"cancelled"}:saved.request,
      run:saved.run && ["running","approved"].includes(saved.run.status)?{...saved.run,status:saved.run.status==="approved"?"expired":"paused"}:saved.run};
  }catch{return initialState()}
}
export const busy = s => ["queued","generating"].includes(s.request?.status);
const stop = req=>req && {...req,status:"cancelled"};
const log = (run,text)=>({...run,events:[...run.events,{id:run.events.length+1,text}]});
const cancelApproval = (run,reason)=>run && ["pending","approved"].includes(run.status)?log({...run,status:"expired"},reason):run;
function appendRevision(a,body,reason){
  const version=a.revisions.length+1, id=a.id+"-v"+version;
  return {...a,currentRevisionId:id,revisions:[...a.revisions,{id,version,body,author:"Maya",reason}]};
}
function updateArtifact(s,id,body,reason){
  const item=s.artifacts.find(a=>a.id===id);
  if(!item || !body.trim() || revision(item).body===body)return s;
  return {...s,artifacts:s.artifacts.map(a=>a.id===id?appendRevision(a,body,reason):a),
    run:s.run?.approval?.artifactId===id?cancelApproval(s.run,"Artifact revision changed; approval invalidated."):s.run};
}
function response(scope,prompt){
  const selected=SOURCES.filter(s=>scope.includes(s.id)&&s.access==="available");
  if(!selected.length)return {body:"No source was included. I cannot support a recommendation without project evidence. Add permitted sources and try again.",refs:[]};
  const references=selected.map(s=>ref(s.id,s.excerpts[0].id));
  const isPilot=/pilot|segment|customer|compare|recommend|decision|research/i.test(prompt);
  const body=isPilot&&scope.includes("SRC-024")&&scope.includes("SRC-025")?DEFAULT_BODY:
    (isPilot?"Based only on the included project material: ":"Here is the available evidence from the selected Atlas sources: ")+selected.map(s=>s.excerpts[0].claim).join(" ")+" This fixture cannot answer beyond the provided passages.";
  return {body,refs:references};
}
export function reducer(s,a){
  switch(a.type){
    case "RESET": return initialState();
    case "THEME":return {...s,theme:s.theme==="ink"?"paper":"ink"};
    case "NAV":return {...s,view:a.view,request:busy(s)?stop(s.request):s.request,
      run:s.view==="agents"&&a.view!=="agents"&&s.run?.status==="running"?log({...s.run,status:"paused"},"Run paused when leaving Agents."):s.run};
    case "SCOPE":return {...s,scope:permitted(a.ids)};
    case "PROMPT":return {...s,prompt:a.value};
    case "FAIL_NEXT":return {...s,failNext:!s.failNext};
    case "NEW_THREAD":return {...s,view:"conversation",messages:[],prompt:"",request:null};
    case "SEND":{
      if(busy(s)||!s.prompt.trim())return s;
      const id="req-"+s.serial;
      return {...s,serial:s.serial+1,request:{id,prompt:s.prompt.trim(),scope:permitted(s.scope),status:"queued",fail:s.failNext},failNext:false};
    }
    case "TICK":{
      if(s.request?.id!==a.id)return s;
      if(s.request.status==="queued")return {...s,request:{...s.request,status:"generating"}};
      if(s.request.status!=="generating")return s;
      if(s.request.fail)return {...s,request:{...s.request,status:"error"}};
      const msg={...s.request,...response(s.request.scope,s.request.prompt),status:"complete"};
      return {...s,prompt:"",request:null,messages:s.messages.some(m=>m.id===msg.id)?s.messages:[...s.messages,msg]};
    }
    case "STOP":return busy(s)?{...s,request:stop(s.request)}:s;
    case "RETRY":return ["error","cancelled"].includes(s.request?.status)?{...s,prompt:s.request.prompt,serial:s.serial+1,request:{...s.request,id:"req-"+s.serial,scope:permitted(s.scope),status:"queued",fail:false}}:s;
    case "PROMOTE":{
      const m=s.messages.find(m=>m.id===a.messageId&&m.status==="complete");
      if(!m||!m.refs.length)return s;
      const existing=s.artifacts.find(d=>d.originResponseId===m.id);
      if(existing)return {...s,selectedArtifact:existing.id,view:"document",request:busy(s)?stop(s.request):s.request};
      const item=doc("artifact-"+s.serial,a.title?.trim()||"Expansion decision brief",m.body,m.refs,m.id);
      return {...s,serial:s.serial+1,artifacts:[...s.artifacts,item],selectedArtifact:item.id,view:"document",request:busy(s)?stop(s.request):s.request};
    }
    case "OPEN_DOC":return s.artifacts.some(d=>d.id===a.id)?{...s,selectedArtifact:a.id,view:"document",request:busy(s)?stop(s.request):s.request}:s;
    case "SAVE_DOC":return updateArtifact(s,a.id,a.body,"Manual edit");
    case "PROPOSE":{
      const d=s.artifacts.find(d=>d.id===a.id);
      if(!d)return s;
      return {...s,proposal:{id:"proposal-"+s.serial,artifactId:d.id,baseRevisionId:d.currentRevisionId,before:revision(d).body,after:REWRITE},serial:s.serial+1};
    }
    case "DISMISS":return {...s,proposal:null};
    case "APPLY":{
      const p=s.proposal,d=s.artifacts.find(d=>d.id===p?.artifactId);
      if(!p||!d||p.baseRevisionId!==d.currentRevisionId)return s;
      return {...updateArtifact(s,d.id,p.after,"Reviewed AI proposal"),proposal:null};
    }
    case "RESTORE":{
      const d=s.artifacts.find(d=>d.id===a.id),old=d?.revisions.find(r=>r.id===a.revisionId);
      if(!old||d.currentRevisionId===old.id)return s;
      return {...s,artifacts:s.artifacts.map(x=>x.id===d.id?appendRevision(x,old.body,"Restored version "+old.version):x),run:s.run?.approval?.artifactId===d.id?cancelApproval(s.run,"Artifact restored; approval invalidated."):s.run};
    }
    case "CANVAS_PROPOSE":return s.canvasProposal||s.canvas.some(n=>n.id==="pilot-criteria")?s:{...s,canvasProposal:{id:"pilot-criteria",title:"Define pilot success",detail:"Agree on criteria before expansion.",kind:"insight",sourceRef:ref("SRC-026","P01")}};
    case "CANVAS_DISMISS":return {...s,canvasProposal:null};
    case "CANVAS_ACCEPT":return s.canvasProposal?{...s,canvas:[...s.canvas,s.canvasProposal],canvasProposal:null}:s;
    case "CANVAS_ADD":return a.title?.trim()?{...s,serial:s.serial+1,canvas:[...s.canvas,{id:"node-"+s.serial,title:a.title.trim(),detail:a.detail?.trim()||"Personal note",kind:"open"}]}:s;
    case "KEEP_OPEN":return {...s,conflict:"open"};
    case "SYNTHESIS":{
      const existing=s.artifacts.find(d=>d.originResponseId==="research-synthesis");
      if(existing)return {...s,selectedArtifact:existing.id,view:"document",request:busy(s)?stop(s.request):s.request};
      const item=doc("artifact-"+s.serial,"Pilot evidence synthesis","Shared decision records are supported. Primary value remains open: interviews emphasize rationale, while market notes suggest time saved. No willingness-to-pay evidence is available.",[ref("SRC-024","P07"),ref("SRC-025","H03")],"research-synthesis");
      return {...s,serial:s.serial+1,artifacts:[...s.artifacts,item],selectedArtifact:item.id,view:"document",request:busy(s)?stop(s.request):s.request};
    }
    case "PLAN":return {...s,plan:{...s.plan,...a.patch},run:s.run?log({...s.run,status:"expired"},"Plan edited; previous authorization invalidated."):null};
    case "AGENT_FAIL":return {...s,agentFail:!s.agentFail};
    case "RUN":{
      if(["running","pending","approved"].includes(s.run?.status)||!s.plan.goal.trim()||!s.plan.recipient.trim()||!s.scope.length)return s;
      return {...s,serial:s.serial+1,run:{id:"RUN-AT-"+s.serial,status:"running",step:0,scope:permitted(s.scope),plan:{...s.plan},events:[{id:1,text:"Local test run started."}],effects:[],fail:s.agentFail},agentFail:false};
    }
    case "RUN_TICK":{
      const r=s.run;if(r?.id!==a.id)return s;
      if(r.status==="approved"){
        const d=s.artifacts.find(d=>d.id===r.approval?.artifactId);
        if(!d||d.currentRevisionId!==r.approval.revisionId)return {...s,run:cancelApproval(r,"Artifact changed before simulated effect.")};
        if(r.effects.length)return s;
        return {...s,run:log({...r,status:"completed",step:4,effects:[{id:r.id+"-effect-04",type:"mock-read-only-share",recipient:r.approval.recipient}]},"Simulated read-only share logged. No actual link created.")};
      }
      if(r.status!=="running")return s;
      if(r.step===1&&r.fail)return {...s,run:log({...r,status:"failed",fail:false},"Mock evidence step failed. Checkpoint retained.")};
      if(r.step===2){
        const item=doc("agent-"+r.id,"Expansion decision brief",response(r.scope,r.plan.goal).body,response(r.scope,r.plan.goal).refs,r.id);
        const old=s.artifacts.find(d=>d.id===item.id), artifact=old||item;
        return {...s,artifacts:old?s.artifacts:[...s.artifacts,item],run:log({...r,step:3,status:"pending",approval:{id:r.id+"-approval",runId:r.id,stepId:4,artifactId:artifact.id,revisionId:artifact.currentRevisionId,recipient:r.plan.recipient,effect:r.plan.effect}},"Private draft saved. Awaiting human approval.")};
      }
      return {...s,run:log({...r,step:r.step+1},STEPS[r.step]+" complete.")};
    }
    case "PAUSE":return s.run?.status==="running"?{...s,run:log({...s.run,status:"paused"},"Paused at safe checkpoint.")}:s;
    case "RESUME":return ["paused","failed","cancelled"].includes(s.run?.status)&&s.run.step<3?{...s,run:log({...s.run,status:"running",fail:s.run.status==="paused"?s.run.fail:false},"Resumed from checkpoint.")}:s;
    case "STOP_RUN":return ["running","paused","pending","approved"].includes(s.run?.status)?{...s,run:log({...s.run,status:"cancelled"},"Run stopped. No external effect.")}:s;
    case "APPROVE":{
      const r=s.run,p=r?.approval,d=s.artifacts.find(d=>d.id===p?.artifactId);
      if(r?.status!=="pending"||p?.id!==a.id||p.runId!==r.id||p.stepId!==4||!d||d.currentRevisionId!==p.revisionId||p.recipient!==s.plan.recipient||p.effect!==s.plan.effect)return s;
      return {...s,run:log({...r,status:"approved"},"User approved exact simulated effect; processing locally.")};
    }
    case "REJECT":return s.run?.status==="pending"?{...s,run:log({...s.run,status:"rejected"},"User rejected sharing. Draft stays private.")}:s;
    default:return s;
  }
}
