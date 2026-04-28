<template>
  <v-form @submit.prevent="handleSubmit" ref="form">
    <v-container fluid>
      <!-- Основная информация -->
      <v-row>
        <v-col cols="12" md="6">
          <v-text-field
              v-model="formData.common_name"
              label="Название *"
              :rules="[v => !!v || 'Обязательное поле']"
              density="compact"
          />
        </v-col>

        <v-col cols="12" md="6">
          <v-text-field
              v-model="formData.latin_name"
              label="Латинское название *"
              :rules="[v => !!v || 'Обязательное поле']"
              density="compact"
          />
        </v-col>
      </v-row>

      <v-row>
        <v-col cols="12" md="4">
          <v-select
              v-model="formData.kingdom_id"
              :items="kingdoms"
              item-title="kingdom_name"
              item-value="id"
              label="Царство *"
              :rules="[v => !!v || 'Обязательное поле']"
              density="compact"
              clearable
          />
        </v-col>

        <v-col cols="12" md="4">
          <v-select
              v-model="formData.class_id"
              :items="filteredClasses"
              item-title="class_name"
              item-value="id"
              label="Класс"
              density="compact"
              clearable
          />
        </v-col>

        <v-col cols="12" md="4">
          <v-select
              v-model="formData.difficulty_level"
              :items="difficultyLevels"
              label="Сложность"
              density="compact"
          />
        </v-col>
      </v-row>

      <!-- Таксономия -->
      <v-row>
        <v-col cols="12" md="4">
          <v-text-field
              v-model="formData.family"
              label="Семейство"
              density="compact"
          />
        </v-col>

        <v-col cols="12" md="4">
          <v-text-field
              v-model="formData.genus"
              label="Род"
              density="compact"
          />
        </v-col>

        <v-col cols="12" md="4">
          <v-text-field
              v-model="formData.species"
              label="Вид"
              density="compact"
          />
        </v-col>
      </v-row>

      <!-- Параметры среды -->
      <v-expansion-panels class="my-4">
        <v-expansion-panel title="Параметры среды">
          <v-expansion-panel-text>
            <v-row>
              <v-col cols="12" md="4">
                <v-text-field
                    v-model="formData.temperature_min_celsius"
                    label="Температура мин. (°C)"
                    type="number"
                    density="compact"
                />
              </v-col>

              <v-col cols="12" md="4">
                <v-text-field
                    v-model="formData.temperature_max_celsius"
                    label="Температура макс. (°C)"
                    type="number"
                    density="compact"
                />
              </v-col>

              <v-col cols="12" md="4">
                <v-text-field
                    v-model="formData.temperature_optimal_celsius"
                    label="Температура опт. (°C)"
                    type="number"
                    density="compact"
                />
              </v-col>
            </v-row>

            <v-row>
              <v-col cols="12" md="4">
                <v-text-field
                    v-model="formData.humidity_min_percent"
                    label="Влажность мин. (%)"
                    type="number"
                    density="compact"
                />
              </v-col>

              <v-col cols="12" md="4">
                <v-text-field
                    v-model="formData.humidity_max_percent"
                    label="Влажность макс. (%)"
                    type="number"
                    density="compact"
                />
              </v-col>

              <v-col cols="12" md="4">
                <v-text-field
                    v-model="formData.humidity_optimal_percent"
                    label="Влажность опт. (%)"
                    type="number"
                    density="compact"
                />
              </v-col>
            </v-row>
          </v-expansion-panel-text>
        </v-expansion-panel>
      </v-expansion-panels>

      <!-- Описание -->
      <v-row>
        <v-col cols="12">
          <v-textarea
              v-model="formData.description"
              label="Описание"
              rows="3"
              density="compact"
          />
        </v-col>
      </v-row>

      <!-- Статус -->
      <v-row>
        <v-col cols="12" md="6">
          <v-switch
              v-model="formData.is_active"
              label="Активен"
              color="success"
              hide-details
          />
        </v-col>
      </v-row>
    </v-container>

    <v-card-actions class="justify-end">
      <v-btn @click="$emit('cancel')" variant="text">
        Отмена
      </v-btn>
      <v-btn color="primary" type="submit">
        {{ formData.id ? 'Обновить' : 'Создать' }}
      </v-btn>
    </v-card-actions>
  </v-form>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useToast } from 'vue-toast-notification'

const props = defineProps({
  organism: {
    type: Object,
    required: true
  },
  kingdoms: {
    type: Array,
    default: () => []
  },
  classes: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['save', 'cancel'])

const toast = useToast()
const form = ref(null)

const formData = ref({ ...props.organism })

const difficultyLevels = [
  { title: 'Новичок', value: 'новичок' },
  { title: 'Легкий', value: 'легкий' },
  { title: 'Средний', value: 'средний' },
  { title: 'Сложный', value: 'сложный' },
  { title: 'Эксперт', value: 'эксперт' }
]

// Фильтруем классы по выбранному царству
const filteredClasses = computed(() => {
  if (!formData.value.kingdom_id) {
    return props.classes
  }
  return props.classes.filter(c => c.kingdom_id === formData.value.kingdom_id)
})

// Если царство изменилось, сбрасываем класс
watch(() => formData.value.kingdom_id, (newKingdomId) => {
  if (newKingdomId) {
    const currentClass = props.classes.find(c => c.id === formData.value.class_id)
    if (currentClass && currentClass.kingdom_id !== newKingdomId) {
      formData.value.class_id = null
    }
  }
})

async function handleSubmit() {
  const { valid } = await form.value.validate()

  if (valid) {
    // Очищаем пустые значения
    const cleanData = Object.fromEntries(
        Object.entries(formData.value)
            .filter(([_, value]) => value !== '' && value !== null)
    )

    emit('save', cleanData)
  } else {
    toast.error('Заполните все обязательные поля')
  }
}
</script>