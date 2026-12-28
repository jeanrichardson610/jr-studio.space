export type Quality='Photorealistic'|'Balanced'|'Draft';
export type Draft={name:string;quality:Quality;intensity:number;prompt:string;email:boolean};
export type Job={id:string;name:string;description:string;type:string;quality:Quality;lighting:string;email:boolean;stage:'Rendering'|'Queued';progress:number;prompt?:string};
export const initialDraft:Draft={name:'Sonoran study',quality:'Photorealistic',intensity:50,prompt:'Warm minimal interiors, limestone walls and soft afternoon light.',email:true};
export const initialJobs:Job[]=[
{id:'desert',name:'Desert residence',description:'Living room · photorealistic',type:'Interior visualization',quality:'Photorealistic',lighting:'50%',email:true,stage:'Rendering',progress:60},
{id:'loft',name:'Minimalist loft',description:'Kitchen · warm natural light',type:'Interior visualization',quality:'Photorealistic',lighting:'Warm natural light',email:true,stage:'Rendering',progress:60},
{id:'canyon',name:'Canyon retreat',description:'Exterior · golden hour',type:'Exterior visualization',quality:'Photorealistic',lighting:'Golden hour',email:true,stage:'Queued',progress:0}];
export function validateDraft(draft:Draft){return {name:draft.name.trim()?'':'Enter a project name.',prompt:draft.prompt.trim()?'':'Enter a render prompt.'};}
export function addJob(jobs:Job[],draft:Draft,id:string):Job[]{const errors=validateDraft(draft);if(errors.name||errors.prompt)throw new Error('Invalid render configuration');return [...jobs,{id,name:draft.name.trim(),description:'Interior · '+draft.quality.toLowerCase(),type:'Interior visualization',quality:draft.quality,lighting:draft.intensity+'%',email:draft.email,stage:'Queued',progress:0,prompt:draft.prompt.trim()}];}
export function readStorage<T>(key:string,fallback:T):T{try{const v=localStorage.getItem(key);return v?JSON.parse(v) as T:fallback;}catch{return fallback;}}
export function writeStorage<T>(key:string,value:T){try{localStorage.setItem(key,JSON.stringify(value));}catch{/* Demo stays usable when storage is unavailable. */}}

export function validateReferenceFile(file:Pick<File,'name'|'type'|'size'>):string {
  const valid=/\.(pdf|png|jpe?g)$/i.test(file.name) && (!file.type || ['application/pdf','image/png','image/jpeg'].includes(file.type));
  if(!valid)return 'Unsupported file type. Choose PDF, PNG or JPG.';
  if(file.size>20*1024*1024)return 'File exceeds 20 MB. Choose a smaller file.';
  return '';
}
