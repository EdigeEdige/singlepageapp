<template>
  <div>
    <div class="card">
      <div class="card-header d-flex justify-content-between align-items-center">
        <h5 class="mb-0">Детали автомобиля</h5>
        <div class="d-flex" style="gap: 2rem;">
          <button class="btn btn-success" @click="openAddModalForRoot">
            ➕ Добавить деталь
          </button>
          <ExportButtons :parts="parts" />
        </div>
      </div>
      <div class="card-body">
        <div class="table-responsive">
          <table class="table table-striped table-hover" ref="tableRef">
            <thead>
              <tr>
                <th>Деталь</th>
                <th>Цена</th>
                <th>Количество</th>
                <th>Стоимость</th>
                <th>Действия</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in flattenedParts" :key="item.id">
                <td>
                  <div class="d-flex align-items-center" :style="{ paddingLeft: (item.level * 20) + 'px' }">
                    <template v-if="isEditing(item.id)">
                      <input 
                        class="form-control form-control-sm"
                        v-model="editing[item.id].name"
                        :placeholder="'Название'"
                        style="max-width: 260px;"
                      />
                    </template>
                    <template v-else>
                      <span>{{ item.name }}</span>
                    </template>
                  </div>
                </td>
                <td>
                  <template v-if="isEditing(item.id)">
                    <input 
                      class="form-control form-control-sm w-auto"
                      type="number"
                      min="0"
                      step="0.01"
                      v-model.number="editing[item.id].price"
                      style="width: 110px;"
                    />
                  </template>
                  <template v-else>
                    {{ formatPrice(item.price) }}
                  </template>
                </td>
                <td>
                  <template v-if="isEditing(item.id)">
                    <input 
                      class="form-control form-control-sm w-auto text-center"
                      type="number" 
                      min="1"
                      v-model.number="editing[item.id].quantity"
                      style="width: 80px;"
                    />
                  </template>
                  <template v-else>
                    <div class="input-group input-group-sm w-auto">
                      <button 
                        class="btn btn-outline-secondary btn-sm"
                        @click="decreaseQuantity(item.id)"
                        :disabled="item.quantity <= 1"
                      >
                        -
                      </button>
                      <input 
                        v-model.number="item.quantity" 
                        type="number" 
                        min="1"
                        @change="updateQuantity(item.id, $event)"
                        class="form-control text-center"
                        style="width: 60px;"
                      />
                      <button 
                        class="btn btn-outline-secondary btn-sm"
                        @click="increaseQuantity(item.id)"
                      >
                        +
                      </button>
                    </div>
                  </template>
                </td>
                <td>
                  <strong>{{ formatPrice(item.total) }}</strong>
                </td>
                <td>
                  <div class="btn-group btn-group-sm">
                    <template v-if="isEditing(item.id)">
                      <button 
                        class="btn btn-success"
                        @click="saveEdit(item.id)"
                        title="Сохранить"
                      >
                        💾
                      </button>
                      <button 
                        class="btn btn-secondary"
                        @click="cancelEdit(item.id)"
                        title="Отмена"
                      >
                        ✖️
                      </button>
                    </template>
                    <template v-else>
                      <button 
                        class="btn btn-primary"
                        @click="addChildPart(item.id)"
                        title="Добавить дочерний элемент"
                      >
                        ➕
                      </button>
                      <button 
                        class="btn btn-warning"
                        @click="startEdit(item.id)"
                        title="Редактировать"
                      >
                        ✏️
                      </button>
                      <button 
                        class="btn btn-danger"
                        @click="removePart(item.id)"
                        title="Удалить"
                      >
                        🗑️
                      </button>
                    </template>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
    
    <AddPartModal 
      v-model="showAddModal"
      :parts="parts"
      :preselectedParentId="selectedParentId"
      @add-part="addPart"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { CarPart } from '@/types/CarPart'
import { 
  calculatePartPrice, 
  calculateCompositePrice,
  updateParentPrices, 
  removePartById, 
  addPartToStructure,
  flattenParts
} from '@/utils/calculations'
import AddPartModal from './AddPartModal.vue'
import ExportButtons from './ExportButtons.vue'

const parts = ref<CarPart[]>([])
const showAddModal = ref(false)
const tableRef = ref()
const editing = ref<Record<string, { name: string; price: number; quantity: number }>>({})
const selectedParentId = ref<string>('')

const flattenedParts = computed(() => {
  return flattenParts(parts.value).map(part => ({
    ...part,
    total: calculatePartPrice(part)
  }))
})

const formatPrice = (price: number) => {
  return new Intl.NumberFormat('ru-RU').format(price)
}

const addPart = (partData: any) => {
  const newPart: CarPart = {
    id: Date.now().toString(),
    name: partData.name,
    price: partData.price,
    quantity: partData.quantity,
    parentId: partData.parentId,
    children: [],
    isCalculated: false
  }
  
  parts.value = addPartToStructure(parts.value, newPart, partData.parentId)
  parts.value = updateParentPrices(parts.value, newPart.id)
}

const addChildPart = (parentId: string) => {
  const parentPart = findPartById(parts.value, parentId)
  if (parentPart) {
    selectedParentId.value = parentId
    showAddModal.value = true
  }
}

const removePart = (id: string) => {
  if (confirm('Вы уверены, что хотите удалить эту деталь?')) {
    parts.value = removePartById(parts.value, id)
    parts.value = updateParentPrices(parts.value, id)
  }
}

const updateQuantity = (id: string, event: Event) => {
  const target = event.target as HTMLInputElement
  const newQuantity = parseInt(target.value) || 1
  
  updatePartQuantity(id, newQuantity)
}

const increaseQuantity = (id: string) => {
  const part = findPartById(parts.value, id)
  if (part) {
    updatePartQuantity(id, part.quantity + 1)
  }
}

const decreaseQuantity = (id: string) => {
  const part = findPartById(parts.value, id)
  if (part && part.quantity > 1) {
    updatePartQuantity(id, part.quantity - 1)
  }
}

const updatePartQuantity = (id: string, quantity: number) => {
  const updatePart = (partsList: CarPart[]): CarPart[] => {
    return partsList.map(part => {
      if (part.id === id) {
        return { ...part, quantity }
      }
      if (part.children && part.children.length > 0) {
        return { ...part, children: updatePart(part.children) }
      }
      return part
    })
  }
  
  parts.value = updatePart(parts.value)
  parts.value = updateParentPrices(parts.value, id)
}

const isEditing = (id: string) => {
  return !!editing.value[id]
}

const startEdit = (id: string) => {
  const part = findPartById(parts.value, id)
  if (!part) return
  editing.value[id] = {
    name: part.name,
    price: part.price,
    quantity: part.quantity
  }
}

const cancelEdit = (id: string) => {
  delete editing.value[id]
}

const saveEdit = (id: string) => {
  const draft = editing.value[id]
  if (!draft) return
  const sanitized = {
    name: draft.name?.toString().trim() || '',
    price: isFinite(draft.price as number) && (draft.price as number) >= 0 ? Number(draft.price) : 0,
    quantity: Number.isFinite(draft.quantity) && draft.quantity > 0 ? Math.floor(draft.quantity) : 1
  }
  const updatePart = (partsList: CarPart[]): CarPart[] => {
    return partsList.map(part => {
      if (part.id === id) {
        return { ...part, ...sanitized }
      }
      if (part.children && part.children.length > 0) {
        return { ...part, children: updatePart(part.children) }
      }
      return part
    })
  }
  parts.value = updatePart(parts.value)
  parts.value = updateParentPrices(parts.value, id)
  delete editing.value[id]
}

const onNameChange = (id: string, newName: string) => {
  const updatePart = (partsList: CarPart[]): CarPart[] => {
    return partsList.map(part => {
      if (part.id === id) {
        return { ...part, name: newName }
      }
      if (part.children && part.children.length > 0) {
        return { ...part, children: updatePart(part.children) }
      }
      return part
    })
  }
  parts.value = updatePart(parts.value)
}

const onPriceChange = (id: string, newPrice: number) => {
  const updatePart = (partsList: CarPart[]): CarPart[] => {
    return partsList.map(part => {
      if (part.id === id) {
        return { ...part, price: isNaN(newPrice) ? 0 : newPrice }
      }
      if (part.children && part.children.length > 0) {
        return { ...part, children: updatePart(part.children) }
      }
      return part
    })
  }
  parts.value = updatePart(parts.value)
  parts.value = updateParentPrices(parts.value, id)
}

const findPartById = (partsList: CarPart[], id: string): CarPart | null => {
  for (const part of partsList) {
    if (part.id === id) {
      return part
    }
    if (part.children && part.children.length > 0) {
      const found = findPartById(part.children, id)
      if (found) {
        return found
      }
    }
  }
  return null
}

onMounted(() => {
  parts.value = [
    {
      id: '1',
      name: 'Кузов',
      price: 0,
      quantity: 1,
      children: [
        {
          id: '1.1',
          name: 'Двери',
          price: 0,
          quantity: 3,
          children: [
            {
              id: '1.1.1',
              name: 'Замок',
              price: 5000,
              quantity: 4,
              children: [],
              isCalculated: false
            },
            {
              id: '1.1.2',
              name: 'Ручки',
              price: 6000,
              quantity: 6,
              children: [],
              isCalculated: false
            }
          ],
          isCalculated: true
        }
      ],
      isCalculated: true
    },
    {
      id: '2',
      name: 'Двигатель',
      price: 0,
      quantity: 1,
      children: [
        {
          id: '2.1',
          name: 'Поршни',
          price: 10000,
          quantity: 5,
          children: [],
          isCalculated: false
        },
        {
          id: '2.2',
          name: 'Кольца',
          price: 2000,
          quantity: 3,
          children: [],
          isCalculated: false
        }
      ],
      isCalculated: true
    }
  ]
  
  parts.value = updateParentPrices(parts.value, '')
})

const openAddModalForRoot = () => {
  selectedParentId.value = ''
  showAddModal.value = true
}
</script>