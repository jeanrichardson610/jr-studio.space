// Fictional, deterministic portfolio fixtures. No banking APIs, credentials,
// payments or notification delivery. Money stored in integer cents.
export const STORAGE_KEY = "jr-studio:aura:v1";
export const TODAY = "2026-12-27";
export const ACCOUNTS = [
  { id:"checking", name:"Everyday checking", kind:"Cash account", digits:"4821", balance:482056, provider:"Aura Demo Bank" },
  { id:"savings", name:"High-yield savings", kind:"Cash account", digits:"7712", balance:766000, provider:"Aura Demo Bank" },
  { id:"credit", name:"Everyday credit card", kind:"Credit account", digits:"9064", balance:38000, provider:"Aura Demo Bank" },
];
export const TRANSACTIONS = [
  {id:"whole", merchant:"Whole Foods", category:"Groceries", kind:"Expense", amount:-6420, date:TODAY, account:"checking"},
  {id:"uber", merchant:"Uber", category:"Transport", kind:"Expense", amount:-2140, date:TODAY, account:"checking", pending:true},
  {id:"payroll", merchant:"Payroll", category:"Income", kind:"Income", amount:248000, date:"2026-12-26", account:"checking"},
  {id:"coffee", merchant:"Blue Bottle", category:"Dining", kind:"Expense", amount:-850, date:"2026-12-26", account:"checking"},
  {id:"transfer", merchant:"Emergency fund", category:"Transfer", kind:"Transfer", amount:25000, date:"2026-12-26", account:"savings"},
  {id:"table", merchant:"Local Table", category:"Dining", kind:"Expense", amount:-4250, date:"2026-12-24", account:"checking"},
];
export const CATEGORIES = [
  {name:"Groceries", spent:43200, limit:60000},
  {name:"Dining", spent:57000, limit:60000},
  {name:"Shopping", spent:34000, limit:25000},
  {name:"Other spending", spent:50000, limit:105000},
];
export const BILLS = [
  {id:"electricity",name:"Electricity",amount:8500,date:"2026-12-30"},
  {id:"internet",name:"Internet",amount:6500,date:"2027-01-02"},
  {id:"phone",name:"Phone",amount:4500,date:"2026-12-20"},
];
export function initialState() {
  return {version:1, started:false, theme:"light", hideBalance:false, accounts:["checking","savings","credit"], creditExpired:true, limits:Object.fromEntries(CATEGORIES.map(c=>[c.name,c.limit])), categories:{}, notes:{}, goals:[
    {id:"emergency",name:"Emergency fund",context:"Safety net",target:500000,saved:320000,date:"2027-06-30",paused:false,contributions:[{amount:25000,date:"2026-12-26"}]},
    {id:"japan",name:"Japan trip",context:"Travel",target:300000,saved:300000,date:"2027-04-30",paused:false,contributions:[]},
    {id:"laptop",name:"New laptop",context:"",target:150000,saved:50000,date:"2027-09-30",paused:true,contributions:[]},
  ], reminders:{}, notifications:{bills:true,goals:true,budget:false,connection:true}, offline:false, failConnect:false, failSave:false};
}
export function loadState(storage) {
  try {
    const raw=JSON.parse(storage.getItem(STORAGE_KEY));
    if(raw?.version===1 && Array.isArray(raw.accounts) && Array.isArray(raw.goals)) return {...initialState(),...raw};
  } catch { /* Unavailable storage should not prevent the demo. */ }
  return initialState();
}
export function saveState(storage,state) {
  try {storage.setItem(STORAGE_KEY, JSON.stringify(state));return true;} catch {return false;}
}
export const money=(cents,whole=false)=>new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",minimumFractionDigits:whole?0:2,maximumFractionDigits:whole?0:2}).format(cents/100);
export const signedMoney=(t)=>t.kind==="Income"?"+ "+money(t.amount,t.amount%100===0).replace(/^ /,""): money(t.amount).replace("-","−");
export const dateLabel=(date,opts={month:"short",day:"numeric",year:"numeric"})=>new Intl.DateTimeFormat("en-US",{...opts,timeZone:"UTC"}).format(new Date(date+"T12:00:00Z"));
export const parseAmount=(str)=>{
  const clean=String(str).trim().replace(/^\$/,"").replace(/,/g,"");
  if(!/^\d+(?:\.\d{1,2})?$/.test(clean))return null;
  const n=Math.round(Number(clean)*100);
  return Number.isSafeInteger(n)&&n>0&&n<=1000000000?n:null;
};
export const validGoal=(name,amount,date)=>Boolean(name.trim()&&name.trim().length<=60&&parseAmount(amount)!==null&&/^\d{4}-\d{2}-\d{2}$/.test(date)&&date>TODAY);
export const cashBalance=s=>ACCOUNTS.filter(a=>a.kind==="Cash account"&&s.accounts.includes(a.id)).reduce((sum,a)=>sum+a.balance,0);
export const activityAllowed=s=>s.accounts.includes("checking");
export function visibleTransactions(s) {
  if(!activityAllowed(s))return [];
  return TRANSACTIONS.filter(t=>s.accounts.includes(t.account)).map(t=>({...t,category:s.categories[t.id]||t.category,note:s.notes[t.id]||""}));
}
export function filteredTransactions(s,query="",filter={type:"All",range:"This month",category:"All categories",account:"All linked accounts"}) {
  const q=query.trim().toLowerCase();
  return visibleTransactions(s).filter(t=> {
    const typeMatches=filter.type==="All"||t.kind===({Expenses:"Expense",Income:"Income",Transfers:"Transfer"}[filter.type]);
    return typeMatches && filter.range!=="Last month" && (filter.category==="All categories"||filter.category===t.category) && (filter.account==="All linked accounts"||filter.account===t.account) && (!q||[t.merchant,t.category].some(v=>v.toLowerCase().includes(q)));
  });
}
export function spending(s) {
  // December is a fictional aggregate; category edits shift the tracked sample
  // expense between buckets without inventing additional bank history.
  const rows=CATEGORIES.map(c=>({...c,limit:s.limits[c.name]??c.limit}));
  for(const t of TRANSACTIONS.filter(t=>t.kind==="Expense")){
    const next=s.categories[t.id];if(!next||next===t.category)continue;
    const from=rows.find(r=>r.name===t.category)||rows.find(r=>r.name==="Other spending");
    const to=rows.find(r=>r.name===next)||rows.find(r=>r.name==="Other spending");
    from.spent+=t.amount;to.spent-=t.amount;
  }
  return rows;
}
export const percent=(saved,target)=>target>0?Math.round(saved/target*100):0;
export const reminderDate=(bill,days)=>{const d=new Date(bill.date+"T12:00:00Z");d.setUTCDate(d.getUTCDate()-days);return d.toISOString().slice(0,10);};
export function removeAccount(s,id){
  if(!s.accounts.includes(id))return s;
  // Remove private transaction notes/category edits associated with revoked access.
  const affected=TRANSACTIONS.filter(t=>t.account===id).map(t=>t.id);
  return {...s,accounts:s.accounts.filter(a=>a!==id),notes:Object.fromEntries(Object.entries(s.notes).filter(([key])=>!affected.includes(key))),categories:Object.fromEntries(Object.entries(s.categories).filter(([key])=>!affected.includes(key)))};
}
export function connectAccounts(s,ids) {return {...s,started:true,accounts:[...new Set([...(s.started?s.accounts:[]),...ids])],creditExpired:false,offline:false,failConnect:false};}
export function setBudget(s,category,amount) {
  if(!CATEGORIES.some(c=>c.name===category)||parseAmount(amount)===null)return s;
  return {...s,limits:{...s.limits,[category]:parseAmount(amount)}};
}
export function addGoal(s,{name,amount,date},id){
  if(!validGoal(name,amount,date)||s.goals.some(g=>g.id===id))return s;
  return {...s,goals:[...s.goals,{id,name:name.trim(),context:"",target:parseAmount(amount),saved:0,date,paused:false,contributions:[]}]};
}
export function recordContribution(s,id,amount,date){
  const cents=parseAmount(amount);
  if(!cents||!/^\d{4}-\d{2}-\d{2}$/.test(date)||date>TODAY)return s;
  return {...s,goals:s.goals.map(g=>g.id===id&&!g.paused?{...g,saved:g.saved+cents,contributions:[{amount:cents,date},...g.contributions]}:g)};
}
