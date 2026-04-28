<template>
  <v-dialog
      :model-value="modelValue"
      @update:model-value="$emit('update:modelValue', $event)"
      max-width="400"
  >
    <v-card>
      <v-card-title class="text-h6 font-weight-bold">
        {{ isEdit ? 'Редактировать систему координат' : 'Создать систему координат' }}
      </v-card-title>

      <v-card-text>
        <v-text-field
            v-model="form.name"
            label="Название"
            variant="outlined"
            required
            autofocus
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

const form = ref({
  id: null,
  name: ''
})

watch(
    () => props.item,
    (val) => {
      if (val) {
        form.value = { ...val }
        isEdit.value = true
      } else {
        form.value = { id: null, name: '' }
        isEdit.value = false
      }
    },
    { immediate: true }
)

const save = async () => {
  try {
    if (isEdit.value) {
      await api.put(`/location/coordinates/${form.value.id}`, {
        name: form.value.name
      })
    } else {
      await api.post('/location/coordinates', {
        name: form.value.name
      })
    }

    emit('saved')
    emit('update:modelValue', false)
  } catch (err) {
    console.error('Ошибка при сохранении системы координат:', err)
  }
}
</script>