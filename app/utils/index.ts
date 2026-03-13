export function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

export function randomFrom<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)]!
}

export function parseCondition(condition: string): object {
  const regex = /"([^"]*)"|\S+/g

  const tmp = []
  let match

  while ((match = regex.exec(condition)) !== null) {
    if (match[1] !== undefined) {
      // It's a quoted string, include quotes if you want or just the content
      tmp.push(match[1])
    } else {
      tmp.push(match[0])
    }
  }

  const result = []
  const pending = []
  tmp.forEach((element) => {
    if (element === 'and') {
      result.push({ type: 'and', value: { left: '', right: '' } })
    } else if (element === 'or') {
      result.push({ type: 'or', value: { left: '', right: '' } })
    } else if (element === '(') {
      result.push({ type: 'open', value: { left: '', right: '' } })
    } else if (element === ')') {
      result.push({ type: 'close', value: { left: '', right: '' } })
    } else {
      pending.push(element)

      if (pending.length == 3) {
        result.push({
          type: pending[1] === '==' ? 'equal' : 'notequal',
          value: { left: pending[0], right: pending[2] }
        })

        pending.length = 0
      }
    }
  })

  return result
}

export function serializeCondition(condition: object): string {
  let result = ''

  condition.forEach((element) => {
    if (element.type === 'and') {
      result += ' and '
    } else if (element.type === 'or') {
      result += ' or '
    } else if (element.type === 'open') {
      result += ' ( '
    } else if (element.type === 'close') {
      result += ' ) '
    } else if (element.type === 'equal' || element.type === 'notequal') {
      result += element.value.left + ' ' + (element.type === 'equal' ? '==' : '!=') + ' ' + element.value.right
    }
  })

  return result
}
