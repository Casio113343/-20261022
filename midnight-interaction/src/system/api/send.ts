export async function send<T>(name:'CompareTracks'|'CreateBoard'|'LoadBoard'|'SaveBoard',data:unknown):Promise<T>{
  const res=await fetch('/api/'+name.toLowerCase()+'api',{
    method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(12000)
  })
  if(!res.ok)throw new Error(res.status===409?'版本冲突，请刷新载入最新进度':res.status===401?'调查凭据无效':'请求失败，请检查服务后重试')
  return res.json()
}
