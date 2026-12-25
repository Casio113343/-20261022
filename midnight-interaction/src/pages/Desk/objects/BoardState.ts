import {empty,type Theory} from '../functions/proof'
export type Point=Readonly<{x:number;y:number}>
export type Layout=Readonly<{positions:readonly Point[];zoom:number;pan:Point;pairs:readonly (readonly number[])[]}>
export type BoardState=Readonly<{notes:readonly Theory[];layouts:readonly Layout[];routes:readonly string[];offset?:number|null}>
export type Snapshot=Readonly<{revision:number;state:BoardState;verdicts:readonly Readonly<{passed:boolean;message:string}>[]}>
export const home:Layout={positions:[{x:23,y:24},{x:77,y:24},{x:23,y:76},{x:77,y:76}],zoom:1,pan:{x:0,y:0},pairs:[]}
export const initial:BoardState={notes:[empty,empty,empty],layouts:[home,home,home],routes:[]}
