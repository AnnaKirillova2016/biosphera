<template>
  <v-dialog
      :model-value="modelValue"
      @update:model-value="$emit('update:modelValue', $event)"
      max-width="500"
  >
    <v-card>
      <v-card-title class="text-h6 font-weight-bold">
        {{ isEdit ? 'Редактировать параметр' : 'Создать параметр' }}
      </v-card-title>

      <v-card-text>
        <v-text-field
            v-model="form.parameter_name"
            label="Название"
            variant="outlined"
            required
            autofocus
        />

        <v-text-field
            v-model="form.unit"
            label="Единица измерения"
            variant="outlined"
        />

        <v-select
            v-model="form.value_type"
            :items="valueTypeOptions"
            label="Тип значения"
            item-title="label"
            item-value="value"
            variant="outlined"
        />

        <v-textarea
            v-model="form.description"
            label="Описание"
            variant="outlined"
            rows="3"
        />
      </v-card-text>

      <v-card-actions>
        <v-spacer />
        <v-btn variant="text" @click="$emit('update:modelValue', false)">
          Отмена
        </v-btn>
        <v-btn color="primary" @click="save">
          Сохранить
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref, watch } from 'vue'
import { api } from '@/api/Axios'

const props = defineProps({
  modelValue: Boolean,
  item: Object
})

const emit = defineEmits(['update:modelValue', 'saved'])

const isEdit = ref(false)

// Локализованные типы значений
const valueTypeOptions = [
  { value: 'number', label: 'Число' },
  { value: 'string', label: 'Строка' },
  { value: 'bool', label: 'Логическое' },
  { value: 'json', label: 'JSON' }
]

const form = ref({
  id: null,
  parameter_name: '',
  unit: '',
  value_type: 'number',
  description: ''
})

watch(
    () => props.item,
    (val) => {
      if (val) {
        form.value = { ...val }
        isEdit.value = true
      } else {
        form.value = { id: null, parameter_name: '', unit: '', value_type: 'number', description: '' }
        isEdit.value = false
      }
    },
    { immediate: true }
)

const save = async () => {
  try {
    if (isEdit.value) {
      await api.put(`/devices/deviceParameters/${form.value.id}`, {
        parameter_name: form.value.parameter_name,
        unit: form.value.unit,
        value_type: form.value.value_type,
        description: form.value.description
      })
    } else {
      await api.post('/devices/deviceParameters', {
        parameter_name: form.value.parameter_name,
        unit: form.value.unit,
        value_type: form.value.value_type,
        description: form.value.description
      })
    }

    emit('saved')
    emit('update:modelValue', false)
  } catch (err) {
    console.error('Ошибка при сохранении параметра устройства:', err)
  }
}
</script>