import {send} from '../../system/api/send'
import type {Report} from '../../pages/Desk/functions/frames'

export const compare=(userToken:string,origin:number)=>send<Report>('CompareTracks',{userToken,origin})
