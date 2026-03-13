export interface Module {
  targetName: string
}

export interface Action {
  id: number
  condition: string
  request: string
  properties: any
}

export interface Property {
  property: {
    propertyId: {
      key: string
    }
  }
}
