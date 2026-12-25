import {send} from '../../system/api/send'
import type {BoardState, Snapshot} from '../../pages/Desk/objects/BoardState'
export const save=(userToken:string,revision:number,state:BoardState)=>send<Snapshot>('SaveBoard',{userToken,revision,state})
