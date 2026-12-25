export type TestRoute = 'stay' | 'leave'

type Step =
  | { readonly at: 'front' | 'seal' | 'upper' }
  | { readonly at: 'lower'; readonly route?: TestRoute }
  | { readonly at: 'returned'; readonly route: TestRoute }

export type Experiment = Readonly<{
  step: Step
  results: readonly TestRoute[]
}>

export type Action =
  | 'inspect' | 'section' | 'lower' | 'raise' | 'retry' | 'front'
  | TestRoute

export function openStage(): Experiment {
  return { step: { at: 'front' }, results: [] }
}

// 只有完成复位才留下对照记录。查看封条或重做单次实验保留既有记录。
export function advanceStage(state: Experiment, action: Action): Experiment {
  const { step, results } = state
  switch (action) {
    case 'front':
      return { step: { at: 'front' }, results }
    case 'inspect':
      return step.at === 'front' ? { step: { at: 'seal' }, results } : state
    case 'section':
      return step.at === 'seal' ? { step: { at: 'upper' }, results } : state
    case 'retry':
      return step.at === 'returned' || step.at === 'lower' ? { step: { at: 'upper' }, results } : state
    case 'lower':
      return step.at === 'upper' ? { step: { at: 'lower' }, results } : state
    case 'stay':
    case 'leave':
      return step.at === 'lower' ? { step: { at: 'lower', route: action }, results } : state
    case 'raise': {
      if (step.at !== 'lower' || !step.route) return state
      const { route } = step
      return {
        step: { at: 'returned', route },
        results: results.includes(route) ? results : [...results, route],
      }
    }
  }
}

export function stagePrompt({ step, results }: Experiment): readonly [string, string] {
  switch (step.at) {
    case 'front':
      return ['这只箱子封住了哪里？', '点红色铅封，检查封条的两端分别贴在什么地方。']
    case 'seal':
      return ['封条只跨过正门', '铅封完好。翻到侧剖图，沿着箱壁找找，哪条缝没有封条？']
    case 'upper':
      return ['试着拉动箱底', '向下拖动金色底板，或按下降键。留意封条和演员的位置。']
    case 'lower':
      return step.route
        ? ['让底板原路返回', '向上拖动底板或按升回键。观察透明箱里留下了什么。']
        : ['演员现在可以去哪？', '选择演员的动作，再让底板升起。两次实验只改变这个条件。']
    case 'returned':
      return [
        step.route === 'leave' ? '箱子空了' : '演员随底板回到了箱内',
        results.length === 2 ? '两次实验均未触动正门。机关能做到这一点，当晚实际发生了什么还要查录像。'
          : '铅封仍然完好。再试一次，改变演员的动作，对比箱内的结果。',
      ]
  }
}
