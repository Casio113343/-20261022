import {facesAt,compareTracks,type Witness} from './timing.ts'

export type Theory = Readonly<{links:readonly number[]; answer:string; checked:boolean}>
export const empty:Theory={links:[],answer:'',checked:false}
export const questions=['零点倒下','密箱返场','台下的人'] as const
export type Topic=0|1|2
export function toggle(t:Theory,i:number):Theory{
  return {...t,checked:false,links:t.links.includes(i)?t.links.filter(x=>x!==i):[...t.links,i]}
}
export function assess(q:Topic,t:Theory,experiment:boolean,offset?:number):readonly [boolean,string]{
  const has=(n:number)=>t.links.includes(n)
  if(!t.answer)return [false,'先选择你要检验的说法。']
  if(!t.links.length)return [false,'先用红线把依据连到中心。']
  if(q===0){
    if(!has(0)||!has(2))return [false,'请同时找出临时改变的指令，以及沈砚本人对它的反应。']
    if(has(3))return [false,'掌声只记录了观众的反应。把它从生命迹象的依据中移开。']
    return t.answer==='仍然活着'?[true,'先换号，后改写。沈砚至少活到了 +05。']:[false,'已经死亡的人能回应刚刚重抽的新号码吗？']
  }
  if(q===1){
    if(!experiment||!has(1)||!has(0))return [false,'请将铅封范围与两种复位结果对照。']
    if(has(3))return [false,'手套的数量不能解释箱底的行程。']
    return t.answer==='可以返回'?[true,'铅封只跨正门。人留在底板上就能随板返回，实验只证明可行。']:[false,'试着让演员留在板上，复位时注意封条。']
  }
  const result=offset===undefined?undefined:compareTracks(offset)
  if(!has(0)||!has(1)||!has(2)||result?.kind!=='match')return [false,'还需要封闭名单、真人袭击记录和校准后的同帧辨认。']
  if(has(3))return [false,'木指架解释了手套的数量，不能辨认袭击者。请撤下这条线。']
  return facesAt(result.strike).some((name:Witness)=>name===t.answer)||!['顾衡','许穗','邵野','闻夏'].includes(t.answer)
    ?[false,'再核对那一帧。你指认的人在哪里？']
    :[true,'同一瞬间，其他三人都在台上。顾衡在 +14 的照片只能证明十秒前的位置。']
}
