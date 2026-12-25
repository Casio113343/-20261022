import {send} from '../../system/api/send'
import type {Snapshot} from '../../pages/Desk/objects/BoardState'
export const create=()=>send<{userToken:string;board:Snapshot}>('CreateBoard',{})
