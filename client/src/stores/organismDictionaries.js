import { defineStore } from 'pinia'
import { api } from '@/api/Axios'

export const useOrganismDictionaries = defineStore('organismDict', {
    state: () => ({
        loaded: false,

        kingdoms: [],
        classes: [],
        families: [],
        genera: [],
        species: [],
        subspecies: [],

        dietTypes: [],
        habitatTypes: [],
        climateZones: [],
        activityPatterns: [],
        reproductionTypes: [],
        difficultyLevels: []
    }),

    actions: {
        async loadAll () {
            if (this.loaded) return

            const [
                k, c, f, g, s, ss,
                diet, hab, clim, act, rep, diff
            ] = await Promise.all([
                api.get('/organisms/kingdoms'),
                api.get('/organisms/classes'),
                api.get('/organisms/families'),
                api.get('/organisms/genera'),
                api.get('/organisms/species'),
                api.get('/organisms/subspecies'),

                api.get('/organisms/diet_types'),
                api.get('/organisms/habitat_types'),
                api.get('/organisms/climate_zones'),
                api.get('/organisms/activity_patterns'),
                api.get('/organisms/reproduction_types'),
                api.get('/organisms/difficulty_levels')
            ])

            this.kingdoms = k.data.map(i => ({ id: i.id, name: i.name }))
            this.classes = c.data.map(i => ({ id: i.id, name: i.name, kingdom_id: i.kingdom_id }))
            this.families = f.data.map(i => ({ id: i.id, name: i.name, class_id: i.class_id }))
            this.genera = g.data.map(i => ({ id: i.id, name: i.name, family_id: i.family_id }))
            this.species = s.data.map(i => ({ id: i.id, name: i.common_name, genus_id: i.genus_id }))
            this.subspecies = ss.data.map(i => ({ id: i.id, name: i.name, species_id: i.species_id }))

            this.dietTypes = diet.data.map(i => ({ id: i.id, name: i.diet_name }))
            this.habitatTypes = hab.data.map(i => ({ id: i.id, name: i.habitat_name }))
            this.climateZones = clim.data.map(i => ({ id: i.id, name: i.zone_name }))
            this.activityPatterns = act.data.map(i => ({ id: i.id, name: i.pattern_name }))
            this.reproductionTypes = rep.data.map(i => ({ id: i.id, name: i.reproduction_name }))
            this.difficultyLevels = diff.data.map(i => ({ id: i.id, name: i.level_name }))

            this.loaded = true
        }
    }
})
