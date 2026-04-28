<template>
  <v-dialog v-model="model" max-width="500">
    <v-card>
      <v-card-title class="text-h6 font-weight-bold">
        {{ isEdit ? 'Редактировать' : 'Создать' }}
      </v-card-title>

      <v-card-text>
        <v-text-field
            v-model="form.name"
            label="Название"
            variant="outlined"
            class="mb-4"
        />
      </v-card-text>

      <v-card-actions class="justify-end">
        <v-btn variant="text" @click="close">Отмена</v-btn>
        <v-btn color="primary" variant="elevated" @click="save">Сохранить</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { api } from '@/api/Axios'

const props = defineProps({
  modelValue: Boolean,
  item: Object,
  endpoint: String
})

const emit = defineEmits(['update:modelValue', 'saved'])

const model = computed({
  get: () => props.modelValue,
  set: v => emit('update:modelValue', v)
})

const isEdit = computed(() => !!props.item)

const form = ref({ name: '' })

watch(
    () => props.item,
    val => {
      if (val) form.value.name = val.name
      else form.value.name = ''
    },
    { immediate: true }
)

const close = () => model.value = false

const save = async () => {
  if (!form.value.name.trim()) {
    alert('Введите название')
    return
  }

  try {
    if (isEdit.value) {
      await api.put(`/${props.endpoint}/${props.item.id}`, form.value)
    } else {
      await api.post(`/${props.endpoint}`, form.value)
    }
    emit('saved')
    close()
  } catch (e) {
    console.error(e)
    alert('Ошибка сохранения')
  }
}
</script>
