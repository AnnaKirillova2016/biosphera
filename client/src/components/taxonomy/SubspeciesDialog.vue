<template>
  <v-dialog v-model="model" max-width="520">
    <v-card>
      <v-card-title class="text-h6 font-weight-bold">
        {{ isEdit ? 'Редактировать подвид' : 'Создать подвид' }}
      </v-card-title>

      <v-card-text>
        <v-text-field
            v-model="form.name"
            label="Название подвида"
            variant="outlined"
            class="mb-4"
        />

        <v-select
            v-model="form.species_id"
            :items="speciesWithNames"
            item-title="display_name"
            item-value="id"
            label="Вид"
            variant="outlined"
            placeholder="Выберите вид"
        />
      </v-card-text>

      <v-card-actions class="justify-end">
        <v-btn variant="text" @click="close">Отмена</v-btn>
        <v-btn color="primary" variant="elevated" @click="save">
          Сохранить
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { api } from '@/api/Axios'

const props = defineProps({
  modelValue: Boolean,
  subspeciesItem: Object,
  species: { type: Array, default: () => [] }
})

const emit = defineEmits(['update:modelValue', 'saved'])

const model = computed({
  get: () => props.modelValue,
  set: v => emit('update:model-value', v)
})

const isEdit = computed(() => !!props.subspeciesItem)

const form = ref({
  name: '',
  species_id: null
})

// создаём вычисляемое свойство с комбинированным названием
const speciesWithNames = computed(() =>
    props.species.map(s => ({
      ...s,
      display_name: `${s.common_name || '—'} (${s.latin_name || '—'})`
    }))
)

watch(
    () => props.subspeciesItem,
    val => {
      if (!val) {
        form.value = { name: '', species_id: null }
        return
      }
      form.value.name = val.name
      form.value.species_id = val.species_id
    },
    { immediate: true }
)

const close = () => (model.value = false)

const save = async () => {
  if (!form.value.name || !form.value.species_id) {
    alert('Заполните все поля')
    return
  }

  if (isEdit.value) {
    await api.put(`/organisms/subspecies/${props.subspeciesItem.id}`, form.value)
  } else {
    await api.post('/organisms/subspecies', form.value)
  }

  emit('saved')
  close()
}
</script>
