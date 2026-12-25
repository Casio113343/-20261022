import {spawnSync} from 'node:child_process'
import {strict as assert} from 'node:assert'

// 从实际编码后的灯带中心取样，独立于前端标注验证亮灯边缘。
for(const [track,count,lights] of [['upper',875,[300,350,475,550,600,700]],['lower',250,[50,100,200]]]){
  const r=spawnSync(process.env.FFMPEG||'ffmpeg',['-v','error','-i','src/assets/'+track+'.webm','-vf','crop=24:4:388:48,scale=1:1,format=gray','-f','rawvideo','-'])
  if(r.error)throw r.error
  assert.equal(r.status,0,r.stderr.toString())
  const frames=Array.from(r.stdout)
  assert.equal(frames.length,count)
  const starts=frames.flatMap((v,i)=>v>180&&(i===0||frames[i-1]<=180)?[i]:[])
  assert.deepEqual(starts,lights)
  console.log(track,count,starts)
}
