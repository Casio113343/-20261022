import {useEffect,useState} from 'react'
import {create} from '../../../apis/board/create'
import {load} from '../../../apis/board/load'
import {save} from '../../../apis/board/save'
import {initial,type BoardState,type Snapshot} from '../objects/BoardState'

type Session=Readonly<{key:string;record:Snapshot}>
const explain=(e:unknown)=>e instanceof Error?e.message:'案卷暂不可用'
export function useBoard(online:boolean){
  const [session,sync]=useState<Session>()
  const [draft,setDraft]=useState<BoardState>(initial)
  const [error,report]=useState('')
  const [loading,loadingNow]=useState(online)
  const [busy,pending]=useState(false)
  const [attempt,retry]=useState(0)
  useEffect(()=>{
    if(!online)return
    let active=true
    async function read(){
      loadingNow(true)
      report('')
      const key=localStorage.getItem('midnight.case01.v1')
      const info=key?{userToken:key,board:await load(key)}:await create()
      if(active){
        localStorage.setItem('midnight.case01.v1',info.userToken)
        sync({key:info.userToken,record:info.board})
        setDraft(info.board.state)
      }
    }
    read().catch(e=>{if(active)report(explain(e))}).finally(()=>{if(active)loadingNow(false)})
    return ()=>{active=false}
  },[online,attempt])
  const dirty=online&&!!session&&session.record.state!==draft
  useEffect(()=>{
    if(!dirty||!session||busy||error)return
    const id=window.setTimeout(()=>{
      pending(true)
      save(session.key,session.record.revision,draft)
        .then(record=>sync({key:session.key,record:{...record,state:draft}}))
        .catch(e=>report(explain(e))).finally(()=>pending(false))
    },320)
    return ()=>clearTimeout(id)
  },[dirty,session,busy,error,draft])
  useEffect(()=>{
    if(!dirty)return
    const warn=(e:BeforeUnloadEvent)=>e.preventDefault()
    window.addEventListener('beforeunload',warn)
    return ()=>window.removeEventListener('beforeunload',warn)
  },[dirty])
  return {draft,setDraft,session,error,loading,dirty,again:()=>{report('');if(!session)retry(n=>n+1)}}
}
