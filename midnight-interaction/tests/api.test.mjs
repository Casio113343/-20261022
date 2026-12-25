import {strict as assert} from 'node:assert'
const base='http://127.0.0.1:8216/api/'
async function call(route,body,status=200){
  const res=await fetch(base+route+'boardapi',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
  assert.equal(res.status,status)
  return res.json()
}
const {board,userToken}=await call('create',{})
const {state,revision}=board
await call('load',{userId:1},401)
await call('load',{userToken:'bogus'},401)
const write={state,revision,userToken}
await call('save',{...write,state:{...state,offset:10}},400)
await call('save',{...write,state:{...state,routes:['leave','leave']}},400)
const update={...write,state:{...state,offset:20}}
assert.equal((await call('save',update)).revision,1)
assert.equal((await call('save',update)).revision,1)
await call('save',write,409)
assert.equal((await call('load',{userToken,userId:999})).state.offset,20)
const other=await call('create',{})
assert.equal((await call('load',{userToken:other.userToken,userId:1})).revision,0)
console.log('guest isolation / invalid input / retry / stale revision OK')
