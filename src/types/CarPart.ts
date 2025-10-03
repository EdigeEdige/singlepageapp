export interface CarPart {
  id: string
  name: string
  price: number
  quantity: number
  parentId?: string
  children: CarPart[]
  isCalculated: boolean
}

export interface CarPartFormData {
  name: string
  price: number
  quantity: number
  parentId?: string
}

export interface ExportData {
  name: string
  price: number
  quantity: number
  total: number
  level: number
  parentName?: string
}
