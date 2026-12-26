const $ = (id) => document.getElementById(id);
const STORE = "aurelia_demo_account_v1";
const starter = {name:"Alex Morgan",password:"Aurelia2026",account:"8421 6093 2841",balance:12840.50,transactions:[
 {title:"Initial demo balance",date:new Date().toLocaleDateString(),amount:12840.50,type:"credit"}
]};
let account = null;
let currentView = "overview";
let modalMode = "";
function money(n){return new Intl.NumberFormat("en-GB",{style:"currency",currency:"EUR"}).format(n)}
function save(){localStorage.setItem(STORE,JSON.stringify(account))}
function load(){try{const raw=localStorage.getItem(STORE);return raw?JSON.parse(raw):null}catch{return null}}
function initials(name){return (name.trim().split(/\s+/).map(x=>x[0]).slice(0,2).join("")||"A").toUpperCase()}
function showMessage(id,msg){$(id).textContent=msg}
function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2600)}
function showAuth(){ $("authScreen").classList.remove("hidden"); $("dashboard").classList.add("hidden");$("activityView").classList.add("hidden");$("profileView").classList.add("hidden");$("sidebar").style.display="none";$("crumb").textContent="SECURE SIGN IN"; }
function showApp(){ $("authScreen").classList.add("hidden");$("sidebar").style.display="flex";renderAccount();navigate("overview");}
function renderAccount(){
 if(!account)return;
 const name=account.name||"Account holder";const first=name.split(" ")[0];
 $("welcomeTitle").textContent=`Welcome back, ${first}.`;
 $("avatar").textContent=initials(name);$("profileAvatar").textContent=initials(name);
 $("profileName").textContent=name;$("detailName").textContent=name;
 $("detailAccount").textContent="•••• •••• "+account.account.slice(-4);
 $("maskedAccount").textContent="•••• •••• "+account.account.slice(-4);
 $("balanceValue").textContent=Number(account.balance).toLocaleString("en-GB",{minimumFractionDigits:2,maximumFractionDigits:2});
 renderRows();
}
function renderRows(){
 const rows=account.transactions.slice().reverse();
 const html=rows.map(t=>`<div class="transaction-row"><div class="transaction-title"><span class="transaction-icon">${t.type==="credit"?"↙":"↗"}</span>${escapeHtml(t.title)}</div><span class="date">${escapeHtml(t.date)}</span><b class="${t.type==="credit"?"positive":"negative"}">${t.type==="credit"?"+":"−"}${money(Math.abs(t.amount))}</b><span class="status-pill">Completed</span></div>`).join("");
 $("recentRows").innerHTML=rows.slice(0,4).map(t=>`<div class="transaction-row"><div class="transaction-title"><span class="transaction-icon">${t.type==="credit"?"↙":"↗"}</span>${escapeHtml(t.title)}</div><span class="date">${escapeHtml(t.date)}</span><b class="${t.type==="credit"?"positive":"negative"}">${t.type==="credit"?"+":"−"}${money(Math.abs(t.amount))}</b><span class="status-pill">Completed</span></div>`).join("")||emptyRows();
 $("allRows").innerHTML=html||emptyRows();
}
function emptyRows(){return '<div class="transaction-row"><span class="muted">No transactions yet.</span></div>'}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function navigate(view){
 currentView=view;
 ["dashboard","activityView","profileView"].forEach(id=>$(id).classList.add("hidden"));
 if(view==="overview")$("dashboard").classList.remove("hidden");
 if(view==="activity")$("activityView").classList.remove("hidden");
 if(view==="profile")$("profileView").classList.remove("hidden");
 document.querySelectorAll(".nav-item[data-view]").forEach(b=>b.classList.toggle("active",b.dataset.view===view));
 $("crumb").textContent=view.toUpperCase().replace("OVERVIEW","OVERVIEW");
 $("sidebar").classList.remove("open");
}
function addTransaction(title,amount,type){account.transactions.push({title,date:new Date().toLocaleDateString(),amount,type});save();renderAccount()}
function openModal(mode){
 modalMode=mode;$("modalBackdrop").classList.remove("hidden");$("modalMessage").textContent="";
 const fields=$("modalFields");
 const configs={
 deposit:["Deposit funds","Enter an amount to add to your available balance.","Amount (EUR)", "Enter deposit amount"],
 withdraw:["Withdraw funds","Enter an amount to withdraw from your available balance.","Amount (EUR)","Enter withdrawal amount"],
 transfer:["Demo transfer","This demo records a simulated outgoing transfer.","Transfer amount (EUR)","Enter transfer amount"],
 name:["Update account name","Enter the name you would like displayed on your account.","Full name","Enter your full name"],
 password:["Change password","Choose a new password for this demo account.","New password","Enter a new password"]
 };
 const c=configs[mode];$("modalEyebrow").textContent=mode==="name"||mode==="password"?"PROFILE SETTINGS":"ACCOUNT SERVICE";$("modalTitle").textContent=c[0];$("modalDescription").textContent=c[1];
 fields.innerHTML=`<label>${c[2]}<input id="modalValue" ${mode==="password"?"type=password":mode==="name"?"type=text":'type="number" min="0.01" step="0.01"'} placeholder="${c[3]}" required></label>`;
 if(mode==="password")fields.innerHTML+=`<label>Confirm new password<input id="modalConfirm" type="password" placeholder="Re-enter your new password" required></label>`;
 $("modalSubmit").innerHTML=(mode==="name"||mode==="password"?"Save changes":"Confirm transaction")+' <span>→</span>';
 setTimeout(()=>$("modalValue").focus(),50);
}
function closeModal(){$("modalBackdrop").classList.add("hidden");$("modalForm").reset();modalMode=""}
$("loginForm").addEventListener("submit",e=>{
 e.preventDefault();const name=$("loginName").value.trim();const password=$("loginPassword").value;
 if(!name||!password){showMessage("loginMessage","Please complete both fields.");return}
 const existing=load();
 if(existing){if(existing.name.toLowerCase()!==name.toLowerCase()||existing.password!==password){showMessage("loginMessage","The account name or password is incorrect.");return}account=existing}
 else {account={...starter,name,password,transactions:starter.transactions.map(x=>({...x}))};save()}
 showMessage("loginMessage","");showApp();
});
$("createLink").addEventListener("click",()=>{
 const name=prompt("Enter the account holder name for your demo account:");
 if(!name||!name.trim())return;
 const password=prompt("Create a demo password (at least 4 characters):");
 if(!password||password.length<4){showMessage("loginMessage","Please choose a password with at least 4 characters.");return}
 account={...starter,name:name.trim(),password,account:String(Math.floor(1000+Math.random()*9000))+" "+String(Math.floor(1000+Math.random()*9000))+" "+String(Math.floor(1000+Math.random()*9000)),balance:0,transactions:[]};save();showApp();
});
$("forgotLink").addEventListener("click",()=>{
 const existing=load();if(!existing){showMessage("loginMessage","No demo account found. Create an account first.");return}
 const name=prompt("Enter your account holder name:");
 if(!name||name.trim().toLowerCase()!==existing.name.toLowerCase()){showMessage("loginMessage","Account name could not be verified.");return}
 const next=prompt("Identity check passed. Enter a new demo password:");
 if(!next||next.length<4){showMessage("loginMessage","Password must contain at least 4 characters.");return}
 existing.password=next;localStorage.setItem(STORE,JSON.stringify(existing));showMessage("loginMessage","Your demo password has been updated.");
});
$("modalForm").addEventListener("submit",e=>{
 e.preventDefault();const val=$("modalValue").value.trim();const amount=Number(val);
 if(modalMode==="deposit"||modalMode==="withdraw"||modalMode==="transfer"){
  if(!Number.isFinite(amount)||amount<=0){showMessage("modalMessage","Enter a valid amount greater than zero.");return}
  if((modalMode==="withdraw"||modalMode==="transfer")&&amount>account.balance){showMessage("modalMessage","Insufficient available balance.");return}
  if(modalMode==="deposit"){account.balance+=amount;addTransaction("Cash deposit",amount,"credit");toast("Deposit completed successfully.")}
  else {account.balance-=amount;addTransaction(modalMode==="transfer"?"Demo transfer":"Cash withdrawal",amount,"debit");toast(modalMode==="transfer"?"Demo transfer recorded.":"Withdrawal completed successfully.")}
 }else if(modalMode==="name"){
  if(val.length<2){showMessage("modalMessage","Please enter a valid account name.");return}
  account.name=val;save();renderAccount();toast("Account name updated.");
 }else if(modalMode==="password"){
  const confirm=$("modalConfirm").value;if(val.length<4||val!==confirm){showMessage("modalMessage",val.length<4?"Password must contain at least 4 characters.":"Passwords do not match.");return}
  account.password=val;save();toast("Demo password updated.");
 }
 closeModal();renderAccount();
});
$("modalClose").addEventListener("click",closeModal);
$("modalBackdrop").addEventListener("click",e=>{if(e.target===$("modalBackdrop"))closeModal()});
document.querySelectorAll("[data-action]").forEach(b=>b.addEventListener("click",()=>{const a=b.dataset.action;if(a==="profile"){navigate("profile");return}openModal(a)}));
document.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>navigate(b.dataset.view)));
$("quickProfile").addEventListener("click",()=>navigate("profile"));
$("changeNameBtn").addEventListener("click",()=>openModal("name"));
$("changePasswordBtn").addEventListener("click",()=>openModal("password"));
$("logoutBtn").addEventListener("click",()=>{account=null;showAuth();$("loginForm").reset();toast("You have signed out.")});
$("mobileMenu").addEventListener("click",()=>$("sidebar").classList.toggle("open"));
document.querySelectorAll(".show-pass").forEach(b=>b.addEventListener("click",()=>{const input=$(b.dataset.target);input.type=input.type==="password"?"text":"password";b.textContent=input.type==="password"?"Show":"Hide"}));
const existing=load();
if(existing){$("loginName").value=existing.name}
showAuth();
