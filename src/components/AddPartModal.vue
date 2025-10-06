<template>
  <div v-if="showModal" class="modal show d-block" tabindex="-1" style="background-color: rgba(0,0,0,0.5)">
    <div class="modal-dialog modal-lg">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">Добавить деталь</h5>
          <button type="button" class="btn-close" @click="showModal = false"></button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="handleSubmit">
            <div class="row">
              <div class="col-md-12">
                <div class="mb-3">
                  <label for="part-name" class="form-label">Название детали</label>
                  <input
                    id="part-name"
                    v-model="form.name"
                    type="text"
                    class="form-control"
                    placeholder="Введите название детали"
                    required
                  />
                </div>
              </div>
            </div>
            
            <div class="row">
              <div class="col-md-6">
                <div class="mb-3">
                  <label for="part-price" class="form-label">Цена</label>
                  <input
                    id="part-price"
                    v-model.number="form.price"
                    type="number"
                    min="0"
                    step="0.01"
                    class="form-control"
                    placeholder="0.00"
                    required
                  />
                </div>
              </div>
              <div class="col-md-6">
                <div class="mb-3">
                  <label for="part-quantity" class="form-label">Количество</label>
                  <input
                    id="part-quantity"
                    v-model.number="form.quantity"
                    type="number"
                    min="1"
                    class="form-control"
                    placeholder="1"
                    required
                  />
                </div>
              </div>
            </div>
          </form>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" @click="showModal = false">
            Отмена
          </button>
          <button type="button" class="btn btn-primary" @click="handleSubmit" :disabled="!isFormValid">
            Добавить
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { CarPart } from '@/types/CarPart'

interface Props {
  modelValue: boolean
  parts: CarPart[]
  preselectedParentId?: string
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void
  (e: 'add-part', part: any): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const form = ref({
  name: '',
  price: 0,
  quantity: 1,
  parentId: ''
})

const showModal = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

const isFormValid = computed(() => {
  return form.value.name.trim() !== '' && 
         form.value.price >= 0 && 
         form.value.quantity > 0
})

// removed findPartById as parent selection is no longer shown

const handleSubmit = () => {
  if (isFormValid.value) {
    emit('add-part', {
      name: form.value.name.trim(),
      price: form.value.price,
      quantity: form.value.quantity,
      parentId: form.value.parentId || undefined
    })
    showModal.value = false
  }
}

const resetForm = () => {
  form.value = {
    name: '',
    price: 0,
    quantity: 1,
    parentId: ''
  }
}

watch(() => props.modelValue, (newValue) => {
  if (newValue) {
    resetForm()
    if (props.preselectedParentId) {
      form.value.parentId = props.preselectedParentId
    }
  }
})
</script>