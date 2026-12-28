import { useEffect, useId, useRef, useState } from 'react';
import { Alert, Avatar, Breadcrumb, Button, Dialog, Input, MenuItem, ProjectCard, Select, Slider, Switch, TextArea } from '../prism/components';
import { QueueJob, MetricTile } from './patterns';
import { initialDraft, initialJobs, addJob, validateDraft, readStorage, writeStorage, validateReferenceFile } from './model';
import type { Draft, Job, Quality } from './model';

export type Theme = 'light' | 'dark';
type Props = { theme: Theme; toggleTheme: () => void; onLibrary: () => void };
const goodSample = { name: 'floorplan.pdf', error: '' };
const badSample = { name: 'floorplan.exe', error: 'Unsupported file type. Choose a PDF, PNG or JPG up to 20 MB.' };

function Details({items,footer}:{items:[string,string][];footer?:string}) {
  return <><dl className="details">{items.map(([key,value])=><div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>{footer&&<p className="summary-footer">{footer}</p>}</>;
}
function NextInQueue({job}:{job?:Job}) {
  return <aside className="panel summary"><h3>Next in queue</h3>{job?<><ProjectCard title={job.name} description={job.type} detail="Waiting for resources"/><Details items={[[ 'Quality',job.quality],['Lighting',job.lighting],['Notification',job.email?'Email enabled':'Email disabled']]}/></>:<p>No renders waiting.</p>}</aside>;
}
function RenderSummary({draft}:{draft:Draft}) {
  return <aside className="panel summary config-summary" aria-label="Render summary"><h3>Render summary</h3><ProjectCard title={draft.name.trim()||'Untitled project'} description="Interior visualization" detail={draft.quality+' preset'}/><Details items={[[ 'Quality',draft.quality],['Lighting',draft.intensity+'%'],['Email',draft.email?'Enabled':'Disabled']]} footer="Your render enters the simulated queue after confirmation."/></aside>;
}

export function RenderQueue({theme,toggleTheme,onLibrary}:Props) {
  const [screen,setScreen] = useState<'queue'|'configure'>('queue');
  const [jobs,setJobs] = useState<Job[]>(()=>readStorage('prism-spatia-jobs-v1',initialJobs));
  const [draft,setDraft] = useState<Draft>({...initialDraft});
  const [success,setSuccess] = useState<string>(()=>readStorage('prism-spatia-confirmation-v1',''));
  const [errors,setErrors] = useState({name:'',prompt:''});
  const [plan,setPlan] = useState(goodSample);
  const [confirm,setConfirm] = useState(false);
  const titleRef=useRef<HTMLHeadingElement>(null);
  const submitRef=useRef<HTMLButtonElement>(null);
  const nameRef=useId(), promptRef=useId(), fileRef=useId();
  const initial=useRef(true);

  useEffect(()=>{writeStorage('prism-spatia-jobs-v1',jobs);},[jobs]);
  useEffect(()=>{writeStorage('prism-spatia-confirmation-v1',success);},[success]);
  useEffect(()=>{
    if(initial.current){initial.current=false;return;}
    titleRef.current?.focus();
  },[screen]);

  function navigate(next:'queue'|'configure',recovery=false) {
    if(next==='configure' && screen!=='configure') {
      setDraft({...initialDraft});setErrors({name:'',prompt:''});setPlan(recovery?badSample:goodSample);
    }
    setScreen(next);
  }
  function restart(){setJobs(initialJobs);setSuccess('');setScreen('queue');titleRef.current?.focus();}
  const patch=<K extends keyof Draft>(key:K,value:Draft[K])=>setDraft(prev=>({...prev,[key]:value}));
  function chooseFile(file?:File){
    if(!file)return;
    const error=validateReferenceFile(file);
    setPlan({name:file.name,error});
  }
  function submit(e:React.FormEvent){
    e.preventDefault();
    const result=validateDraft(draft);setErrors(result);
    if(result.name||result.prompt||plan.error){document.getElementById(result.name?nameRef:result.prompt?promptRef:fileRef)?.focus();return;}
    setConfirm(true);
  }
  function cancelConfirmation(){setConfirm(false);requestAnimationFrame(()=>submitRef.current?.focus());}
  function confirmRender(){
    setConfirm(false);
    setJobs(prev=>addJob(prev,draft,typeof crypto.randomUUID==='function'?crypto.randomUUID():Date.now().toString()));
    setSuccess(draft.name.trim());setScreen('queue');
  }

  const configuring=screen==='configure';
  const rendering=jobs.filter(j=>j.stage==='Rendering').length;
  const queued=jobs.length-rendering;
  return <div className="workspace">
    <aside className="sidebar" aria-label="Workspace navigation">
      <div><div className="wordmark">spatia.</div><p className="brand-subtitle">VISUALIZATION STUDIO</p>
      <div className="workspace-nav" role="group" aria-label="Primary"><p>WORKSPACE</p><MenuItem selected={!configuring} onClick={()=>navigate('queue')}>Render queue</MenuItem><MenuItem selected={configuring} onClick={()=>navigate('configure')}>New render</MenuItem><MenuItem onClick={onLibrary}>Prism library</MenuItem></div></div>
      <div className="sidebar-end"><div className="profile"><Avatar initials="JR"/><div><strong>Jean Richardson</strong><span>Personal workspace</span></div></div><Button variant="secondary" onClick={toggleTheme}>{theme==='dark'?'Light mode':'Dark mode'}</Button></div>
    </aside>
    <header className="compact-header"><div className="wordmark">spatia.</div><div><Button variant="secondary" onClick={toggleTheme}>{theme==='dark'?'Light mode':'Dark mode'}</Button><Avatar initials="JR" name="Jean Richardson"/></div></header>
    <div className="workspace-main">
      <div className="top-line"><Breadcrumb items={[{label:'Workspace',onClick:()=>navigate('queue')},{label:configuring?'New render':'Render queue'}]}/>{configuring&&<Button variant="ghost" className="desktop-back" onClick={()=>navigate('queue')}>Back to queue</Button>}</div>
      <header className="page-header"><div><h1 tabIndex={-1} ref={titleRef}>{configuring?'Configure render':'Render queue'}</h1><p>{configuring?'Create a visualization for your project.':'Track your visualizations from queue to final render.'}</p></div>{!configuring&&<Button className="main-action" onClick={()=>navigate('configure')}>New render</Button>}{configuring&&<Button variant="ghost" className="mobile-back" onClick={()=>navigate('queue')}>Back to queue</Button>}</header>
      {configuring?<form className="configure-grid" onSubmit={submit} noValidate>
        <section className="panel form-panel"><h2>Render configuration</h2>
          <div className="form-fields">
            <div className="name-field"><Input id={nameRef} label="Project name" helper="Use a descriptive name for the render." error={errors.name} required value={draft.name} onChange={e=>{patch('name',e.target.value);setErrors(prev=>({...prev,name:''}));}}/></div>
            <div className="quality-field"><Select label="Quality preset" helper="Choose an output quality." value={draft.quality} onChange={e=>patch('quality',e.target.value as Quality)}>{['Photorealistic','Balanced','Draft'].map(v=><option key={v}>{v}</option>)}</Select></div>
            <div className="prompt-field"><TextArea id={promptRef} label="Render prompt" helper="Include material and lighting details." error={errors.prompt} required value={draft.prompt} onChange={e=>{patch('prompt',e.target.value);setErrors(prev=>({...prev,prompt:''}));}}/></div>
            <div className="lighting-field"><Slider label="Lighting intensity" value={draft.intensity} onChange={v=>patch('intensity',v)}/><Switch label="Email when complete" checked={draft.email} onChange={v=>patch('email',v)}/></div>
            <div className="plan-field">
              <label htmlFor={fileRef}>Reference plan</label>
              <div className="plan-upload"><input id={fileRef} type="file" accept=".pdf,.png,.jpg,.jpeg" aria-invalid={!!plan.error} aria-describedby={fileRef+'-status'} onChange={e=>{chooseFile(e.target.files?.[0]);e.target.value='';}}/>
              <p id={fileRef+'-status'} role={plan.error?'alert':'status'} className={plan.error?'p-error':'p-helper'}>{plan.error ? plan.name+': '+plan.error : 'Ready · '+plan.name}</p>
              <div className="plan-actions"><Button variant="secondary" onClick={()=>setPlan(goodSample)}>Use valid sample</Button><Button variant="ghost" onClick={()=>setPlan(badSample)}>Try invalid sample</Button></div>
              <p className="p-helper">Local file validation only. Files are not uploaded.</p></div>
            </div>
          </div>
          <div className="form-actions"><Button variant="secondary" onClick={()=>navigate('queue')}>Cancel</Button><button ref={submitRef} type="submit" className="p-button p-button--primary">Queue render</button></div>
        </section><RenderSummary draft={draft}/>
      </form>:<>
        {success&&<Alert tone="success" title="Render queued">{success} was added to the simulated queue.</Alert>}
        <section className="metrics" aria-label="Render metrics"><MetricTile label="Active renders" value={String(jobs.length).padStart(2,'0')} description={rendering+' rendering · '+queued+' queued'} compactLabel="Active" compactDescription={rendering+' rendering'}/><MetricTile label="Completed" value="24" description="This month"/><MetricTile label="Avg. render time" value="1m 42s" description="Across all projects" compactLabel="Avg. time" compactDescription="All projects"/></section>
        <div className="queue-grid"><section className="panel queue-panel"><div className="section-heading"><h2>Active renders</h2><span>{jobs.length} jobs</span></div><div className="job-list">{jobs.map(j=><QueueJob key={j.id} job={j}/>)}</div></section><NextInQueue job={jobs.find(j=>j.stage==='Queued')}/></div>
        <div className="demo-actions"><Button variant="secondary" onClick={()=>navigate('configure',true)}>Try file recovery</Button><Button variant="ghost" onClick={restart}>Reset demo</Button></div>
      </>}
      <footer className="workspace-footer"><Button variant="ghost" onClick={onLibrary}>Prism component library</Button><span>JR Studio · Local simulation</span></footer>
    </div>
    <Dialog open={confirm} title="Confirm render" onClose={cancelConfirmation} onConfirm={confirmRender} confirmLabel="Confirm and queue"><p>Queue <strong>{draft.name.trim()}</strong> using the {draft.quality.toLowerCase()} preset?</p><p className="p-helper">This is a local portfolio simulation. No render or notification is sent.</p></Dialog>
  </div>;
}
