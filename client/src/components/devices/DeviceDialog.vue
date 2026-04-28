<template>
  <v-dialog
      :model-value="modelValue"
      max-width="1000"
      @update:model-value="$emit('update:modelValue', $event)"
  >
    <v-card>
      <v-card-title class="text-h6 font-weight-bold">
        {{ isEdit ? 'Редактировать устройство' : 'Создать устройство' }}
      </v-card-title>

      <v-card-text>
        <!-- Основные поля -->
        <v-text-field v-model="form.device_code" label="Код устройства" variant="outlined" class="mb-4" required />

        <!-- Тип устройства -->
        <v-autocomplete
            v-model="form.device_type"
            :items="deviceTypes"
            item-title="name"
            item-value="id"
            label="Тип устройства"
            variant="outlined"
            class="mb-4"
            required
            return-object
            @update:model-value="onDeviceTypeChange"
        />

        <!-- Локация -->
        <v-autocomplete
            v-model="form.location"
            :items="locations"
            item-title="name"
            item-value="id"
            label="Локация"
            variant="outlined"
            class="mb-4"
            required
            return-object
        />

        <!-- Организм -->
        <v-autocomplete
            v-model="form.organism"
            :items="organisms"
            item-title="description"
            item-value="id"
            label="Организм"
            variant="outlined"
            class="mb-4"
            required
            return-object
        />

        <!-- Статус (только при редактировании) -->
        <v-autocomplete
            v-if="isEdit"
            v-model="form.status"
            :items="statuses"
            item-title="name"
            item-value="id"
            label="Статус"
            variant="outlined"
            class="mb-6"
            return-object
            disabled
        />

        <v-divider class="mb-4" />

        <!-- Измеряемые параметры -->
        <h3 class="mb-2">Измеряемые параметры</h3>
        <div class="d-flex flex-wrap">
          <v-chip
              v-for="p in measuredParams"
              :key="p.parameter_id"
              class="ma-1"
              color="blue-grey"
              variant="tonal"
              closable
              @click:close="removeMeasured(p.parameter_id)"
          >
            {{ p.parameter_name }}
          </v-chip>
        </div>

        <v-autocomplete
            v-model="newMeasuredParam"
            :items="allParameters"
            item-title="parameter_name"
            item-value="id"
            label="Добавить измеряемый параметр"
            variant="outlined"
            class="mt-2"
            @update:model-value="addMeasured"
        />

        <v-divider class="my-4" />

        <!-- Контролируемые параметры -->
        <h3 class="mb-2">Контролируемые параметры</h3>

        <v-card outlined class="pa-2">
          <v-row
              v-for="(p, index) in controlledParamsWithValues"
              :key="index"
              align="center"
              class="mb-2"
          >
            <!-- Выбор параметра через autocomplete -->
            <v-col cols="5">
              <v-autocomplete
                  v-model="p.parameter"
                  :items="allParameters"
                  item-title="parameter_name"
                  item-value="id"
                  label="Параметр"
                  dense
                  hide-no-data
                  clearable
                  return-object
              />
            </v-col>

            <!-- Ввод значения -->
            <v-col cols="5">
              <v-text-field
                  v-model="p.value"
                  :type="p.value_type || 'text'"
                  dense
                  label="Значение"
              />
            </v-col>

            <!-- Кнопка удаления -->
            <v-col cols="2" class="text-center">
              <v-btn icon color="red" @click="deleteControlled(index)">
                <v-icon>mdi-delete</v-icon>
              </v-btn>
            </v-col>
          </v-row>

          <!-- Кнопка добавления новой строки -->
          <v-btn small color="primary" @click="addEmptyControlled">
            <v-icon left>mdi-plus</v-icon> Добавить параметр
          </v-btn>
        </v-card>
      </v-card-text>

      <v-card-actions>
        <v-spacer />
        <v-btn variant="text" @click="$emit('update:modelValue', false)">Отмена</v-btn>
        <v-btn color="primary" @click="saveAll">{{ isEdit ? 'Сохранить' : 'Создать' }}</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { api } from '@/api/Axios'

const props = defineProps({
  modelValue: Boolean,
  deviceItem: Object
})
const emits = defineEmits(['update:modelValue', 'saved'])

const isEdit = computed(() => !!props.deviceItem?.id)

const form = ref({
  device_code: '',
  device_type: null,
  location: null,
  organism: null,
  status: null
})

const deviceTypes = ref([])
const locations = ref([])
const organisms = ref([])
const statuses = ref([])
const measuredParams = ref([])
const controlledParams = ref([])
const allParameters = ref([])
const controlledParamsWithValues = ref([])

const newMeasuredParam = ref(null)

/* -------------------- LOADERS -------------------- */
const loadDictionaries = async () => {
  deviceTypes.value = (await api.get('/devices/types')).data
  locations.value = (await api.get('/locations')).data
  organisms.value = (await api.get('/organisms')).data
  statuses.value = (await api.get('/devices/statuses')).data
  allParameters.value = (await api.get('/devices/parameters')).data
}

const loadMeasured = async (typeId) => {
  const res = await api.get('/devices/measuredParameters')
  measuredParams.value = res.data.filter(p => p.device_type_id === typeId)
}

const loadControlled = async (typeId) => {
  const res = await api.get('/devices/controlledParameters')
  controlledParams.value = res.data.filter(p => p.device_type_id === typeId)

  controlledParamsWithValues.value = []

  if (isEdit.value) {
    const valuesRes = await api.get('/devices/controlledParameters/values', { params: { device_id: props.deviceItem.id } })
    controlledParamsWithValues.value = controlledParams.value.map(p => {
      const val = valuesRes.data.find(v => v.parameter_id === p.parameter_id)
      const paramObj = allParameters.value.find(ap => ap.id === p.parameter_id)
      return { parameter: paramObj || null, value: val ? val.value_number || val.value_string || val.value_bool : '', value_type: val?.value_type || 'number', parameter_id: p.parameter_id }
    })
  }
}

/* -------------------- WATCHERS -------------------- */
watch(() => props.deviceItem, async (val) => {
  if (!val) {
    form.value = { device_code: '', device_type: null, location: null, organism: null, status: null }
    measuredParams.value = []
    controlledParamsWithValues.value = []
    return
  }

  // Подставляем объекты по id
  form.value = {
    device_code: val.device_code,
    device_type: deviceTypes.value.find(d => d.id === val.device_type_id) || null,
    location: locations.value.find(l => l.id === val.location_id) || null,
    organism: organisms.value.find(o => o.id === val.organism_id) || null,
    status: statuses.value.find(s => s.id === val.status_id) || null
  }

  await loadMeasured(val.device_type_id)
  await loadControlled(val.device_type_id)
}, { immediate: true })

/* -------------------- HANDLERS -------------------- */
const onDeviceTypeChange = async () => {
  if (!form.value.device_type) return
  await loadMeasured(form.value.device_type.id)
  await loadControlled(form.value.device_type.id)
}

/* -------------------- MEASURED PARAMS -------------------- */
const addMeasured = (paramId) => {
  if (!paramId || !form.value.device_type) return
  measuredParams.value.push(allParameters.value.find(p => p.id === paramId))
  newMeasuredParam.value = null
}

const removeMeasured = (paramId) => {
  measuredParams.value = measuredParams.value.filter(p => p.parameter_id !== paramId)
}

/* -------------------- CONTROLLED PARAMS -------------------- */
const addEmptyControlled = () => {
  controlledParamsWithValues.value.push({ parameter: null, value: '', value_type: 'number' })
}

const deleteControlled = (index) => {
  controlledParamsWithValues.value.splice(index, 1)
}

/* -------------------- SAVE ALL -------------------- */
const saveAll = async () => {
  const payload = {
    device_code: form.value.device_code,
    device_type_id: form.value.device_type?.id,
    location_id: form.value.location?.id,
    organism_id: form.value.organism?.id,
    status_id: form.value.status?.id
  }

  let deviceId = props.deviceItem?.id
  if (isEdit.value) {
    await api.put(`/devices/${deviceId}`, payload)
  } else {
    const res = await api.post('/devices', payload)
    deviceId = res.data.id
  }

  // Сохраняем измеряемые параметры
  for (const p of measuredParams.value) {
    await api.post('/devices/measuredParameters', { device_type_id: form.value.device_type.id, parameter_id: p.id })
  }

  // Сохраняем контролируемые параметры и их значения
  for (const p of controlledParamsWithValues.value) {
    let paramId = p.parameter?.id
    if (!paramId) continue
    await api.post('/devices/controlledParameters', { device_type_id: form.value.device_type.id, parameter_id: paramId })
    await api.post('/devices/controlledParameters/values', { device_id: deviceId, parameter_id: paramId, value_number: p.value })
  }

  emits('saved')
  emits('update:modelValue', false)
}

onMounted(loadDictionaries)
</script>