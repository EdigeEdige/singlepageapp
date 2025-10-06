import { CarPart } from '@/types/CarPart'

export function calculatePartPrice(part: CarPart): number {
  if (!part.children || part.children.length === 0) {
    return part.price * part.quantity
  }
  
  return part.price * part.quantity
}

export function calculateCompositePrice(part: CarPart): number {
  if (!part.children || part.children.length === 0) {
    return part.price
  }
  
  const childrenTotalCost = part.children.reduce((total, child) => {
    return total + calculatePartPrice(child)
  }, 0)
  
  return childrenTotalCost
}

export function updateParentPrices(parts: CarPart[], updatedPartId: string): CarPart[] {
  return parts.map(part => {
    if (part.children && part.children.length > 0) {
      const updatedChildren = updateParentPrices(part.children, updatedPartId)
      
      const newPrice = calculateCompositePrice({
        ...part,
        children: updatedChildren
      })
      
      return {
        ...part,
        children: updatedChildren,
        price: newPrice,
        isCalculated: true
      }
    }
    return part
  })
}

export function findPartById(parts: CarPart[], id: string): CarPart | null {
  for (const part of parts) {
    if (part.id === id) {
      return part
    }
    const found = findPartById(part.children, id)
    if (found) {
      return found
    }
  }
  return null
}

export function removePartById(parts: CarPart[], id: string): CarPart[] {
  return parts.filter(part => {
    if (part.id === id) {
      return false
    }
    if (part.children && part.children.length > 0) {
      part.children = removePartById(part.children, id)
    }
    return true
  })
}

export function addPartToStructure(parts: CarPart[], newPart: CarPart, parentId?: string): CarPart[] {
  if (!parentId) {
    return [...parts, newPart]
  }
  
  return parts.map(part => {
    if (part.id === parentId) {
      return {
        ...part,
        children: [...(part.children || []), newPart]
      }
    }
    if (part.children && part.children.length > 0) {
      return {
        ...part,
        children: addPartToStructure(part.children, newPart, parentId)
      }
    }
    return part
  })
}

export function flattenParts(parts: CarPart[], level: number = 0, parentName?: string): any[] {
  const result: any[] = []
  
  parts.forEach(part => {
    const hasChildren = !!(part.children && part.children.length > 0)
    result.push({
      id: part.id,
      name: part.name,
      price: part.price,
      quantity: part.quantity,
      total: calculatePartPrice(part),
      level,
      parentName,
      isCalculated: part.isCalculated,
      hasChildren
    })
    
    if (hasChildren) {
      result.push(...flattenParts(part.children, level + 1, part.name))
    }
  })
  
  return result
}
