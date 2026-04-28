<template>
  <v-dialog v-model="model" max-width="520">
    <v-card>
      <v-card-title class="text-h6 font-weight-bold">
        {{ isEdit ? 'Редактировать род' : 'Создать род' }}
      </v-card-title>

      <v-card-text>
        <v-text-field
            v-model="form.name"
            label="Название рода"
            variant="outlined"
            class="mb-4"
        />

        <v-select
            v-model="form.family_id"
            :items="families"
            item-title="name"
            item-value="id"
            label="Семейство"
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
import { ref, watch, computed } from 'vue'
import { api } from '@/api/Axios'

const props = defineProps({
  modelValue: Boolean,
  genusItem: Object,
  families: { type: Array, default: () => [] }
})

const emit = defineEmits(['update:modelValue', 'saved'])

const model = computed({
  get: () => props.modelValue,
  set: v => emit('update:modelValue', v)
})

const isEdit = computed(() => !!props.genusItem)

const form = ref({
  name: '',
  family_id: null
})

watch(
    () => props.genusItem,
    val => {
      if (val) {
        form.value.name = val.name
        form.value.family_id = val.family_id
      } else {
        form.value.name = ''
        form.value.family_id = null
      }
    },
    { immediate: true }
)

const close = () => (model.value = false)

const save = async () => {
  if (!form.value.name || !form.value.family_id) {
    alert('Заполните все поля')
    return
  }

  if (isEdit.value) {
    await api.put(`/organisms/genera/${props.genusItem.id}`, form.value)
  } else {
    await api.post('/organisms/genera', form.value)
  }

  emit('saved')
  close()
}
</script>
