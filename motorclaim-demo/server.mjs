import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
const root=path.dirname(fileURLToPath(import.meta.url)), data=path.join(root,'data'), pub=path.join(root,'public');
fs.mkdirSync(path.join(data,'uploads'),{recursive:true});
const dbPath=path.join(data,'db.json');
const policies=[
 {number:'POL-1001',type:'Comprehensive',holder:'Asha Demo',vehicle:'Toyota Corolla',plate:'DEMO 1001',insurer:'Horizon Motor Insurance',start:'2025-01-01',end:'2035-12-31'},
 {number:'POL-1002',type:'Third Party',holder:'Asha Demo',vehicle:'Honda City',plate:'DEMO 1002',insurer:'Cedar Insurance',start:'2025-01-01',end:'2035-12-31'},
 {number:'POL-1003',type:'Comprehensive',holder:'Asha Demo',vehicle:'Hyundai i20',plate:'DEMO 1003',insurer:'Horizon Motor Insurance',start:'2020-01-01',end:'2024-12-31'},
 {number:'POL-1004',type:'Comprehensive',holder:'Asha Demo',vehicle:'Kia Seltos',plate:'DEMO 1004',insurer:'Cedar Insurance',start:'2036-01-01',end:'2040-12-31'}
];
const statuses=['Draft','Submitted','Under review','Approved','Rejected'];
const initial=()=>({sessions:{},next:1004,claims:[
 {id:'CLM-1001',policyNumber:'POL-1001',accidentDate:'2026-12-10',accidentNumber:'ACC-DEMO-101',location:'Demo City, Central Road',description:'Minor rear bumper damage',parties:[{name:'Asha Demo',plate:'DEMO 1001',liability:0},{name:'Ravi Demo',plate:'DEMO 2001',liability:100}],documents:[],bankReference:'DEMO-BANK-1001',status:'Under review',createdAt:'2026-12-10T09:00:00Z',updatedAt:'2026-12-11T09:00:00Z',history:[{status:'Submitted',at:'2026-12-10T09:00:00Z'},{status:'Under review',at:'2026-12-11T09:00:00Z'}]},
 {id:'CLM-1002',policyNumber:'POL-1002',accidentDate:'2026-12-12',accidentNumber:'ACC-DEMO-102',location:'Demo City, North Road',description:'Side panel damage',parties:[{name:'Asha Demo',plate:'DEMO 1002',liability:20},{name:'Mira Demo',plate:'DEMO 2002',liability:80}],documents:[],bankReference:'DEMO-BANK-1002',status:'Submitted',createdAt:'2026-12-12T09:00:00Z',updatedAt:'2026-12-12T09:00:00Z',history:[{status:'Submitted',at:'2026-12-12T09:00:00Z'}]},
 {id:'CLM-1003',policyNumber:'POL-1001',accidentDate:'2026-12-05',accidentNumber:'ACC-DEMO-103',location:'Demo City, West Road',description:'Mirror damage',parties:[{name:'Asha Demo',plate:'DEMO 1001',liability:100}],documents:[],bankReference:'DEMO-BANK-1003',status:'Approved',createdAt:'2026-12-05T09:00:00Z',updatedAt:'2026-12-08T09:00:00Z',history:[{status:'Submitted',at:'2026-12-05T09:00:00Z'},{status:'Approved',at:'2026-12-08T09:00:00Z'}]}
]});
let db=fs.existsSync(dbPath)?JSON.parse(fs.readFileSync(dbPath,'utf8')):initial();
function save(){fs.writeFileSync(dbPath+'.tmp',JSON.stringify(db,null,2));fs.renameSync(dbPath+'.tmp',dbPath)} save();
const now=()=>new Date().toISOString();
const err=(status,message)=>Object.assign(new Error(message),{status});
function json(res,status,obj,headers={}){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',...headers});res.end(JSON.stringify(obj))}
async function body(req,limit=12*1024*1024){let chunks=[],len=0;for await(const c of req){len+=c.length;if(len>limit)throw err(413,'Request too large');chunks.push(c)}return Buffer.concat(chunks)}
async function readJSON(req){try {const parsed=JSON.parse((await body(req,1024*1024)).toString()||'{}');if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))throw Error();return parsed}catch(e){if(e.status)throw e;throw err(400,'Invalid JSON object')}}
function token(req){return req.headers.authorization?.startsWith('Bearer ')?req.headers.authorization.slice(7):req.headers.cookie?.split(';').map(s=>s.trim()).find(s=>s.startsWith('demo_session='))?.split('=')[1]}
function auth(req){const t=token(req);if(!t||!db.sessions[t])throw err(401,'Please log in');return t}
function getClaim(id){const c=db.claims.find(x=>x.id===id);if(!c)throw err(404,'Claim not found');return c}
function policyCheck(number,date){const p=policies.find(x=>x.number===number);if(!p)return {valid:false,reason:'Policy not found'};if(!/^\d{4}-\d{2}-\d{2}$/.test(date||'')||Number.isNaN(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date)return {valid:false,reason:'Enter a valid accident date',policy:p};if(date<p.start||date>p.end)return {valid:false,reason:'Policy was not active on the accident date',policy:p};if(date>now().slice(0,10))return {valid:false,reason:'Accident date cannot be in the future',policy:p};return {valid:true,reason:'Policy active on accident date',policy:p}}
const fields=['policyNumber','accidentDate','accidentNumber','location','description','parties','bankReference'];
function clean(input){let result={};for(const f of fields)if(f in input){if(f==='parties'){if(!Array.isArray(input[f])||input[f].length>10)throw err(400,'Parties must be an array of up to 10');result[f]=input[f].map(p=>{if(!p||typeof p!=='object')throw err(400,'Invalid party');return {name:String(p.name??'').slice(0,100),plate:String(p.plate??'').slice(0,40),liability:p.liability===''||p.liability==null?null:Number(p.liability)}})}else{if(typeof input[f]!=='string')throw err(400,f+' must be a string');result[f]=input[f].trim().slice(0,1000)}}return result}
function validate(c){const p=policyCheck(c.policyNumber,c.accidentDate);if(!p.valid)throw err(422,p.reason);for(const f of ['accidentNumber','location','description','bankReference'])if(!c[f])throw err(422,f+' is required');if(!c.parties.length||c.parties.some(p=>!p.name.trim()||!p.plate.trim()||p.liability===null||!Number.isInteger(p.liability)||p.liability<0||p.liability>100)||c.parties.reduce((s,p)=>s+p.liability,0)!==100)throw err(422,'Parties need name, plate and integer liability totaling 100%');if(!c.documents.some(d=>d.type==='Accident report'))throw err(422,'Upload an Accident report');if(db.claims.some(x=>x.id!==c.id&&x.status!=='Draft'&&x.accidentNumber===c.accidentNumber&&x.policyNumber===c.policyNumber))throw err(409,'A submitted claim already exists for this accident and policy')}
function touch(c,status){c.updatedAt=now();if(status&&status!==c.status){c.status=status;c.history.push({status,at:c.updatedAt})}save()}
function report(c){return ['MOTOR CLAIM REPORT', 'Claim: '+c.id,'Status: '+c.status,'Policy: '+c.policyNumber,'Accident: '+c.accidentNumber,'Date: '+c.accidentDate,'Location: '+c.location,'Description: '+c.description,'Parties:',...c.parties.map(p=>p.name+' | '+p.plate+' | '+p.liability+'%'),'Documents: '+c.documents.map(d=>d.name).join(', '),'Synthetic demonstration only.'].join('\n')}
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8'};
const server=http.createServer(async(req,res)=>{try{
 const u=new URL(req.url,'http://localhost'), p=u.pathname,m=req.method;
 if(p==='/api/health')return json(res,200,{status:'ok'});
 if(p==='/api/auth/login'&&m==='POST'){const b=await readJSON(req);if(b.email!=='demo@motorclaim.test'||b.password!=='Demo@123')throw err(401,'Invalid email or password');const t=randomUUID();db.sessions[t]={createdAt:now()};save();return json(res,200,{token:t,user:{name:'Asha Demo',email:b.email}},{'Set-Cookie':'demo_session='+t+'; HttpOnly; SameSite=Strict; Path=/'})}
 if(p.startsWith('/api/')){
  const t=auth(req);
  if(p==='/api/auth/me'&&m==='GET')return json(res,200,{name:'Asha Demo',email:'demo@motorclaim.test'});
  if(p==='/api/auth/logout'&&m==='POST'){delete db.sessions[t];save();return json(res,200,{success:true},{'Set-Cookie':'demo_session=; Max-Age=0; HttpOnly; SameSite=Strict; Path=/'})}
  if(p==='/api/policies'&&m==='GET')return json(res,200,policies);
  if(p==='/api/policies/validate'&&m==='POST'){const b=await readJSON(req);const result=policyCheck(b.policyNumber,b.accidentDate);return json(res,result.valid?200:422,result)}
  if(p==='/api/claims'&&m==='GET'){let a=db.claims;const s=u.searchParams.get('status'),q=u.searchParams.get('q')?.toLowerCase();if(s)a=a.filter(c=>c.status===s);if(q)a=a.filter(c=>[c.id,c.policyNumber,c.accidentNumber,c.location].some(v=>v.toLowerCase().includes(q)));return json(res,200,a.slice().reverse())}
  if(p==='/api/claims'&&m==='POST'){const b=clean(await readJSON(req));const c={id:'CLM-'+db.next++,policyNumber:'',accidentDate:'',accidentNumber:'',location:'',description:'',parties:[],bankReference:'',...b,documents:[],status:'Draft',createdAt:now(),updatedAt:now(),history:[{status:'Draft',at:now()}]};db.claims.push(c);save();return json(res,201,c)}
  const match=p.match(/^\/api\/claims\/([^/]+)(?:\/([^/]+))?(?:\/([^/]+))?$/);
  if(match){const c=getClaim(match[1]),action=match[2],docId=match[3];
   if(!action&&m==='GET')return json(res,200,c);
   if(!action&&(m==='PATCH'||m==='PUT')){if(c.status!=='Draft')throw err(409,'Only drafts can be edited');const b=clean(await readJSON(req));if(m==='PUT')Object.assign(c,{policyNumber:'',accidentDate:'',accidentNumber:'',location:'',description:'',parties:[],bankReference:''});Object.assign(c,b);touch(c);return json(res,200,c)}
   if(!action&&m==='DELETE'){if(c.status!=='Draft')throw err(409,'Only drafts can be deleted');db.claims=db.claims.filter(x=>x.id!==c.id);for(const d of c.documents)fs.rmSync(path.join(data,'uploads',d.id),{force:true});save();res.writeHead(204);return res.end()}
   if(action==='submit'&&m==='POST'){if(c.status!=='Draft')throw err(409,'Claim already submitted');validate(c);touch(c,'Submitted');return json(res,200,c)}
   if(action==='status'&&m==='PATCH'){const b=await readJSON(req);const allowed={Submitted:['Under review','Rejected'], 'Under review':['Approved','Rejected']}[c.status]||[];if(!allowed.includes(b.status))throw err(409,'Invalid status transition');touch(c,b.status);return json(res,200,c)}
   if(action==='documents'&&m==='POST'&&!docId){if(c.status!=='Draft')throw err(409,'Only drafts can be edited');if(c.documents.length>=10)throw err(422,'Maximum 10 documents');let form;try{form=await new Request('http://localhost',{method:'POST',headers:{'content-type':req.headers['content-type']||''},body:await body(req)}).formData()}catch(e){if(e.status)throw e;throw err(400,'Expected multipart file and type')};const f=form.get('file'),type=form.get('type');if(!f||typeof f.arrayBuffer!=='function'||!f.size||f.size>5*1024*1024||!['application/pdf','image/png','image/jpeg','text/plain'].includes(f.type))throw err(422,'Upload PDF, PNG, JPEG or TXT (1 byte to 5 MB)');if(!['Accident report','Vehicle photo','Driving licence','Other'].includes(type))throw err(422,'Invalid document type');const d={id:randomUUID(),name:path.basename(f.name).slice(0,180),type,mime:f.type,size:f.size};fs.writeFileSync(path.join(data,'uploads',d.id),Buffer.from(await f.arrayBuffer()));c.documents.push(d);touch(c);return json(res,201,d)}
   if(action==='documents'&&m==='GET'&&docId){const d=c.documents.find(x=>x.id===docId);if(!d)throw err(404,'Document not found');res.writeHead(200,{'Content-Type':'application/octet-stream','Content-Disposition':"attachment; filename*=UTF-8''"+encodeURIComponent(d.name),'X-Content-Type-Options':'nosniff'});return res.end(fs.readFileSync(path.join(data,'uploads',d.id)))}
   if(action==='documents'&&m==='DELETE'&&docId){if(c.status!=='Draft')throw err(409,'Only drafts can be edited');const d=c.documents.find(x=>x.id===docId);if(!d)throw err(404,'Document not found');c.documents=c.documents.filter(x=>x.id!==docId);fs.rmSync(path.join(data,'uploads',d.id),{force:true});touch(c);res.writeHead(204);return res.end()}
   if(action==='report'&&m==='GET'){res.writeHead(200,{'Content-Type':'text/plain; charset=utf-8','Content-Disposition':'attachment; filename="'+c.id+'-report.txt"'});return res.end(report(c))}
  }
  throw err(404,'API endpoint not found')
 }
 if(m!=='GET')throw err(405,'Method not allowed');
 const file=p==='/'||p.startsWith('/report/')?'index.html':p.slice(1);
 if(!['index.html','style.css','app.js'].includes(file))throw err(404,'Not found');
 res.writeHead(200,{'Content-Type':mime[path.extname(file)],'Cache-Control':'no-store'});res.end(fs.readFileSync(path.join(pub,file)));
}catch(e){if(!res.headersSent)json(res,e.status||500,{message:e.status?e.message:'Unexpected server error'});else res.end();if(!e.status)console.error(e)}});
const port=Number(process.env.PORT||3000);server.listen(port,'127.0.0.1',()=>console.log('MotorClaim Demo: http://localhost:'+port));
