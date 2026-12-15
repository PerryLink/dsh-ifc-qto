export type IfcErrorCode='E_IFC_UNREADABLE'|'E_IFC_EMPTY'|'E_IFC_EXPORT_FAILED'
/** User-facing format: "<human sentence>（E_IFC_…）｜下一步：<one action>". */
export class IfcError extends Error{readonly code:IfcErrorCode;constructor(code:IfcErrorCode,message:string){super(message.includes(code)?message:`${code}: ${message}`);this.name='IfcError';this.code=code}}
export interface IfcElement{guid:string;type:string;name:string}
export interface IfcQuantity{kind:'length'|'area'|'volume';name:string;value:number}
export interface IfcModel{elements:IfcElement[];quantities:IfcQuantity[];types:Record<string,number>}
/** Split one STEP argument list on top-level commas, respecting quoted strings and parentheses. */
function splitIfcArgs(input:string):string[]{const out:string[]=[];let current='';let quoted=false;let depth=0;for(let i=0;i<input.length;i+=1){const ch=input[i]!;if(quoted){current+=ch;if(ch==="'"){if(input[i+1]==="'"){current+=input[i+1];i+=1}else quoted=false}continue}if(ch==="'"){quoted=true;current+=ch;continue}if(ch==='(')depth+=1;if(ch===')')depth-=1;if(ch===','&&depth===0){out.push(current);current='';continue}current+=ch}out.push(current);return out}
/** Read a STEP string argument by its positional attribute, e.g. Name at index 2. */
function ifcQuotedArg(arg:string|undefined):string{const m=/^\s*'([\s\S]*)'\s*$/.exec(arg??'');return m?.[1]?.replace(/''/g,"'")??''}
export function parseIfc(text:string):IfcModel{
 if(!text.trim())throw new IfcError('E_IFC_EMPTY','这个文件是空的（E_IFC_EMPTY）｜下一步：换一份有内容的 .ifc，或直接用自带样例 samples/quickstart/input/sample-building.ifc'); if(!/ISO-10303-21|FILE_SCHEMA/i.test(text))throw new IfcError('E_IFC_UNREADABLE','这不像 IFC 文件（E_IFC_UNREADABLE）｜下一步：确认文件以 ISO-10303-21 开头，或先用自带样例 samples/quickstart/input/sample-building.ifc')
 const elements:IfcElement[]=[]; const types:Record<string,number>={}
 for(const m of text.matchAll(/#\d+\s*=\s*IFC(WALL|SLAB|DOOR|WINDOW|COLUMN|BEAM|FOOTING|STAIR|RAILING|RAMP|PILE|MEMBER|PLATE|COVERING)\s*\(([^;]*)\);/gi)){
  const type=m[1]!.toUpperCase(); const parts=splitIfcArgs(m[2]!); const guid=ifcQuotedArg(parts[0]); const name=ifcQuotedArg(parts[2]); elements.push({guid,type,name}); types[type]=(types[type]??0)+1
 }
 const quantities:IfcQuantity[]=[]
 for(const m of text.matchAll(/IFCQUANTITY(LENGTH|AREA|VOLUME)\s*\(\s*'([^']*)'([^)]*)\)/gi)){const numbers=[...m[3]!.matchAll(/([0-9]+(?:\.[0-9]+)?)/g)];const last=numbers.at(-1)?.[1];if(last!==undefined)quantities.push({kind:m[1]!.toLowerCase() as IfcQuantity['kind'],name:m[2]!,value:Number(last)})}
 if(elements.length===0&&quantities.length===0)throw new IfcError('E_IFC_UNREADABLE','这份 IFC 里没有可统计的构件或工程量（E_IFC_UNREADABLE）｜下一步：确认导出时带上了 IfcWall/IfcSlab 等构件和 IfcQuantity 量')
 return{elements,quantities,types}
}

export interface IfcUnitInfo { prefix: string; unit: string }
export interface IfcUnitsResult {
  assignment: boolean
  length: IfcUnitInfo | null
  area: IfcUnitInfo | null
  volume: IfcUnitInfo | null
  issues: string[]
}
/**
 * Unit-assignment check for a QTO model: a take-off is meaningless without a declared length,
 * area and volume unit (IFC 4.3 IfcUnitAssignment / IfcSIUnit). Read-only and text-based.
 */
export function checkUnits(text: string): IfcUnitsResult {
  const assignment = /IFCUNITASSIGNMENT\s*\(/i.test(text)
  const find = (kind: string): IfcUnitInfo | null => {
    const re = new RegExp('IFCSIUNIT\\s*\\(\\s*\\*\\s*,\\s*\\.' + kind + '\\.\\s*,\\s*(\\.[A-Z]+\\.|\\$)\\s*,\\s*\\.([A-Z_]+)\\.', 'i')
    const m = re.exec(text)
    if (!m) return null
    return { prefix: m[1]!.replaceAll('.', ''), unit: m[2]!.toUpperCase() }
  }
  const length = find('LENGTHUNIT')
  const area = find('AREAUNIT')
  const volume = find('VOLUMEUNIT')
  const issues: string[] = []
  if (!assignment) issues.push('E_IFC_UNITASSIGNMENT_MISSING')
  if (!length) issues.push('E_IFC_LENGTHUNIT_MISSING')
  if (!area) issues.push('E_IFC_AREAUNIT_MISSING')
  if (!volume) issues.push('E_IFC_VOLUMEUNIT_MISSING')
  return { assignment, length, area, volume, issues }
}
