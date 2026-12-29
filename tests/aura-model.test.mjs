import test from "node:test";
import assert from "node:assert/strict";
import {initialState,parseAmount,validGoal,cashBalance,filteredTransactions,visibleTransactions,spending,setBudget,addGoal,recordContribution,removeAccount,connectAccounts,reminderDate,BILLS,loadState,saveState} from "../src/aura/model.js";
test("fictional cash is checking plus savings; card debt is excluded",()=>assert.equal(cashBalance(initialState()),1248056));
test("consent can limit the initial connection to one selected institution",()=>assert.deepEqual(connectAccounts(initialState(),["credit"]).accounts,["credit"]));
test("activity supports merchant/category query and income/expense filters",()=>{
 const s=initialState();assert.deepEqual(filteredTransactions(s,"blue").map(t=>t.id),["coffee"]);
 assert.deepEqual(filteredTransactions(s,"",{type:"Income",range:"This month",category:"All categories",account:"All linked accounts"}).map(t=>t.id),["payroll"]);
 assert.equal(filteredTransactions(s,"unmatched").length,0);
});
test("category changes shift tracked sample expense without changing total",()=>{
 const s=initialState(),next={...s,categories:{coffee:"Shopping"}};
 assert.equal(spending(next).find(c=>c.name==="Dining").spent,56150);
 assert.equal(spending(next).reduce((n,c)=>n+c.spent,0),184200);
});
test("invalid amounts never mutate budgets; cents are exact",()=>{
 for(const n of ["","-50","0","NaN","1e5","1.999","Infinity"])assert.equal(parseAmount(n),null);
 assert.equal(parseAmount("650.23"),65023);
 const s=initialState();assert.equal(setBudget(s,"Dining","-50"),s);
 assert.equal(setBudget(s,"Dining","650").limits.Dining,65000);
});
test("goals validate name, amount and future date",()=>{
 assert.equal(validGoal("Office","0","2027-06-30"),false);
 assert.equal(validGoal("Office","1200","2026-12-26"),false);
 assert.equal(validGoal("Office","1200","2027-06-30"),true);
 const s=addGoal(initialState(),{name:"Office",amount:"1200",date:"2027-06-30"},"office");assert.equal(s.goals.at(-1).saved,0);
 assert.equal(recordContribution(s,"office","250","2026-12-27").goals.at(-1).saved,25000);
 assert.equal(recordContribution(s,"laptop","250","2026-12-27").goals.find(g=>g.id==="laptop").saved,50000);
});
test("account revocation guards all transaction selectors, removes local metadata, and updates cash",()=>{
 const s={...initialState(),started:true,notes:{whole:"Private"},categories:{whole:"Other spending"}};
 const next=removeAccount(s,"checking");assert.equal(cashBalance(next),766000);
 assert.equal(visibleTransactions(next).length,0);assert.equal(filteredTransactions(next,"Whole").length,0);assert.deepEqual(next.notes,{});assert.deepEqual(next.categories,{});
 assert.equal(visibleTransactions(connectAccounts(next,["checking"])).length,6);
});
test("reminder dates use sample bill due date",()=>assert.equal(reminderDate(BILLS[0],1),"2026-12-29"));
test("storage round trips and fails safely",()=>{
 let data;const storage={getItem:()=>data,setItem:(_,value)=>{data=value;}};
 assert.equal(loadState(storage).started,false);
 const next={...initialState(),started:true,theme:"dark",reminders:{electricity:"2026-12-29"}};
 assert.equal(saveState(storage,next),true);assert.deepEqual(loadState(storage),next);
 assert.equal(saveState({setItem:()=>{throw Error("blocked");}},next),false);
});
