<template>
  <div class="dropdown">
    <button class="btn btn-outline-primary dropdown-toggle" type="button" data-bs-toggle="dropdown" style="border-radius: 8px; font-weight: 500; padding: 8px 16px;">
      📤 Экспорт
    </button>
    <ul class="dropdown-menu">
      <li>
        <a class="dropdown-item" href="#" @click.prevent="handleExportToExcel">
          📊 Экспорт в Excel
        </a>
      </li>
      <li>
        <a class="dropdown-item" href="#" @click.prevent="handleExportToPDF">
          📄 Экспорт в PDF
        </a>
      </li>
      <li><hr class="dropdown-divider"></li>
      <li>
        <a class="dropdown-item" href="#" @click.prevent="handleExportTableToPDF">
          🖨️ Печать таблицы
        </a>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { CarPart } from '@/types/CarPart'
import { exportToExcel, exportToPDF, exportTableToPDF } from '@/utils/export'

interface Props {
  parts: CarPart[]
}

const props = defineProps<Props>()

const handleExportToExcel = () => {
  exportToExcel(props.parts)
}

const handleExportToPDF = () => {
  exportToPDF(props.parts)
}

const handleExportTableToPDF = async () => {
  const tableElement = document.querySelector('.table') as HTMLElement
  if (tableElement) {
    await exportTableToPDF(tableElement)
  }
}
</script>