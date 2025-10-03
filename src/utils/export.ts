import * as XLSX from 'xlsx'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'
import { CarPart } from '@/types/CarPart'
import { flattenParts } from './calculations'

export function exportToExcel(parts: CarPart[], filename: string = 'car-parts.xlsx') {
  const flatData = flattenParts(parts)
  
  const worksheet = XLSX.utils.json_to_sheet(flatData.map((item, index) => ({
    '№': index + 1,
    'Деталь': '  '.repeat(item.level) + item.name,
    'Цена': item.price,
    'Количество': item.quantity,
    'Стоимость': item.total,
    'Родительский элемент': item.parentName || ''
  })))
  
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Детали автомобиля')
  
  XLSX.writeFile(workbook, filename)
}

export async function exportToPDF(parts: CarPart[], filename: string = 'car-parts.pdf') {
  const flatData = flattenParts(parts)
  
  const doc = new jsPDF()
  
  doc.setFontSize(16)
  doc.text('Детали автомобиля', 14, 22)
  const tableData = flatData.map((item, index) => [
    index + 1,
    '  '.repeat(item.level) + item.name,
    item.price.toString(),
    item.quantity.toString(),
    item.total.toString()
  ])
  
  const headers = ['№', 'Деталь', 'Цена', 'Количество', 'Стоимость']
  
  doc.autoTable({
    head: [headers],
    body: tableData,
    startY: 30,
    styles: { fontSize: 8 },
    headStyles: { fillColor: [66, 139, 202] }
  })
  
  doc.save(filename)
}

export async function exportTableToPDF(tableElement: HTMLElement, filename: string = 'car-parts.pdf') {
  const canvas = await html2canvas(tableElement)
  const imgData = canvas.toDataURL('image/png')
  
  const pdf = new jsPDF('p', 'mm', 'a4')
  const imgWidth = 210
  const pageHeight = 295
  const imgHeight = (canvas.height * imgWidth) / canvas.width
  let heightLeft = imgHeight
  
  let position = 0
  
  pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight)
  heightLeft -= pageHeight
  
  while (heightLeft >= 0) {
    position = heightLeft - imgHeight
    pdf.addPage()
    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight)
    heightLeft -= pageHeight
  }
  
  pdf.save(filename)
}
