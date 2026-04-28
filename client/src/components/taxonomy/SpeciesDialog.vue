<template>
  <v-dialog v-model="model" max-width="600">
    <v-card>
      <v-card-title class="text-h6 font-weight-bold">
        {{ isEdit ? 'Редактировать вид' : 'Создать вид' }}
      </v-card-title>

      <v-card-text>
        <v-text-field
            v-model="form.latin_name"
            label="Латинское название"
            variant="outlined"
            class="mb-4"
        />

        <v-text-field
            v-model="form.common_name"
            label="Общее название"
            variant="outlined"
            class="mb-4"
        />

        <!-- Каскадный выбор -->
        <v-select
            v-model="selectedKingdom"
            :items="kingdoms"
            item-title="name"
            item-value="id"
            label="Царство"
            variant="outlined"
            class="mb-3"
        />

        <v-autocomplete
            v-model="selectedClass"
            :items="filteredClasses"
            item-title="name"
            item-value="id"
            label="Класс"
            variant="outlined"
            class="mb-3"
            no-data-text="Выберите царство"
        />

        <v-autocomplete
            v-model="selectedFamily"
            :items="filteredFamilies"
            item-title="name"
            item-value="id"
            label="Семейство"
            variant="outlined"
            class="mb-3"
            no-data-text="Выберите класс"
        />

        <v-autocomplete
            v-model="form.genus_id"
            :items="filteredGenera"
            item-title="name"
            item-value="id"
            label="Род"
            variant="outlined"
            no-data-text="Выберите семейство"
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
import { ref, computed, watch, onMounted } from 'vue'
import { api } from '@/api/Axios'

const props = defineProps({
  modelValue: Boolean,
  speciesItem: Object
})

const emit = defineEmits(['update:modelValue', 'saved'])

const model = computed({
  get: () => props.modelValue,
  set: v => emit('update:modelValue', v)
})

const isEdit = computed(() => !!props.speciesItem)

const form = ref({
  latin_name: '',
  common_name: '',
  genus_id: null
})

const kingdoms = ref([])
const classes = ref([])
const families = ref([])
const genera = ref([])

const selectedKingdom = ref(null)
const selectedClass = ref(null)
const selectedFamily = ref(null)

const filteredClasses = computed(() =>
    classes.value.filter(c => c.kingdom_id === selectedKingdom.value)
)

const filteredFamilies = computed(() =>
    families.value.filter(f => f.class_id === selectedClass.value)
)

const filteredGenera = computed(() =>
    genera.value.filter(g => g.family_id === selectedFamily.value)
)

const loadData = async () => {
  const [k, c, f, g] = await Promise.all([
    api.get('/organisms/kingdoms'),
    api.get('/organisms/classes'),
    api.get('/organisms/families'),
    api.get('/organisms/genera')
  ])

  kingdoms.value = k.data
  classes.value = c.data
  families.value = f.data
  genera.value = g.data
}

watch(selectedKingdom, () => {
  selectedClass.value = null
  selectedFamily.value = null
  form.value.genus_id = null
})

watch(selectedClass, () => {
  selectedFamily.value = null
  form.value.genus_id = null
})

watch(selectedFamily, () => {
  form.value.genus_id = null
})

watch(
    () => props.speciesItem,
    (val) => {
      if (!val) {
        form.value = { latin_name: '', common_name: '', genus_id: null }
        return
      }

      form.value.latin_name = val.latin_name
      form.value.common_name = val.common_name
      form.value.genus_id = val.genus_id

      const g = genera.value.find(x => x.id === val.genus_id)
      const f = families.value.find(x => x.id === g?.family_id)
      const c = classes.value.find(x => x.id === f?.class_id)
      const k = kingdoms.value.find(x => x.id === c?.kingdom_id)

      selectedKingdom.value = k?.id || null
      selectedClass.value = c?.id || null
      selectedFamily.value = f?.id || null
    },
    { immediate: true }
)

const close = () => model.value = false

const save = async () => {
  if (!form.value.latin_name || !form.value.genus_id) {
    alert('Заполните обязательные поля')
    return
  }

  if (isEdit.value) {
    await api.put(`/organisms/species/${props.speciesItem.id}`, form.value)
  } else {
    await api.post('/organisms/species', form.value)
  }

  emit('saved')
  close()
}

onMounted(loadData)
</script>
