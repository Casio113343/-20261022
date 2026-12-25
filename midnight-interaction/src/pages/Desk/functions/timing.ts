export const upperFlashes = [12, 14, 19, 22, 24, 28] as const
export const lowerFlashes = [2, 4, 8] as const
export const strikeFrame = 4
export const upperLength = 35
export const lowerLength = 10
export const maxOffset = upperLength - lowerLength

export const witnesses = ['许穗', '邵野', '闻夏', '顾衡'] as const
export type Witness = typeof witnesses[number]

const visible: Readonly<Partial<Record<number, readonly Witness[]>>> = {
  12: ['邵野'],
  14: ['顾衡', '闻夏', '邵野'],
  19: ['闻夏'],
  22: ['许穗', '闻夏'],
  24: ['许穗', '邵野', '闻夏'],
  28: ['许穗', '邵野'],
}

export const facesAt = (time: number): readonly Witness[] => visible[time] ?? []

export const clampSecond = (time: number, end: number): number =>
  Math.round(Math.min(end, Math.max(0, time)))

export type Comparison =
  | Readonly<{ kind: 'match'; strike: number }>
  | Readonly<{ kind: 'conflict'; local: number; projected: number; closest: number }>

// 在同一段录像里不能忽略中间多出来的一次灯光。
export function compareTracks(origin: number): Comparison {
  const within = upperFlashes.filter(time => time >= origin && time <= origin + lowerLength)
  const mismatch = lowerFlashes.find(time => !within.some(flash => flash === time + origin))
  if (mismatch === undefined && within.length === lowerFlashes.length) {
    return { kind: 'match', strike: origin + strikeFrame }
  }
  const local = mismatch ?? lowerFlashes[2]
  const projected = origin + local
  const closest = upperFlashes.reduce((nearest, next) =>
    Math.abs(next - projected) < Math.abs(nearest - projected) ? next : nearest)
  return { kind: 'conflict', local, projected, closest }
}
