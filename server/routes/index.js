import express from 'express'
import usersRouter from './users.js'
import rolesRouter from './roles.js'
import organismsRouter from './organisms.js'
import organismClassesRouter from './organism_classes.js'
import devicesRouter from './devices.js'
import locationsRouter from './locations.js'
import locationTypesRouter from './location_types.js'
import notificationsRouter from './notifications.js'
import mqttRouter from "./mqtt.js"
import authRouter from './auth.js'
import deviceMetricsRouter from './device_metrics.js'
import deviceStatusesRouter from './device_statuses.js'
import familiesRouter from './families.js'
import generaRouter from './genera.js'
import kingdomsRouter from './kingdoms.js'
import speciesRouter from './species.js'
import subspeciesRouter from './subspecies.js'
import positionsRouter from './positions.js'
import smartDeviceTypesRouter from './smart_device_types.js'
import communicationProtocolsRouter from './communication_protocols.js'
import smartDeviceControlledParametersRouter from './smart_device_controlled_parameters.js'
import smartDeviceMeasuredParametersRouter from './smart_device_measured_parameters.js'
import smartDeviceTypeProtocolsRouter from './smart_device_type_protocols.js'
import deviceParametersRouter from "./device_parameters.js"
import locationCoordinateTypes from './coordinateSystems.js'
import deviceParameterState from "./deviceParameterState.js"

const router = express.Router()

router.use('/auth', authRouter)
router.use('/users', usersRouter)
router.use('/roles', rolesRouter)
router.use('/positions', positionsRouter)


router.use('/location/types', locationTypesRouter)
router.use('/location/coordinates', locationCoordinateTypes)
router.use('/locations', locationsRouter)

router.use('/notifications', notificationsRouter)

router.use('/mqtt', mqttRouter)

router.use('/devices/metrics', deviceMetricsRouter)
router.use('/devices/statuses', deviceStatusesRouter)
router.use('/devices/types', smartDeviceTypesRouter)
router.use('/devices/communicationProtocols', communicationProtocolsRouter)
router.use('/devices/controlledParameters/values', deviceParameterState)
router.use('/devices/controlledParameters', smartDeviceControlledParametersRouter)
router.use('/devices/measuredParameters', smartDeviceMeasuredParametersRouter)
router.use('/devices/typeProtocols', smartDeviceTypeProtocolsRouter)
router.use('/devices/parameters',deviceParametersRouter)
router.use('/devices', devicesRouter)

router.use('/organisms/families', familiesRouter)
router.use('/organisms/genera', generaRouter)
router.use('/organisms/kingdoms', kingdomsRouter)
router.use('/organisms/species', speciesRouter)
router.use('/organisms/subspecies', subspeciesRouter)
router.use('/organisms/classes', organismClassesRouter)
router.use('/organisms', organismsRouter)

export default router
