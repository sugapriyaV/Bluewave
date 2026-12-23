export function downloadCsv(name:string,head:string[],rows:(string|number|null|undefined)[][]){
  const esc=(v:any)=>`"${String(v??"").replace(/"/g,'""')}"`;
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([[head,...rows].map(r=>r.map(esc).join(",")).join("\n")],{type:"text/csv"}));a.download=name;a.click();URL.revokeObjectURL(a.href)}
