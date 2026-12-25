import {upperFlashes,lowerFlashes,upperLength,lowerLength} from './timing.ts'

export const fps=25
export const upperCount=upperLength*fps
export const lowerCount=lowerLength*fps
export const lastOrigin=upperCount-lowerCount
export const contact=4*fps
export const upperLights=upperFlashes.map(s=>s*fps)
export const lowerLights=lowerFlashes.map(s=>s*fps)
export const timecode=(n:number)=>[Math.floor(n/fps),n%fps].map(x=>String(x).padStart(2,'0')).join(':')
export const lit=(lights:readonly number[],frame:number)=>lights.some(x=>frame>=x&&frame<x+5)
export type Report=Readonly<{origin:number;canonical:number|null;rows:readonly Readonly<{local:number;projected:number;nearest:number;delta:number}>[]}>

export function inspect(start:number):Report{
  if(!Number.isInteger(start)||start<0||start>lastOrigin)throw Error('下轨位置超出范围')
  const rows=lowerLights.map(local=>{
    const projected=start+local
    const nearest=upperLights.reduce((a,b)=>Math.abs(projected-a)<=Math.abs(projected-b)?a:b)
    return {local,projected,nearest,delta:nearest-projected}
  })
  const shift=rows[0]!.delta
  const candidate=start+shift
  const matches=Math.abs(shift)<=1&&rows.every(r=>r.delta===shift)&&
    upperLights.filter(f=>f>=candidate&&f<candidate+lowerCount).length===rows.length
  return {origin:start,rows,canonical:matches?candidate:null}
}
