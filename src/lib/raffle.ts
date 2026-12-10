import Papa from 'papaparse';
export type Participant={id:string;name:string;source:'manual'|'csv'};
export type Winner={id:string;participantId:string;name:string;timestamp:string;poolSize:number;drawNumber:number;entryFingerprint:string};
export const cleanName=(v:string)=>v.trim().replace(/\s+/g,' ').slice(0,120);
export const normalizeName=(v:string)=>cleanName(v).toLocaleLowerCase();
export function secureIndex(length:number):number {
 if(!Number.isSafeInteger(length)||length<=0||length>0xffffffff)throw Error('Invalid pool size');
 if(!globalThis.crypto?.getRandomValues)throw Error('Secure randomness unavailable. Use HTTPS or localhost.');
 const max=0x100000000;const limit=Math.floor(max/length)*length;const data=new Uint32Array(1);
 let number:number;do{crypto.getRandomValues(data);number=data[0]}while(number>=limit);
 return number%length;
}
// Prefer explicit person-name headers over identifiers, even if identifiers come first.
// "Entry" is commonly a row number and must never be treated as a name header.
const NAME_HEADERS = [
 'fullname','clientname','participantname','customername','guestname',
 'employeename','membername','studentname','entrantname',
 'nameofclient','nameofparticipant','nameofcustomer',
 'name','names','participant','entrant','client','customer','guest'
];
const IDENTIFIER_HEADERS = new Set([
 'entry','entryno','entrynumber','entryid','id','number','no','row','rowno','rownumber',
 'index','ticket','ticketno','ticketnumber','clientid','customerid','participantid'
]);
const normalizedHeader = (v:string) => v.trim().toLowerCase().replace(/[^a-z0-9]/g,'');
const numericOnly = (v:string) => /^[+-]?\d+(?:[., -]\d+)*$/.test(v.trim());

export function parseCsv(text:string):string[]{
 const input=text.replace(/^\uFEFF/,'').trim();
 if(!input)return [];
 // Explicit delimiter avoids false errors for valid single-column files.
 const firstLine=input.split(/\r?\n/,1)[0];
 const delimiter=firstLine.includes('\t')&&!firstLine.includes(',')?'\t':firstLine.includes(';')&&!firstLine.includes(',')?';':',';
 const parsed=Papa.parse<string[]>(input,{delimiter,skipEmptyLines:'greedy'});
 const fatal=parsed.errors.find(e=>e.code!=='UndetectableDelimiter');
 if(fatal)throw Error(`CSV parsing error near row ${typeof fatal.row === 'number' && Number.isFinite(fatal.row) ? fatal.row + 1 : 'unknown'}: ${fatal.message}`);
 const rows=parsed.data.filter(row=>row.some(cell=>cell.trim()));
 if(!rows.length)return [];
 const headers=rows[0].map(normalizedHeader);

 // Choose the most specific available name header, not the first recognized field.
 let column=-1;
 for(const nameHeader of NAME_HEADERS){
  const found=headers.indexOf(nameHeader);
  if(found!==-1){column=found;break;}
 }
 const hasNameHeader=column!==-1;
 let startRow=hasNameHeader?1:0;
 if(!hasNameHeader){
  if(headers.some(h=>IDENTIFIER_HEADERS.has(h))){
   throw Error('CSV contains an Entry/ID column but no recognized name column. Rename the person column to Name or Client Name and try again.');
  }
  // A headerless list in the form "1,Person Name" can still be imported safely.
  const samples=rows.slice(0,Math.min(rows.length,10));
  if(rows[0].length>1 && samples.every(row=>numericOnly(row[0]||'') && !!(row[1]||'').trim() && !numericOnly(row[1]))){
   column=1;
  }else{
   column=0;
  }
 }
 const names=rows.slice(startRow).map(row=>cleanName(row[column]||'')).filter(Boolean);
 const numericNames=names.filter(numericOnly);
 if(numericNames.length){
  throw Error(`The selected CSV column contains ${numericNames.length} numeric-only entr${numericNames.length===1?'y':'ies'}. Please import the Name or Client Name column instead.`);
 }
 return names;
}
export function uniqueNames(names:string[],existing:Participant[]=[]){const seen=new Set(existing.map(x=>normalizeName(x.name)));const accepted:string[]=[];let duplicates=0;for(const raw of names){const name=cleanName(raw);if(!name)continue;const key=normalizeName(name);if(seen.has(key)){duplicates++;continue}seen.add(key);accepted.push(name)}return {accepted,duplicates};}
export function makeParticipants(names:string[],source:Participant['source']):Participant[]{return names.map(name=>({id:crypto.randomUUID(),name,source}));}
export function csvEscape(value:string){return `"${value.replace(/"/g,'""')}"`}
export function exportCsv(filename:string,lines:string[][]){const content='\uFEFF'+lines.map(row=>row.map(csvEscape).join(',')).join('\r\n');const blob=new Blob([content],{type:'text/csv;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
export function poolFingerprint(ids:string[]):string{let h=2166136261;for(const char of [...ids].sort().join('|')){h^=char.charCodeAt(0);h=Math.imul(h,16777619)}return (h>>>0).toString(16).padStart(8,'0')}
