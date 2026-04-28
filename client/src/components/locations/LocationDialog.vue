<template>
  <v-dialog
      :model-value="modelValue"
      @update:model-value="$emit('update:modelValue', $event)"
      max-width="600"
  >
    <v-card>
      <v-card-title class="text-h6 font-weight-bold">
        {{ isEdit ? 'Редактировать локацию' : 'Создать локацию' }}
      </v-card-title>

      <v-card-text>
        <!-- Название -->
        <v-text-field
            v-model="form.name"
            label="Название"
            variant="outlined"
            class="mb-4"
            required
        />

        <!-- Тип локации -->
        <v-autocomplete
            v-model="form.type_id"
            :items="types"
            item-title="name"
            item-value="id"
            label="Тип локации"
            variant="outlined"
            clearable
            class="mb-4"
        />

        <!-- Система координат -->
        <v-autocomplete
            v-model="form.coordinate_system_id"
            :items="coordinateSystems"
            item-title="name"
            item-value="id"
            label="Система координат"
            variant="outlined"
            clearable
            class="mb-4"
        />

        <!-- Координаты -->
        <v-text-field
            v-model="form.latitude"
            label="Широта"
            type="number"
            variant="outlined"
            class="mb-4"
        />

        <v-text-field
            v-model="form.longitude"
            label="Долгота"
            type="number"
            variant="outlined"
            class="mb-4"
        />

        <!-- Описание -->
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
import { ref, watch, onMounted } from 'vue'
import { api } from '@/api/Axios'
import { defineProps, defineEmits } from 'vue'

const props = defineProps({
  modelValue: Boolean,
  locationItem: Object
})

const emits = defineEmits(['update:modelValue', 'saved'])

const isEdit = ref(false)

const form = ref({
  id: null,
  name: '',
  type_id: null,
  latitude: null,
  longitude: null,
  coordinate_system_id: null,
  description: ''
})

const types = ref([])
const coordinateSystems = ref([])

/* -------- загрузка справочников -------- */

const loadTypes = async () => {
  try {
    const res = await api.get('/location/types')
    types.value = res.data
  } catch (err) {
    console.error('Ошибка при загрузке типов локаций:', err)
  }
}

const loadCoordinateSystems = async () => {
  try {
    const res = await api.get('/location/coordinates')
    coordinateSystems.value = res.data
  } catch (err) {
    console.error('Ошибка при загрузке систем координат:', err)
  }
}

onMounted(() => {
  loadTypes()
  loadCoordinateSystems()
})

/* -------- инициализация формы -------- */

watch(
    () => props.locationItem,
    (val) => {
      if (val) {
        form.value = {
          id: val.id,
          name: val.name,
          type_id: val.type_id,
          latitude: val.latitude,
          longitude: val.longitude,
          coordinate_system_id: val.coordinate_system_id,
          description: val.description
        }
        isEdit.value = true
      } else {
        form.value = {
          id: null,
          name: '',
          type_id: null,
          latitude: null,
          longitude: null,
          coordinate_system_id: null,
          description: ''
        }
        isEdit.value = false
      }
    },
    { immediate: true }
)

/* -------- сохранение -------- */

const save = async () => {
  try {
    const payload = { ...form.value }

    if (isEdit.value) {
      await api.put(`/locations/${payload.id}`, payload)
    } else {
      await api.post('/locations', payload)
    }

    emits('saved')
    emits('update:modelValue', false)
  } catch (err) {
    console.error('Ошибка при сохранении локации:', err)
  }
}
</script>