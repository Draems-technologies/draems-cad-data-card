const designField=(key,label,options,hint)=>({key,label,options:[...options,'Unknown'],hint})
const shares=['0%','Under 25%','25–49%','50–74%','75–99%','100%']
export const cadProfile={
 id:'cad',title:'CAD & engineering',branches:[],sections:['Project links','Revisions','Delivery'],
 intro:'Count native designs, drawings and exchange files. Keep project context and the limits of the sample visible.',
 sources:['Project folders','PDM','PLM','BIM workspace','Drawing archive','ERP','Other system'],
 units:['Projects','Assemblies','Parts','Drawings','Drawing sheets','Models','Revisions','Specifications','Other records'],
 groups:[
  {title:'Project links',hint:'Answer for the scope you selected. Use project counts for the percentage questions.',fields:[
   designField('cadType','What kind of work is represented?',['Mechanical design','Architecture or BIM','Manufacturing','Civil or infrastructure','Mixed engineering']),
   designField('structure','How are files organised?',['Original project folders','Partly organised folders','Loose files']),
   designField('cadComplete','Which projects contain models, drawings and documents together?',shares),
   designField('cadDependencies','Can a project open with all its references?',['Tested and complete','Some links missing','Not tested','No linked files needed','Exports or prints only'])
  ]},
  {title:'Revisions and supporting records',hint:'Different bytes or names can suggest revisions. Only the supplier can confirm what was released.',fields:[
   designField('cadRevisions','What share of projects have multiple design revisions?',shares),
   designField('cadContext','What share include supporting records?',shares,'For example, bills of materials, specifications or inspection records.'),
   designField('cadSoftware','Which tool produced most native files?',['Siemens NX','SOLIDWORKS','CATIA','Creo','Solid Edge','Inventor','AutoCAD','Revit','Archicad','Other or mixed'])
  ]},
  {title:'Delivery',hint:'A selected example can illustrate a project without representing the entire archive.',fields:[
   designField('cadPackage','What could you supply?',['Native files and linked parts','Native files with gaps','Exchange formats','Drawings and documents only']),
   designField('cadSampleFit','How well does the selection reflect the archive?',['Reflects the archive','Selected examples only','Entire dataset']),
   designField('cadAnonymity','What has been anonymised?',['None yet','Part of the archive','Entire archive','Help needed'],'Consider names in title blocks, metadata and folder paths.')
  ]}
 ],
 formats:{
  'Native parts and assemblies':'prt asm sldprt sldasm sldlfp ipt iam ipn catpart catproduct catshape catprocess par psm pwd f3d f3z fcstd fcstd1 3dm'.split(' '),
  'Drawings':'dwg dxf drw idw slddrw catdrawing dft dgn dwf dwfx dwt lay'.split(' '),
  'BIM':'rvt rfa rte rft ifc ifczip ifcxml nwd nwc nwf pln pla gsm vwx skp'.split(' '),
  'Exchange and mesh':'step stp stpz stpx iges igs x_t x_b xmt_txt xmt_bin jt sat sab stl obj 3mf ply'.split(' '),
  'Analysis and production':'mcam mcx cam cae sim fem mfg nc e57 rcp rcs'.split(' '),
  'Project documents':'pdf doc docx odt txt md xls xlsx xlsm csv tsv pptx json jsonl xml rtf'.split(' '),
  'Images and correspondence':'jpeg jpg png tif tiff eml msg'.split(' ')
 },
 metrics:{projects:'Candidate project folders',modelDrawing:'Folders with models and drawings',modelDrawingDocs:'Folders with models, drawings and documents',assemblyParts:'Folders with assemblies and part candidates',bom:'Folders with BOM name hints',revisionFamilies:'Possible revision families',stepFiles:'STEP exchange files with a recognised header',stepSolids:'STEP solid entities',dxfFiles:'Text DXF files with an entities section',dxfEntities:'DXF entity markers',ifcFiles:'IFC text models',ifcEntities:'IFC entity markers',dwgFiles:'DWG file signatures',a0:'A0 pages',a1:'A1 pages',a2:'A2 pages',a3:'A3 pages',a4:'A4 pages',otherSheets:'Other page sizes',plainWords:'Words in text records'}
}
export function cadReview(a){
 const out=[]
 if(a.cadDependencies!=='Tested and complete'&&a.cadDependencies!=='No linked files needed')out.push('Confirm whether assemblies and external references resolve in the original software.')
 if(a.cadSampleFit==='Selected examples only')out.push('Selected projects illustrate quality. Check wider coverage separately.')
 if(a.cadAnonymity!=='Entire archive')out.push('Review title blocks, properties and referenced drawings before sharing.')
 return out
}

// Import only published numeric aggregates. Never copy unknown suffixes, provider
// text, tool names, filenames or paths. The original totals include members.
cadProfile.reportSource='CAD report import'
function cadCount(n){
 if(!Number.isSafeInteger(n)||n<0)throw Error('Check the figures in the engineering report.')
 return n
}
cadProfile.verifyReport=(raw,files,bytes)=>{
 const item={}
 for(const key of ['files','bytes','members','memberBytes','hashed','unique','drawings','opened','partial','omitted'])item[key]=cadCount(raw?.[key])
 if(files+item.members!==item.files||bytes+item.memberBytes!==item.bytes||item.hashed>item.files||item.unique>item.hashed||item.drawings>item.files||!item.hashed&&item.unique||!item.members&&item.memberBytes)throw Error('The engineering report totals do not reconcile.')
 return item
}
cadProfile.reportFacts=item=>[
 ['Files including archive members',item.files],['Archive members',item.members],['Bytes inside archives',item.memberBytes],
 ['Hashed, including members',item.hashed],['Distinct contents',item.unique],['DWG and DXF occurrences',item.drawings],
 ['Opened archives',item.opened],['Partly read archives',item.partial],['Unextracted members',item.omitted],
 ['Source','File inventory report · modification years unavailable. Other includes formats without separate on-disk byte counts.']
].map(([label,v])=>[label,typeof v==='number'?v.toLocaleString('en-US'):v])
cadProfile.importReport=(raw,known)=>{
 const {totals:t,methodology:m,parts}=raw
 if(!t||!m?.archives||m.hash!=='sha256'||!Array.isArray(raw.all_formats)||!raw.cad)throw Error('Choose a complete engineering spec.json.')
 const held=cadCount(t.held_files),size=cadCount(t.held_bytes),a=m.archives
 const report={files:t.files,bytes:t.bytes,members:cadCount(t.files)-held,memberBytes:cadCount(t.bytes)-size,hashed:t.hashed_files,unique:t.unique_contents,drawings:raw.cad.total,opened:a.opened,partial:a.partly_readable,omitted:a.members_not_extracted}
 if(report.members!==(parts?.archive_contents?.files??0)||report.memberBytes!==(parts?.archive_contents?.bytes??0))throw Error('Check archive coverage in the engineering report.')
 const rows=new Map()
 let files=0,bytes=0,total=0,totalBytes=0,inside=0
 for(const x of raw.all_formats){
  total+=cadCount(x.files);totalBytes+=cadCount(x.bytes);inside+=cadCount(x.archive_files)
  if(x.archive_files>x.files)throw Error('Check format counts in the engineering report.')
  // No archive byte split is provided for a suffix present in both locations.
  if(!x.files||x.archive_files||typeof x.ext!=='string')continue
  const suffix=x.ext.toLowerCase()
  if(!known.has(suffix))continue
  const row=rows.get(suffix)||{suffix,files:0,bytes:0}
  row.files+=x.files;row.bytes+=x.bytes
  rows.set(suffix,row);files+=x.files;bytes+=x.bytes
 }
 if(total!==t.files||totalBytes!==t.bytes||inside!==report.members||files>held||bytes>size)throw Error('Check the format totals in the engineering report.')
 if(files<held)rows.set('Other',{suffix:'Other',files:held-files,bytes:size-bytes})
 const skipped=['hidden_entries','credential_folders','symlinks','special_files','unreadable_folders'].reduce((sum,k)=>sum+cadCount(m[k]),0)
 return {source:cadProfile.reportSource,asOf:new Date().toISOString().slice(0,10),scope:'Selected files only',skipped,
  formats:[...rows.values()],years:[{year:'Unknown',files:held,bytes:size}],cadReport:report}
}
