<template>
  <v-dialog v-model="model" max-width="520">
    <v-card>
      <v-card-title class="text-h6 font-weight-bold">
        {{ isEdit ? 'Редактировать класс' : 'Создать класс' }}
      </v-card-title>

      <v-card-text>
        <v-text-field
            v-model="form.name"
            label="Название класса"
            variant="outlined"
            class="mb-4"
        />

        <v-select
            v-model="form.kingdom_id"
            :items="kingdoms"
            item-title="name"
            item-value="id"
            label="Царство"
            variant="outlined"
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
import { ref, watch, computed, onMounted } from 'vue'
import { api } from '@/api/Axios'

const props = defineProps({
  modelValue: Boolean,
  classItem: Object
})

const emit = defineEmits(['update:modelValue', 'saved'])

const model = computed({
  get: () => props.modelValue,
  set: v => emit('update:modelValue', v)
})

const isEdit = computed(() => !!props.classItem)

const form = ref({
  name: '',
  kingdom_id: null
})

const kingdoms = ref([])

const loadKingdoms = async () => {
  const { data } = await api.get('/organisms/kingdoms')
  kingdoms.value = data
}

watch(
    () => props.classItem,
    (val) => {
      if (val) {
        form.value.name = val.name
        form.value.kingdom_id = val.kingdom_id
      } else {
        form.value.name = ''
        form.value.kingdom_id = null
      }
    },
    { immediate: true }
)

const close = () => {
  model.value = false
}

const save = async () => {
  if (!form.value.name || !form.value.kingdom_id) {
    alert('Заполните все поля')
    return
  }

  if (isEdit.value) {
    await api.put(`/organisms/classes/${props.classItem.id}`, form.value)
  } else {
    await api.post('/organisms/classes', form.value)
  }

  emit('saved')
  close()
}

onMounted(loadKingdoms)
</script>
