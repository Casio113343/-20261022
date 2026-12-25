import {send} from '../../system/api/send'
import type {Snapshot} from '../../pages/Desk/objects/BoardState'
export const load=(userToken:string)=>send<Snapshot>('LoadBoard',{userToken})
