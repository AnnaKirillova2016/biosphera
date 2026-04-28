<template>
  <v-dialog v-model="model" max-width="500">
    <v-card>
      <v-toolbar color="primary" density="compact">
        <v-toolbar-title class="text-white">
          {{ editMode ? 'Редактирование царства' : 'Создание царства' }}
        </v-toolbar-title>
        <v-spacer />
        <v-btn icon variant="text" color="white" @click="close">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </v-toolbar>

      <v-card-text class="pa-6">
        <v-form ref="formRef" v-model="valid">
          <v-text-field
              v-model="name"
              label="Название царства"
              :rules="[v => !!v || 'Обязательное поле']"
              variant="outlined"
              density="comfortable"
          />
        </v-form>
      </v-card-text>

      <v-card-actions class="pa-4">
        <v-spacer />
        <v-btn variant="outlined" @click="close">Отмена</v-btn>
        <v-btn color="primary" :loading="loading" @click="save">
          Сохранить
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref, watch, computed } from 'vue'
import { api } from '@/api/Axios'

const props = defineProps({
  modelValue: Boolean,
  kingdom: Object
})
const emit = defineEmits(['update:modelValue', 'saved'])

const model = computed({
  get: () => props.modelValue,
  set: v => emit('update:modelValue', v)
})

const editMode = computed(() => !!props.kingdom?.id)

const name = ref('')
const valid = ref(false)
const loading = ref(false)
const formRef = ref(null)

watch(() => props.kingdom, (k) => {
  name.value = k?.name || ''
}, { immediate: true })

const close = () => (model.value = false)

const save = async () => {
  const res = await formRef.value.validate()
  if (!res.valid) return

  try {
    loading.value = true

    if (editMode.value) {
      await api.put(`/organisms/kingdoms/${props.kingdom.id}`, { name: name.value })
    } else {
      await api.post('/organisms/kingdoms', { name: name.value })
    }

    emit('saved')
    close()
  } finally {
    loading.value = false
  }
}
</script>
