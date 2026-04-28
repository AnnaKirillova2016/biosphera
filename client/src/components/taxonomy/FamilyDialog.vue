<template>
  <v-dialog v-model="model" max-width="520">
    <v-card>
      <v-card-title class="text-h6 font-weight-bold">
        {{ isEdit ? 'Редактировать семейство' : 'Создать семейство' }}
      </v-card-title>

      <v-card-text>
        <v-text-field
            v-model="form.name"
            label="Название семейства"
            variant="outlined"
            class="mb-4"
        />

        <v-select
            v-model="form.class_id"
            :items="classes"
            item-title="name"
            item-value="id"
            label="Класс"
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
  familyItem: Object
})

const emit = defineEmits(['update:modelValue', 'saved'])

const model = computed({
  get: () => props.modelValue,
  set: v => emit('update:modelValue', v)
})

const isEdit = computed(() => !!props.familyItem)

const form = ref({
  name: '',
  class_id: null
})

const classes = ref([])

const loadClasses = async () => {
  const { data } = await api.get('/organisms/classes')
  classes.value = data
}

watch(
    () => props.familyItem,
    (val) => {
      if (val) {
        form.value.name = val.name
        form.value.class_id = val.class_id
      } else {
        form.value.name = ''
        form.value.class_id = null
      }
    },
    { immediate: true }
)

const close = () => model.value = false

const save = async () => {
  if (!form.value.name || !form.value.class_id) {
    alert('Заполните все поля')
    return
  }

  if (isEdit.value) {
    await api.put(`/organisms/families/${props.familyItem.id}`, form.value)
  } else {
    await api.post('/organisms/families', form.value)
  }

  emit('saved')
  close()
}

onMounted(loadClasses)
</script>
