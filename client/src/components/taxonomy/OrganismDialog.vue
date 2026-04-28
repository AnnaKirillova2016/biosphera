<template>
  <v-dialog v-model="model" max-width="1100">
    <v-card>
      <v-card-title class="text-h6 font-weight-bold">
        {{ isEdit ? 'Редактировать организм' : 'Создать организм' }}
      </v-card-title>

      <v-card-text>
        <!-- Описание -->
        <v-text-field v-model="form.description" label="Описание" class="mb-4"/>

        <!-- Таксономия -->
        <h3 class="mb-2">Таксономия</h3>
        <v-autocomplete v-model="selectedKingdom" :items="kingdoms" item-title="name" item-value="id" label="Царство"/>
        <v-autocomplete v-model="selectedClass" :items="filteredClasses" item-title="name" item-value="id" label="Класс"/>
        <v-autocomplete v-model="selectedFamily" :items="filteredFamilies" item-title="name" item-value="id" label="Семейство"/>
        <v-autocomplete v-model="selectedGenus" :items="filteredGenera" item-title="name" item-value="id" label="Род"/>
        <v-autocomplete v-model="selectedSpecies" :items="filteredSpecies" item-title="name" item-value="id" label="Вид"/>
        <v-autocomplete v-model="form.subspecies_id" :items="filteredSubspecies" item-title="name" item-value="id" label="Подвид"/>

        <!-- ================= ЖИВОТНЫЕ ================= -->
        <template v-if="isAnimal">
          <h3 class="mt-6">Характеристики животного</h3>
          <v-row>
            <!-- FK -->
            <v-col cols="4"><v-autocomplete v-model="form.animalTraits.animal_diet_type_id" :items="dietTypes" item-title="name" item-value="id" label="Тип питания"/></v-col>
            <v-col cols="4"><v-autocomplete v-model="form.animalTraits.activity_pattern_id" :items="activityPatterns" item-title="name" item-value="id" label="Активность"/></v-col>
            <v-col cols="4"><v-autocomplete v-model="form.animalTraits.reproduction_type_id" :items="reproductionTypes" item-title="name" item-value="id" label="Размножение"/></v-col>
            <v-col cols="4"><v-autocomplete v-model="form.animalTraits.habitat_type_id" :items="habitatTypes" item-title="name" item-value="id" label="Среда"/></v-col>
            <v-col cols="4"><v-autocomplete v-model="form.animalTraits.climate_zone_id" :items="climateZones" item-title="name" item-value="id" label="Климат"/></v-col>
            <v-col cols="4"><v-autocomplete v-model="form.animalTraits.difficulty_level_id" :items="difficultyLevels" item-title="name" item-value="id" label="Сложность"/></v-col>

            <!-- Размеры -->
            <v-col cols="3"><v-text-field v-model.number="form.animalTraits.size_min_cm" label="Размер мин (см)"/></v-col>
            <v-col cols="3"><v-text-field v-model.number="form.animalTraits.size_max_cm" label="Размер макс (см)"/></v-col>
            <v-col cols="3"><v-text-field v-model.number="form.animalTraits.weight_min_kg" label="Вес мин (кг)"/></v-col>
            <v-col cols="3"><v-text-field v-model.number="form.animalTraits.weight_max_kg" label="Вес макс (кг)"/></v-col>

            <!-- Жизненный цикл -->
            <v-col cols="4"><v-text-field v-model.number="form.animalTraits.lifespan_min_years" label="Жизнь мин (лет)"/></v-col>
            <v-col cols="4"><v-text-field v-model.number="form.animalTraits.lifespan_max_years" label="Жизнь макс (лет)"/></v-col>
            <v-col cols="4"><v-text-field v-model.number="form.animalTraits.gestation_incubation_days" label="Беременность / инкубация (дней)"/></v-col>

            <!-- Прочее -->
            <v-col cols="6"><v-text-field v-model="form.animalTraits.social_structure" label="Социальная структура"/></v-col>
            <v-col cols="3"><v-checkbox v-model="form.animalTraits.is_domesticated" label="Одомашнено"/></v-col>
            <v-col cols="3"><v-text-field v-model.number="form.animalTraits.popularity_score" label="Популярность"/></v-col>

            <v-col cols="12"><v-textarea v-model="form.animalTraits.behavior_description" label="Описание поведения"/></v-col>
            <v-col cols="12"><v-textarea v-model="form.animalTraits.description" label="Доп. описание"/></v-col>
          </v-row>
        </template>

        <!-- ================= РАСТЕНИЯ / ГРИБЫ ================= -->
        <template v-if="isPlant">
          <h3 class="mt-6">Характеристики растения / гриба</h3>
          <v-row>
            <!-- FK -->
            <v-col cols="4"><v-autocomplete v-model="form.plantTraits.habitat_type_id" :items="habitatTypes" item-title="name" item-value="id" label="Среда"/></v-col>
            <v-col cols="4"><v-autocomplete v-model="form.plantTraits.climate_zone_id" :items="climateZones" item-title="name" item-value="id" label="Климат"/></v-col>
            <v-col cols="4"><v-autocomplete v-model="form.plantTraits.difficulty_level_id" :items="difficultyLevels" item-title="name" item-value="id" label="Сложность"/></v-col>

            <!-- Размеры -->
            <v-col cols="3"><v-text-field v-model.number="form.plantTraits.height_min_cm" label="Высота мин (см)"/></v-col>
            <v-col cols="3"><v-text-field v-model.number="form.plantTraits.height_max_cm" label="Высота макс (см)"/></v-col>
            <v-col cols="3"><v-text-field v-model.number="form.plantTraits.spread_min_cm" label="Диаметр мин (см)"/></v-col>
            <v-col cols="3"><v-text-field v-model.number="form.plantTraits.spread_max_cm" label="Диаметр макс (см)"/></v-col>

            <!-- Цвета -->
            <v-col cols="4"><v-text-field v-model="form.plantTraits.leaf_color" label="Цвет листвы"/></v-col>
            <v-col cols="4"><v-text-field v-model="form.plantTraits.flower_color" label="Цвет цветков"/></v-col>
            <v-col cols="4"><v-text-field v-model="form.plantTraits.fruit_color" label="Цвет плодов"/></v-col>

            <!-- Цветение -->
            <v-col cols="4"><v-text-field v-model="form.plantTraits.flowering_period" label="Период цветения (месяц)"/></v-col>
            <v-col cols="4"><v-text-field v-model="form.plantTraits.flowering_frequency" label="Частота цветения"/></v-col>
            <v-col cols="4"><v-text-field v-model="form.plantTraits.flowering_season" label="Сезон цветения"/></v-col>

            <!-- Условия -->
            <v-col cols="4"><v-text-field v-model="form.plantTraits.soil_preference" label="Почва"/></v-col>
            <v-col cols="4"><v-text-field v-model="form.plantTraits.water_needs" label="Потребность в воде (рекомендуемое в литрах)"/></v-col>
            <v-col cols="4"><v-text-field v-model="form.plantTraits.sunlight_needs" label="Освещение (рекомендуемое в люксах)"/></v-col>

            <!-- Жизненный цикл -->
            <v-col cols="4"><v-text-field v-model.number="form.plantTraits.lifespan_min_years" label="Жизнь мин (лет)"/></v-col>
            <v-col cols="4"><v-text-field v-model.number="form.plantTraits.lifespan_max_years" label="Жизнь макс (лет)"/></v-col>
            <v-col cols="4"><v-checkbox v-model="form.plantTraits.is_domesticated" label="Одомашнено"/></v-col>

            <v-col cols="12"><v-textarea v-model="form.plantTraits.description" label="Описание"/></v-col>
          </v-row>
        </template>
      </v-card-text>

      <v-card-actions class="justify-end">
        <v-btn @click="model=false">Отмена</v-btn>
        <v-btn color="primary" @click="save">Сохранить</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { api } from '@/api/Axios'
import { useOrganismDictionaries } from '@/stores/organismDictionaries'

const props = defineProps({ modelValue: Boolean, organismItem: Object })
const emit = defineEmits(['update:modelValue', 'saved'])

const dict = useOrganismDictionaries()
const model = computed({ get: () => props.modelValue, set: v => emit('update:modelValue', v) })

const emptyAnimal = {
  animal_diet_type_id: null,
  activity_pattern_id: null,
  reproduction_type_id: null,
  habitat_type_id: null,
  climate_zone_id: null,
  difficulty_level_id: null,
  size_min_cm: null,
  size_max_cm: null,
  weight_min_kg: null,
  weight_max_kg: null,
  lifespan_min_years: null,
  lifespan_max_years: null,
  gestation_incubation_days: null,
  social_structure: null,
  is_domesticated: false,
  popularity_score: 0,
  behavior_description: null,
  description: null
}

const emptyPlant = {
  habitat_type_id: null,
  climate_zone_id: null,
  difficulty_level_id: null,
  height_min_cm: null,
  height_max_cm: null,
  spread_min_cm: null,
  spread_max_cm: null,
  leaf_color: null,
  flower_color: null,
  fruit_color: null,
  flowering_period: null,
  flowering_frequency: null,
  flowering_season: null,
  soil_preference: null,
  water_needs: null,
  sunlight_needs: null,
  lifespan_min_years: null,
  lifespan_max_years: null,
  is_domesticated: false,
  description: null
}

const form = ref({ description: '', subspecies_id: null, animalTraits: { ...emptyAnimal }, plantTraits: { ...emptyPlant } })

const selectedKingdom = ref(null)
const selectedClass = ref(null)
const selectedFamily = ref(null)
const selectedGenus = ref(null)
const selectedSpecies = ref(null)

const kingdoms = computed(() => dict.kingdoms)
const classes = computed(() => dict.classes)
const families = computed(() => dict.families)
const genera = computed(() => dict.genera)
const species = computed(() => dict.species)
const subspecies = computed(() => dict.subspecies)

const dietTypes = computed(() => dict.dietTypes)
const habitatTypes = computed(() => dict.habitatTypes)
const climateZones = computed(() => dict.climateZones)
const activityPatterns = computed(() => dict.activityPatterns)
const reproductionTypes = computed(() => dict.reproductionTypes)
const difficultyLevels = computed(() => dict.difficultyLevels)

const filteredClasses = computed(() => classes.value.filter(c => c.kingdom_id === selectedKingdom.value))
const filteredFamilies = computed(() => families.value.filter(f => f.class_id === selectedClass.value))
const filteredGenera = computed(() => genera.value.filter(g => g.family_id === selectedFamily.value))
const filteredSpecies = computed(() => species.value.filter(s => s.genus_id === selectedGenus.value))
const filteredSubspecies = computed(() => subspecies.value.filter(s => s.species_id === selectedSpecies.value))

const isAnimal = computed(() => kingdoms.value.find(k => k.id === selectedKingdom.value)?.name?.toLowerCase() === 'животные')
const isPlant = computed(() => {
  const n = kingdoms.value.find(k => k.id === selectedKingdom.value)?.name?.toLowerCase()
  return n === 'растения' || n === 'грибы'
})

function restoreForm(val) {
  if (!val) {
    form.value = { description: '', subspecies_id: null, animalTraits: { ...emptyAnimal }, plantTraits: { ...emptyPlant } }
    selectedKingdom.value = selectedClass.value = selectedFamily.value = selectedGenus.value = selectedSpecies.value = null
    return
  }
  form.value.description = val.description ?? ''
  form.value.subspecies_id = val.subspecies_id ?? null
  form.value.animalTraits = { ...emptyAnimal, ...val.animalTraits }
  form.value.plantTraits = { ...emptyPlant, ...val.plantTraits }

  if (val.kingdom) selectedKingdom.value = kingdoms.value.find(k => k.name === val.kingdom)?.id || null
  if (val.class) selectedClass.value = classes.value.find(c => c.name === val.class)?.id || null
  if (val.family) selectedFamily.value = families.value.find(f => f.name === val.family)?.id || null
  if (val.genus) selectedGenus.value = genera.value.find(g => g.name === val.genus)?.id || null
  if (val.common_name) {
    const sp = species.value.find(s => s.name === val.common_name)
    selectedSpecies.value = sp?.id || null
    if (sp?.id && val.subspecies) form.value.subspecies_id = subspecies.value.find(s => s.species_id === sp.id && s.name === val.subspecies)?.id || null
  }
}

watch(selectedClass, v => { const c = classes.value.find(x => x.id === v); if(c) selectedKingdom.value = c.kingdom_id })
watch(selectedFamily, v => { const f = families.value.find(x => x.id === v); if(f) selectedClass.value = f.class_id })
watch(selectedGenus, v => { const g = genera.value.find(x => x.id === v); if(g) selectedFamily.value = g.family_id })
watch(selectedSpecies, v => { const s = species.value.find(x => x.id === v); if(s) selectedGenus.value = s.genus_id })

watch(() => [dict.loaded, props.organismItem], ([loaded, item]) => { if(!loaded) return; restoreForm(item) }, { immediate: true })

onMounted(() => { dict.loadAll() })

function sanitizeTraits(traits) {
  if(!traits) return null
  const copy = { ...traits }
  Object.keys(copy).forEach(k => {
    if(copy[k] === '' || copy[k] === undefined) copy[k] = null
    if(typeof copy[k] === 'number' && isNaN(copy[k])) copy[k] = null
  })
  return copy
}

const save = async () => {
  const payload = {
    description: form.value.description || null,
    subspecies_id: form.value.subspecies_id || null,
    animalTraits: isAnimal.value ? sanitizeTraits(form.value.animalTraits) : null,
    plantTraits: isPlant.value ? sanitizeTraits(form.value.plantTraits) : null
  }

  function toMySQLDatetime(date) {
    if (!date) return null
    return new Date(date).toISOString().slice(0, 19).replace('T', ' ')
  }

  if (payload.animalTraits) {
    payload.animalTraits.created_at = toMySQLDatetime(payload.animalTraits.created_at)
    payload.animalTraits.updated_at = toMySQLDatetime(payload.animalTraits.updated_at)
  }

  if (payload.plantTraits) {
    payload.plantTraits.created_at = toMySQLDatetime(payload.plantTraits.created_at)
    payload.plantTraits.updated_at = toMySQLDatetime(payload.plantTraits.updated_at)
  }

  if (props.organismItem?.id) {
    await api.put(`/organisms/${props.organismItem.id}`, payload)
  } else {
    await api.post('/organisms', payload)
  }

  emit('saved')
  model.value = false
}
</script>
