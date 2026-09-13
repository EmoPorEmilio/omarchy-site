import {
  Color,
  DirectionalLight,
  FogExp2,
  Group,
  HemisphereLight,
  InstancedMesh,
  MeshBasicNodeMaterial,
  MeshStandardNodeMaterial,
  Object3D,
  PointLight,
  WebGPURenderer,
} from 'three/webgpu'

import type { BeaconFloorEffects } from './beacon-effects'
import type { PortalState } from './portal-controller'
import { PORTAL_CENTER } from './world-layout'
import { BRAND_COLORS } from './world-materials'

export type WorldPhase = 'bleak' | 'threshold' | 'quattro'
export type WorldVisibility = 'off' | 'preview' | 'full'

interface BleakWorldRuntime {
  beaconFloorEffects: BeaconFloorEffects
  beaconHousingMaterial: MeshStandardNodeMaterial
  beaconLights: PointLight[]
  beaconMaterial: MeshStandardNodeMaterial
  networkMaterial: MeshBasicNodeMaterial
  networkMesh: InstancedMesh
  root: Group
}

interface QuattroWorldRuntime {
  fullMeshes: Object3D[]
  landmarkLight: PointLight
  previewMeshes: Object3D[]
  roadLight: PointLight
  root: Group
  sunsetLight: PointLight
}

interface SharedLightRig {
  ambient: HemisphereLight
  fill: DirectionalLight
  floor: PointLight
  key: DirectionalLight
  portal: PointLight
  rim: DirectionalLight
}

interface WorldDirectorOptions {
  bleak: BleakWorldRuntime
  clayReview?: boolean
  forcedPhase?: Exclude<WorldPhase, 'threshold'>
  fog: FogExp2
  lights: SharedLightRig
  quattro?: QuattroWorldRuntime
  renderer: WebGPURenderer
}

function clamp01(value: number) {
  return Math.max(0, Math.min(1, value))
}

function smoothstep(value: number) {
  const clamped = clamp01(value)
  return clamped * clamped * (3 - 2 * clamped)
}

function easeOutCubic(value: number) {
  return 1 - (1 - value) ** 3
}

export class WorldDirector {
  private readonly activeColor = new Color(BRAND_COLORS.green)
  private readonly bleak: BleakWorldRuntime
  private readonly clayReview: boolean
  private readonly lights: SharedLightRig
  private readonly quattro?: QuattroWorldRuntime
  private readonly fog: FogExp2
  private readonly forcedPhase?: Exclude<WorldPhase, 'threshold'>
  private readonly renderer: WebGPURenderer
  private readonly loadingColor = new Color(BRAND_COLORS.blue)
  private readonly settledColor = new Color()
  private readonly stateBeaconColor = new Color()
  private currentPhase: WorldPhase = 'bleak'
  private bleakVisibility: WorldVisibility = 'full'
  private quattroVisibility: WorldVisibility = 'off'
  private transitionProgress = 0

  constructor({
    bleak,
    clayReview = false,
    forcedPhase,
    fog,
    lights,
    quattro,
    renderer,
  }: WorldDirectorOptions) {
    this.bleak = bleak
    this.clayReview = clayReview
    this.lights = lights
    this.quattro = quattro
    this.fog = fog
    this.forcedPhase = forcedPhase
    this.renderer = renderer

    if (forcedPhase === 'quattro' && quattro) {
      this.currentPhase = 'quattro'
      this.bleakVisibility = 'off'
      this.quattroVisibility = 'full'
    }

    this.bleak.networkMesh.visible = false
    this.applyVisibility()
  }

  get phase() {
    return this.currentPhase
  }

  get visibility() {
    return this.currentPhase === 'quattro'
      ? this.quattroVisibility
      : this.bleakVisibility
  }

  get bleakVisibilityLevel() {
    return this.bleakVisibility
  }

  get quattroVisibilityLevel() {
    return this.quattroVisibility
  }

  get thresholdProgress() {
    return this.transitionProgress
  }

  sync(state: PortalState, progress: number, cameraZ: number) {
    this.updatePhase(state, cameraZ)
    this.applyVisibility()
    this.applyBleakMaterials(state, progress)
    if (this.currentPhase === 'threshold') {
      this.applyThresholdLighting(state, progress, this.transitionProgress)
    } else if (this.currentPhase === 'quattro') {
      this.applyQuattroLighting()
    } else {
      this.applyBleakLighting(state, progress)
    }
  }

  applyIdle(now: number) {
    if (this.clayReview) return
    if (this.currentPhase === 'bleak') {
      this.bleak.beaconMaterial.emissiveIntensity =
        0.34 + Math.sin(now * 0.00056 + 1.7) * 0.025
      return
    }
    if (this.currentPhase === 'quattro' && this.quattro) {
      this.quattro.roadLight.intensity =
        9 + Math.sin(now * 0.00072 + 1.2) * 0.45
    }
  }

  private applyVisibility() {
    this.bleak.root.visible = this.bleakVisibility !== 'off'
    if (this.quattro) {
      this.quattro.root.visible = this.quattroVisibility !== 'off'
      for (const object of this.quattro.fullMeshes) {
        object.visible = this.quattroVisibility === 'full'
      }
      if (this.quattroVisibility === 'preview') {
        for (const object of this.quattro.previewMeshes) object.visible = true
      }
    }
  }

  private updatePhase(state: PortalState, cameraZ: number) {
    if (this.forcedPhase) return

    if (state === 'PortalOut' || state === 'Revealing' || state === 'Landing') {
      this.currentPhase = 'quattro'
      this.bleakVisibility = 'off'
      this.quattroVisibility = 'full'
      this.transitionProgress = 1
      return
    }

    if (state === 'Entering') {
      const signedDistance = cameraZ - PORTAL_CENTER.z
      this.transitionProgress = smoothstep((1.05 - signedDistance) / 2.45)

      if (signedDistance > 1.05) {
        this.currentPhase = 'bleak'
        this.bleakVisibility = 'full'
        this.quattroVisibility = 'preview'
      } else if (signedDistance > 0.55) {
        this.currentPhase = 'threshold'
        this.bleakVisibility = 'full'
        this.quattroVisibility = 'preview'
      } else if (signedDistance > -0.15) {
        this.currentPhase = 'threshold'
        this.bleakVisibility = 'full'
        this.quattroVisibility = 'full'
      } else if (signedDistance > -0.45) {
        this.currentPhase = 'threshold'
        this.bleakVisibility = 'off'
        this.quattroVisibility = 'full'
      } else {
        this.currentPhase = 'quattro'
        this.bleakVisibility = 'off'
        this.quattroVisibility = 'full'
      }
      return
    }

    this.currentPhase = 'bleak'
    this.bleakVisibility = 'full'
    this.quattroVisibility =
      state === 'Ready' || state === 'Connected' ? 'preview' : 'off'
    this.transitionProgress = 0
  }

  private applyThresholdLighting(
    state: PortalState,
    progress: number,
    blend: number,
  ) {
    this.applyBleakLighting(state, progress)
    if (!this.quattro || this.clayReview) return
    const { ambient, fill, floor, key, portal, rim } = this.lights
    const amount = smoothstep(blend)

    this.fog.color.lerp(this.settledColor.set('#080416'), amount)
    this.fog.density = 0.0145 + (0.0095 - 0.0145) * amount
    this.renderer.toneMappingExposure = 1.12 + (1.16 - 1.12) * amount
    ambient.color.lerp(this.settledColor.set('#45477e'), amount)
    ambient.groundColor.lerp(this.settledColor.set('#090315'), amount)
    ambient.intensity = 1.62 + (1.32 - 1.62) * amount
    key.color.lerp(this.settledColor.set('#ff7448'), amount)
    key.intensity = 2.95 + (2.45 - 2.95) * amount
    fill.color.lerp(this.settledColor.set('#4147aa'), amount)
    fill.intensity = 0.9 + (1.08 - 0.9) * amount
    rim.color.lerp(this.settledColor.set('#ff3aae'), amount)
    rim.intensity = 0.48 + (1.9 - 0.48) * amount
    floor.color.lerp(this.settledColor.set('#ff3aae'), amount)
    floor.intensity = 2.3 + (2.8 - 2.3) * amount
    portal.intensity *= 1 - amount * 0.42
    for (const light of this.bleak.beaconLights) {
      light.intensity *= 1 - amount
    }
    this.quattro.sunsetLight.intensity = 15 * amount
    this.quattro.roadLight.intensity = 9 * amount
    this.quattro.landmarkLight.intensity = 4.4 * amount
  }

  private applyQuattroLighting() {
    if (!this.quattro) return
    const { ambient, fill, floor, key, portal, rim } = this.lights

    this.fog.color.set(this.clayReview ? '#05070b' : '#080416')
    this.fog.density = 0.0095
    this.renderer.toneMappingExposure = this.clayReview ? 1.08 : 1.16
    this.renderer.setClearColor(this.clayReview ? '#02040a' : '#070311', 0)

    if (this.clayReview) {
      ambient.color.set('#d8dee9')
      ambient.groundColor.set('#111827')
      ambient.intensity = 1.18
      key.color.set('#f0f3f8')
      key.position.set(4, 13, 6)
      key.intensity = 2.5
      fill.color.set('#aab3c2')
      fill.position.set(-9, 4, -18)
      fill.intensity = 1.1
      rim.color.set('#9ca8b8')
      rim.position.set(11, 3, -26)
      rim.intensity = 1.05
      floor.intensity = 0
      portal.intensity = 0
      this.quattro.sunsetLight.intensity = 0
      this.quattro.roadLight.intensity = 0
      this.quattro.landmarkLight.intensity = 0
      return
    }

    ambient.color.set('#45477e')
    ambient.groundColor.set('#090315')
    ambient.intensity = 1.32
    key.color.set('#ff7448')
    key.position.set(-5, 11, -34)
    key.intensity = 2.45
    fill.color.set('#4147aa')
    fill.position.set(10, 5, -9)
    fill.intensity = 1.08
    rim.color.set('#ff3aae')
    rim.position.set(12, 4, -24)
    rim.intensity = 1.9
    floor.color.set('#ff3aae')
    floor.position.set(2.4, -0.2, -14.5)
    floor.intensity = 2.8
    portal.intensity = 0
    for (const light of this.bleak.beaconLights) light.intensity = 0
    this.bleak.beaconFloorEffects.set(BRAND_COLORS.green, 0)
    this.quattro.sunsetLight.intensity = 15
    this.quattro.roadLight.intensity = 9
    this.quattro.landmarkLight.intensity = 4.4
  }

  private applyBleakMaterials(state: PortalState, progress: number) {
    const {
      beaconHousingMaterial,
      beaconMaterial,
      networkMaterial,
      networkMesh,
    } = this.bleak

    if (this.clayReview) {
      networkMesh.visible = false
      beaconMaterial.color.set('#939ca9')
      beaconMaterial.emissive.set(BRAND_COLORS.black)
      beaconMaterial.emissiveIntensity = 0
      beaconHousingMaterial.color.set('#7e8794')
      beaconHousingMaterial.emissive.set(BRAND_COLORS.black)
      beaconHousingMaterial.emissiveIntensity = 0
      return
    }

    networkMesh.visible =
      state === 'Ready' || state === 'Connected' || state === 'Entering'
    networkMaterial.color.set(
      state === 'Ready' ? BRAND_COLORS.green : '#3e7edb',
    )
    networkMaterial.opacity =
      state === 'Ready'
        ? 0.18
        : state === 'Connected'
          ? easeOutCubic(progress) * 0.62
          : state === 'Entering'
            ? Math.max(0, 0.62 * (1 - progress * 1.4))
            : 0

    if (state === 'Dormant' || state === 'Landing') {
      beaconMaterial.emissive.set(BRAND_COLORS.green)
      beaconMaterial.color.set('#789d57')
      beaconMaterial.emissiveIntensity = state === 'Dormant' ? 0.2 : 0.34
      beaconHousingMaterial.color.set('#718077')
      beaconHousingMaterial.emissive.set(BRAND_COLORS.green)
      beaconHousingMaterial.emissiveIntensity = state === 'Dormant' ? 0.06 : 0.14
    } else if (state === 'Loading') {
      beaconMaterial.emissive.set(BRAND_COLORS.blue)
      beaconMaterial.color.set('#4b698d')
      beaconMaterial.emissiveIntensity =
        0.34 + Math.sin(progress * Math.PI) * 0.16
      beaconHousingMaterial.color.set('#7189a9')
      beaconHousingMaterial.emissive.set(BRAND_COLORS.blue)
      beaconHousingMaterial.emissiveIntensity = 0.24
    } else if (state === 'Active') {
      beaconMaterial.emissive.set(BRAND_COLORS.green)
      beaconMaterial.color.set('#628b45')
      beaconMaterial.emissiveIntensity = 0.58
      beaconHousingMaterial.color.set('#789268')
      beaconHousingMaterial.emissive.set(BRAND_COLORS.green)
      beaconHousingMaterial.emissiveIntensity = 0.2
    } else if (state === 'Ready') {
      beaconMaterial.emissive.set(BRAND_COLORS.green)
      beaconMaterial.color.set('#628b45')
      beaconMaterial.emissiveIntensity = 0.46
      beaconHousingMaterial.color.set('#789268')
      beaconHousingMaterial.emissive.set(BRAND_COLORS.green)
      beaconHousingMaterial.emissiveIntensity = 0.17
    } else if (
      state === 'Connected' ||
      state === 'Entering' ||
      state === 'PortalOut'
    ) {
      beaconMaterial.emissive.set(BRAND_COLORS.blue)
      beaconMaterial.color.set('#4d75ad')
      beaconMaterial.emissiveIntensity = 0.72
      beaconHousingMaterial.color.set('#6686ae')
      beaconHousingMaterial.emissive.set(BRAND_COLORS.blue)
      beaconHousingMaterial.emissiveIntensity = 0.38
    } else if (state === 'Revealing') {
      const settle = smoothstep((progress - 0.78) / 0.2)
      const revealWarmth = smoothstep(progress / 0.28)
      beaconMaterial.emissive
        .copy(this.loadingColor)
        .lerp(this.activeColor, revealWarmth)
      beaconMaterial.color
        .set('#4d75ad')
        .lerp(this.activeColor, revealWarmth)
        .lerp(this.settledColor.set('#789d57'), settle)
      const revealBeaconIntensity = 0.72 + revealWarmth * 1.28
      beaconMaterial.emissiveIntensity =
        revealBeaconIntensity + (0.34 - revealBeaconIntensity) * settle
      beaconHousingMaterial.color
        .set('#6686ae')
        .lerp(this.activeColor, revealWarmth)
        .lerp(this.settledColor.set('#718077'), settle)
      beaconHousingMaterial.emissive
        .copy(this.loadingColor)
        .lerp(this.activeColor, revealWarmth)
        .lerp(this.activeColor, settle)
      const revealHousingIntensity = 0.38 - revealWarmth * 0.04
      beaconHousingMaterial.emissiveIntensity =
        revealHousingIntensity + (0.14 - revealHousingIntensity) * settle
    }
  }

  private applyBleakLighting(state: PortalState, progress: number) {
    const { ambient, fill, floor, key, portal, rim } = this.lights

    this.fog.color.set(BRAND_COLORS.black)
    this.fog.density = 0.0145
    this.renderer.toneMappingExposure = 1.12
    this.renderer.setClearColor(BRAND_COLORS.black, 0)
    ambient.color.set('#d0d7e8')
    ambient.groundColor.set(BRAND_COLORS.black)
    fill.color.set('#8092b7')
    fill.position.set(4, 2, 14)
    fill.intensity = 0.9
    if (this.quattro) {
      this.quattro.sunsetLight.intensity = 0
      this.quattro.roadLight.intensity = 0
      this.quattro.landmarkLight.intensity = 0
    }

    if (this.clayReview) {
      ambient.intensity = 1.08
      key.color.set('#f0f3f8')
      key.intensity = 2.35
      rim.color.set('#9ca8b8')
      rim.intensity = 1.15
      portal.color.set('#dce2ea')
      portal.intensity = 1.2
      floor.color.set('#b7c0cd')
      floor.intensity = 1.55
      for (const light of this.bleak.beaconLights) light.intensity = 0
      this.bleak.beaconFloorEffects.set('#a5aeba', 0)
      return
    }

    const blueState =
      state === 'Loading' ||
      state === 'Connected' ||
      state === 'Entering' ||
      state === 'PortalOut'
    const revealWarmth =
      state === 'Revealing'
        ? Math.min(1, progress / 0.28)
        : state === 'Landing'
          ? 1
          : 0
    const easedRevealWarmth = smoothstep(revealWarmth)
    const revealSettle =
      state === 'Revealing'
        ? smoothstep((progress - 0.78) / 0.2)
        : state === 'Landing'
          ? 1
          : 0
    const beaconIntensity =
      state === 'Dormant'
        ? 0.22
        : state === 'Landing'
          ? 1.15
          : state === 'Loading'
            ? 0.38
            : state === 'Active'
              ? 0.52
              : state === 'Connected' || state === 'Entering'
                ? 1.35 - (state === 'Entering' ? progress * 0.3 : 0)
                : state === 'Ready'
                  ? 0.56
                  : state === 'Revealing'
                    ? 1.05 + revealSettle * 0.1
                    : 1.05

    this.stateBeaconColor.set(
      blueState || state === 'Revealing'
        ? BRAND_COLORS.blue
        : BRAND_COLORS.green,
    )
    if (state === 'Revealing') {
      this.stateBeaconColor.lerp(rim.color, easedRevealWarmth)
    }
    for (const light of this.bleak.beaconLights) {
      light.color.copy(this.stateBeaconColor)
      light.intensity = beaconIntensity
    }
    this.bleak.beaconFloorEffects.set(
      `#${this.stateBeaconColor.getHexString()}`,
      state === 'Dormant'
        ? 0.035
        : state === 'Loading'
          ? 0.14
          : state === 'Connected'
            ? 0.24
            : state === 'Entering'
              ? Math.max(0.04, 0.24 * (1 - progress * 0.72))
              : state === 'Landing'
                ? 0.1
                : state === 'Revealing'
                  ? 0.115 - revealSettle * 0.015
                  : 0.115,
    )

    const reverseLightProgress =
      state === 'PortalOut'
        ? 1
        : state === 'Revealing'
          ? Math.max(0, 1 - progress / 0.28)
          : 0
    const reverseLight = smoothstep(reverseLightProgress)
    floor.position.set(
      PORTAL_CENTER.x - 1.4 + reverseLight * 1.55,
      -1.15 + reverseLight * 0.6,
      3.2 - reverseLight * 6.3,
    )

    if (state === 'Loading' || state === 'Connected' || state === 'PortalOut') {
      portal.color.set(
        state === 'Loading' ? BRAND_COLORS.blue : BRAND_COLORS.green,
      )
      portal.position.set(
        PORTAL_CENTER.x,
        state === 'Loading'
          ? -1.02
          : state === 'Connected'
            ? -0.64
            : -0.45,
        state === 'Loading'
          ? PORTAL_CENTER.z + 0.82
          : state === 'Connected'
            ? PORTAL_CENTER.z + 0.9
            : PORTAL_CENTER.z - 2.35,
      )
      portal.intensity = state === 'Loading' ? 4.1 : 2.2
      floor.intensity =
        state === 'Loading' ? 2.7 : state === 'Connected' ? 2.8 : 3.45
    } else if (state === 'Revealing') {
      const settle = smoothstep((progress - 0.78) / 0.2)
      portal.color.set(BRAND_COLORS.green)
      portal.position.set(
        PORTAL_CENTER.x,
        -0.45 + (PORTAL_CENTER.y + 0.6) * (1 - reverseLight),
        PORTAL_CENTER.z - 2.35 + 3.85 * (1 - reverseLight),
      )
      portal.intensity = 3.8 - settle * 2.98
      floor.intensity = 3.1 - settle * 0.85
    } else if (
      state === 'Active' ||
      state === 'Ready' ||
      state === 'Entering'
    ) {
      const enteringProgress = state === 'Entering' ? progress : 0
      const thresholdPulse = Math.sin(enteringProgress * Math.PI)
      portal.color.set(BRAND_COLORS.green)
      portal.position.set(
        PORTAL_CENTER.x,
        state === 'Entering'
          ? -0.64 + enteringProgress * (PORTAL_CENTER.y + 0.79)
          : 0.76,
        PORTAL_CENTER.z +
          (state === 'Entering' ? 0.9 + enteringProgress * 0.6 : 1.05),
      )
      portal.intensity =
        state === 'Active'
          ? 3.05
          : state === 'Ready'
            ? 2.45
            : 2.2 + thresholdPulse * 1.8
      floor.intensity =
        state === 'Ready'
          ? 2.15
          : state === 'Entering'
            ? 2.8 - enteringProgress * 0.5
            : 1.85
    } else {
      portal.color.set(BRAND_COLORS.green)
      portal.position.set(
        PORTAL_CENTER.x,
        PORTAL_CENTER.y + 0.15,
        PORTAL_CENTER.z + 1.5,
      )
      portal.intensity = state === 'Dormant' ? 0.34 : 0.82
      floor.intensity = state === 'Dormant' ? 1.45 : 2.25
    }
  }
}
