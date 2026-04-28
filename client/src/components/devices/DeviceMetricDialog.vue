<template>
  <v-dialog
      :model-value="modelValue"
      @update:model-value="$emit('update:modelValue', $event)"
      max-width="600"
  >
    <v-card>
      <v-card-title class="text-h6 font-weight-bold">
        Просмотр метрики
      </v-card-title>

      <v-card-text>
        <!-- Устройство -->
        <v-textarea
            :value="getDeviceCard(dialogItem.device_id)"
            label="Устройство"
            variant="outlined"
            readonly
            rows="3"
            persistent-placeholder
        />

        <!-- Параметр -->
        <v-text-field
            :value="parameters.find(p => p.id === dialogItem.parameter_id)?.parameter_name || dialogItem.parameter_id"
            label="Параметр"
            variant="outlined"
            readonly
        />

        <!-- Значение по типу -->
        <v-text-field
            v-if="dialogItem.value_type === 'number'"
            :value="dialogItem.value_number"
            label="Значение (число)"
            variant="outlined"
            readonly
        />

        <v-text-field
            v-else-if="dialogItem.value_type === 'string'"
            :value="dialogItem.value_string"
            label="Значение (строка)"
            variant="outlined"
            readonly
        />

        <v-text-field
            v-else-if="dialogItem.value_type === 'bool'"
            :value="dialogItem.value_bool ? 'Вкл' : 'Выкл'"
            label="Значение (логическое)"
            variant="outlined"
            readonly
        />

        <v-textarea
            v-else-if="dialogItem.value_type === 'json'"
            :value="JSON.stringify(dialogItem.value_json, null, 2)"
            label="Значение (JSON)"
            variant="outlined"
            rows="4"
            readonly
        />

        <v-text-field
            v-else-if="dialogItem.value_type === 'datetime'"
            :value="dialogItem.value_datetime"
            label="Значение (дата/время)"
            variant="outlined"
            readonly
        />

        <!-- Тип значения -->
        <v-text-field
            :value="valueTypeLabels[dialogItem.value_type]"
            label="Тип значения"
            variant="outlined"
            readonly
        />

        <!-- Время записи -->
        <v-text-field
            :value="dialogItem.recorded_at"
            label="Время записи"
            variant="outlined"
            readonly
        />
      </v-card-text>

      <v-card-actions>
        <v-spacer />
        <v-btn variant="text" @click="$emit('update:modelValue', false)">
          Закрыть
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

const emit = defineEmits(['update:modelValue'])

const dialogItem = ref({})
const devices = ref([])
const parameters = ref([])
const deviceTypes = ref([])
const locations = ref([])
const organisms = ref([])

const valueTypeLabels = {
  number: 'Число',
  string: 'Строка',
  bool: 'Логическое',
  json: 'JSON',
  datetime: 'Дата/Время'
}

// Подгружаем справочники при изменении item
watch(
    () => props.item,
    async (val) => {
      if (!val) return
      dialogItem.value = { ...val }

      try {
        const [devicesRes, parametersRes, deviceTypesRes, locationsRes, organismsRes] = await Promise.all([
          api.get('/devices'),
          api.get('/devices/parameters'),
          api.get('/devices/types'),
          api.get('/locations'),
          api.get('/organisms')
        ])
        devices.value = devicesRes.data
        parameters.value = parametersRes.data
        deviceTypes.value = deviceTypesRes.data
        locations.value = locationsRes.data
        organisms.value = organismsRes.data
      } catch (err) {
        console.error('Ошибка при загрузке справочников для диалога:', err)
      }
    },
    { immediate: true }
)

// Формируем карточку устройства: описание организма, тип устройства, локация
const getDeviceCard = (deviceId) => {
  const device = devices.value.find(d => d.id === deviceId)
  if (!device) return '—'

  const organism = organisms.value.find(o => o.id === device.organism_id)
  const deviceType = deviceTypes.value.find(dt => dt.id === device.device_type_id)
  const location = locations.value.find(l => l.id === device.location_id)

  const organismDesc = organism?.description || '—'
  const deviceTypeName = deviceType?.name || '—'
  const locationName = location?.name || '—'

  return `${organismDesc}\n${deviceTypeName}\n${locationName}`
}
</script>