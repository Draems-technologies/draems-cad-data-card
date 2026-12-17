import {portion,requireSafe} from './archives.mjs'
import {wordCount} from './documents.mjs'
export function domain(profile){
 const folders=new Map(),versions=new Map()
 const group=k=>new Set(profile.formats[k])
 const drawings=group('Drawings'),native=group('Native parts and assemblies'),bim=group('BIM'),exchange=group('Exchange and mesh'),docs=group('Project documents')
 return {
  matches:s=>['step','stp','dxf','dwg','ifc','txt','md'].includes(s),
  binary:['dwg'],
  async readBinary(file){
   requireSafe(file.size>=6&&/^AC10\d\d$/.test(new TextDecoder().decode(await portion(file,0,6))))
   return {dwgFiles:1}
  },
  text(s,text){
   if(s==='txt'||s==='md')return {plainWords:wordCount(text)}
   if(s==='dxf'){
    const lines=text.split(/\r\n?|\n/)
    let section=false,entities=0,found=false
    for(let i=0;i<lines.length-1;i+=2){
     const key=lines[i].trim(),value=lines[i+1].trim().toUpperCase()
     if(key==='2'&&value==='ENTITIES')section=found=true
     if(key==='0'&&value==='ENDSEC')section=false
     if(section&&key==='0'&&value)entities++
    }
    requireSafe(found);return {dxfFiles:1,dxfEntities:entities}
   }
   requireSafe(/ISO-10303-21\s*;/i.test(text.slice(0,2000)))
   if(s==='ifc')return {ifcFiles:1,ifcEntities:(text.match(/#\d+\s*=\s*IFC[A-Z0-9_]+\s*\(/gi)||[]).length}
   return {stepFiles:1,stepSolids:(text.match(/=\s*(?:MANIFOLD_SOLID_BREP|BREP_WITH_VOIDS|FACETED_BREP)\s*\(/gi)||[]).length}
  },
  observe(path,s,digest){
   const parts=path.toLowerCase().split('/'),name=parts.pop()
   const model=native.has(s)||bim.has(s)||exchange.has(s)
   if(!model&&!drawings.has(s)&&!docs.has(s))return
   // Loose files are never grouped into a fictitious complete project.
   if(parts.length){
    const boundary=parts.findLastIndex(p=>p.endsWith('!'))
    const folder=parts.slice(0,boundary+2).join('/'),x=folders.get(folder)||{}
    folders.set(folder,x)
    if(model)x.model=true
    if(drawings.has(s))x.drawing=true
    if(docs.has(s))x.doc=true
    if(['asm','sldasm','catproduct','iam'].includes(s))x.assembly=true
    if(['prt','sldprt','catpart','ipt','par','psm'].includes(s))x.part=true
    if(/(?:^|[\s._-])(?:bom|bill[ _-]of[ _-]materials|stückliste|boq)(?:$|[\s._-])/.test(name))x.bom=true
   }
   if(!model&&!drawings.has(s))return
   const base=name.replace(/\.(prt|asm|drw|mfg|lay)\.\d+$/i,'.$1').replace(/\.[^.]+$/,'')
   const stem=base.replace(/[\s._-](?:rev(?:ision)?[\s._-]?[a-z0-9]{1,6}|v\d{1,5})$/i,'')
   const key=JSON.stringify([parts,stem,s])
   const v=versions.get(key)
   if(v){if(v.name!==name&&v.digest!==digest)v.changed=true}
   else versions.set(key,{name,digest,changed:false})
  },
  finish(){
   const out={projects:0,modelDrawing:0,modelDrawingDocs:0,assemblyParts:0,bom:0,revisionFamilies:0}
   for(const x of folders.values()){
    if(!x.model&&!x.drawing)continue
    out.projects++
    if(x.model&&x.drawing){out.modelDrawing++;if(x.doc)out.modelDrawingDocs++}
    if(x.assembly&&x.part)out.assemblyParts++
    if(x.bom)out.bom++
   }
   for(const v of versions.values())if(v.changed)out.revisionFamilies++
   return out
  }
 }
}
