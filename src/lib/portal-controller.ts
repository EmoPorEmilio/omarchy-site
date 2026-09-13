import {
  Color,
  DynamicDrawUsage,
  InstancedMesh,
  Matrix4,
  MeshStandardNodeMaterial,
  PerspectiveCamera,
  Quaternion,
  Vector3,
} from "three/webgpu";

import type { PortalEffects } from "./portal-effects";
import type { VoxelBatchSource } from "./voxel-batch";
import type { CameraPose } from "./world-layout";
import { PORTAL_CENTER } from "./world-layout";
import { BRAND_COLORS } from "./world-materials";

export const PORTAL_TIMING = {
  active: 900,
  connected: 1050,
  crossing: 3200,
  dormant: 950,
  loading: 1900,
  portalOut: 700,
  ready: 900,
  reveal: 8600,
} as const;

export const PORTAL_TOTAL_DURATION = Object.values(PORTAL_TIMING).reduce(
  (total, duration) => total + duration,
  0,
);

export type PortalState =
  | "Dormant"
  | "Loading"
  | "Active"
  | "Ready"
  | "Connected"
  | "Entering"
  | "PortalOut"
  | "Revealing"
  | "Landing";

const PORTAL_OUT_POSE: CameraPose = {
  fov: 42,
  position: { x: 4.8, y: 4.6, z: -5.8 },
  target: { x: 2.6, y: -0.65, z: -18.4 },
};

const THRESHOLD_CLEAR_POSE: CameraPose = {
  fov: 40,
  position: { x: PORTAL_CENTER.x, y: 2.45, z: -2.35 },
  target: { x: 2.8, y: -0.25, z: -18 },
};

const CROSSING_POSES: readonly CameraPose[] = [
  {
    fov: 33.5,
    position: { x: 10.8, y: 7.1, z: 20.2 },
    target: { x: 2.5, y: -0.15, z: 0.1 },
  },
  {
    fov: 34.5,
    position: { x: 6.2, y: 3.9, z: 10.5 },
    target: { x: PORTAL_CENTER.x - 0.12, y: 1.58, z: 0.05 },
  },
  {
    fov: 38,
    position: { x: PORTAL_CENTER.x + 0.08, y: 2.18, z: 4.2 },
    target: { x: PORTAL_CENTER.x, y: 2.04, z: -2.2 },
  },
  {
    fov: 41,
    position: { x: PORTAL_CENTER.x, y: 2.1, z: 0.78 },
    target: { x: 3.1, y: 0.35, z: -10.8 },
  },
  THRESHOLD_CLEAR_POSE,
];

const CROSSING_STOPS = [0, 0.16, 0.4, 0.61, 0.79, 1] as const;

const REVEAL_POSES: readonly CameraPose[] = [
  PORTAL_OUT_POSE,
  {
    fov: 39,
    position: { x: 8.8, y: 6.1, z: -9.4 },
    target: { x: 2.35, y: -1, z: -20.2 },
  },
  {
    fov: 37,
    position: { x: 13.6, y: 7.25, z: -13.5 },
    target: { x: 2.15, y: -1.2, z: -21.2 },
  },
  {
    fov: 35.5,
    position: { x: 17.2, y: 8.1, z: -10.2 },
    target: { x: 1.8, y: -1.15, z: -21.8 },
  },
  {
    fov: 35,
    position: { x: 16.1, y: 8.2, z: -5.8 },
    target: { x: 0.65, y: -1.1, z: -22.8 },
  },
];

const REVEAL_STOPS = [0, 0.16, 0.38, 0.62, 0.82, 1] as const;

const STATE_QUERY_VALUES: Record<string, PortalState> = {
  active: "Active",
  connected: "Connected",
  dormant: "Dormant",
  entering: "Entering",
  landing: "Landing",
  loading: "Loading",
  portalout: "PortalOut",
  ready: "Ready",
  revealing: "Revealing",
};

function clamp01(value: number) {
  return Math.max(0, Math.min(1, value));
}

function easeInOutCubic(value: number) {
  return value < 0.5 ? 4 * value ** 3 : 1 - (-2 * value + 2) ** 3 / 2;
}

function smoothstep(value: number) {
  const clamped = clamp01(value);
  return clamped * clamped * (3 - 2 * clamped);
}

function smootherstep(value: number) {
  const clamped = clamp01(value);
  return clamped ** 3 * (clamped * (clamped * 6 - 15) + 10);
}

function catmullRom(p0: number, p1: number, p2: number, p3: number, progress: number) {
  const progressSquared = progress * progress;
  const progressCubed = progressSquared * progress;
  return (
    0.5 *
    (2 * p1 +
      (-p0 + p2) * progress +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * progressSquared +
      (-p0 + 3 * p1 - 3 * p2 + p3) * progressCubed)
  );
}

function hash(index: number, salt: number) {
  const value = Math.sin(index * 79.13 + salt * 131.7) * 43758.5453;
  return value - Math.floor(value);
}

export function getHeldPortalState(): PortalState | undefined {
  if (!import.meta.env.DEV) return undefined;
  const requestedState = new URLSearchParams(window.location.search).get("portalState");
  return requestedState ? STATE_QUERY_VALUES[requestedState.toLowerCase()] : undefined;
}

export function getHeldIntroProgress() {
  if (!import.meta.env.DEV) return undefined;
  const requestedValue = new URLSearchParams(window.location.search).get("introProgress");
  if (requestedValue === null || requestedValue.trim() === "") return undefined;
  const requestedProgress = Number(requestedValue);
  return Number.isFinite(requestedProgress) ? clamp01(requestedProgress) : undefined;
}

interface PortalControllerOptions {
  camera: PerspectiveCamera;
  cameraTarget: Vector3;
  clayReview?: boolean;
  effects: PortalEffects;
  heldState?: PortalState;
  material: MeshStandardNodeMaterial;
  mesh: InstancedMesh;
  source: VoxelBatchSource;
}

export class PortalController {
  private readonly activeColor = new Color(BRAND_COLORS.green);
  private readonly camera: PerspectiveCamera;
  private readonly cameraTarget: Vector3;
  private readonly clayColor = new Color("#a5aeba");
  private readonly clayReview: boolean;
  private readonly color = new Color();
  private readonly dormantColor = new Color(BRAND_COLORS.storm);
  private readonly effects: PortalEffects;
  private readonly loadingColor = new Color(BRAND_COLORS.blue);
  private readonly settledColor = new Color();
  private readonly material: MeshStandardNodeMaterial;
  private readonly matrix = new Matrix4();
  private readonly mesh: InstancedMesh;
  private readonly position = new Vector3();
  private readonly rotation = new Quaternion();
  private readonly scale = new Vector3();
  private readonly source: VoxelBatchSource;
  private readonly turquoiseColor = new Color(BRAND_COLORS.turquoise);
  private readonly whiteColor = new Color(BRAND_COLORS.white);
  private animationStartedAt = 0;
  private animating = false;
  private currentState: PortalState = "Dormant";
  private durationScale = 1;
  private held = false;
  private pausedAt = 0;
  private stateProgress = 0;
  private readonly landingPose: CameraPose = {
    fov: 33,
    position: { x: 0, y: 0, z: 0 },
    target: { x: 0, y: 0, z: 0 },
  };
  private readonly openingPose: CameraPose = {
    fov: 33,
    position: { x: 0, y: 0, z: 0 },
    target: { x: 0, y: 0, z: 0 },
  };
  private readonly crossingPoses: readonly CameraPose[] = [this.openingPose, ...CROSSING_POSES];
  private readonly revealPoses: readonly CameraPose[] = [...REVEAL_POSES, this.landingPose];

  constructor({
    camera,
    cameraTarget,
    clayReview = false,
    effects,
    heldState,
    material,
    mesh,
    source,
  }: PortalControllerOptions) {
    this.camera = camera;
    this.cameraTarget = cameraTarget;
    this.clayReview = clayReview;
    this.effects = effects;
    this.material = material;
    this.mesh = mesh;
    this.source = source;
    this.held = heldState !== undefined;

    this.mesh.instanceMatrix.setUsage(DynamicDrawUsage);

    if (heldState) {
      this.currentState = heldState;
      this.stateProgress =
        heldState === "Loading" || heldState === "Revealing"
          ? heldState === "Loading"
            ? 0.46
            : 0.52
          : heldState === "Entering"
            ? 0.58
            : 1;
      this.applyHeldCamera(heldState);
    }

    this.applyVisuals();
    this.mesh.instanceColor?.setUsage(DynamicDrawUsage);
  }

  get isAnimating() {
    return this.animating;
  }

  get state() {
    return this.currentState;
  }

  get progress() {
    return this.stateProgress;
  }

  get usesCinematicCamera() {
    return (
      this.currentState === "Entering" ||
      this.currentState === "PortalOut" ||
      this.currentState === "Revealing"
    );
  }

  startIntro(now: number, durationScale: number) {
    if (this.held) return;
    this.currentState = "Dormant";
    this.stateProgress = 0;
    this.animationStartedAt = now;
    this.durationScale = durationScale;
    this.pausedAt = 0;
    this.animating = true;
    this.applyVisuals();
  }

  holdCinematic(progress: number) {
    this.held = true;
    this.animating = false;
    this.applyTimelineElapsed(clamp01(progress) * PORTAL_TOTAL_DURATION);
  }

  skipToLanding() {
    this.currentState = "Landing";
    this.stateProgress = 1;
    this.animating = false;
    this.pausedAt = 0;
    this.applyLandingPose();
    this.applyVisuals();
  }

  pause(now: number) {
    if (this.animating && this.pausedAt === 0) this.pausedAt = now;
  }

  resume(now: number) {
    if (this.pausedAt === 0) return;
    this.animationStartedAt += now - this.pausedAt;
    this.pausedAt = 0;
  }

  applyIdle(now: number) {
    if (this.currentState !== "Landing" || this.clayReview) return;
    this.material.emissiveIntensity = 0.028 + Math.sin(now * 0.00072) * 0.004;
    this.effects.setIdle(now);
  }

  setLandingPose(pose: CameraPose) {
    this.landingPose.fov = pose.fov;
    this.landingPose.position.x = pose.position.x;
    this.landingPose.position.y = pose.position.y;
    this.landingPose.position.z = pose.position.z;
    this.landingPose.target.x = pose.target.x;
    this.landingPose.target.y = pose.target.y;
    this.landingPose.target.z = pose.target.z;

    if (this.currentState === "Landing") this.applyLandingPose();
    if (this.held) this.applyHeldCamera(this.currentState);
  }

  setOpeningPose(pose: CameraPose) {
    this.openingPose.fov = pose.fov;
    this.openingPose.position.x = pose.position.x;
    this.openingPose.position.y = pose.position.y;
    this.openingPose.position.z = pose.position.z;
    this.openingPose.target.x = pose.target.x;
    this.openingPose.target.y = pose.target.y;
    this.openingPose.target.z = pose.target.z;

    if (!this.usesCinematicCamera && this.currentState !== "Landing") {
      this.applyOpeningPose();
    }
    if (this.held) this.applyHeldCamera(this.currentState);
  }

  update(now: number) {
    if (!this.animating) return false;
    const elapsed = (now - this.animationStartedAt) / this.durationScale;
    this.applyTimelineElapsed(elapsed);

    if (elapsed >= PORTAL_TOTAL_DURATION) this.skipToLanding();
    return this.animating;
  }

  private applyTimelineElapsed(rawElapsed: number) {
    const elapsed = Math.max(0, rawElapsed);
    let cursor = 0;

    if (elapsed < cursor + PORTAL_TIMING.dormant) {
      this.applyTimelineState("Dormant", (elapsed - cursor) / PORTAL_TIMING.dormant);
      return;
    }
    cursor += PORTAL_TIMING.dormant;

    if (elapsed < cursor + PORTAL_TIMING.loading) {
      this.applyTimelineState("Loading", (elapsed - cursor) / PORTAL_TIMING.loading);
      return;
    }
    cursor += PORTAL_TIMING.loading;

    if (elapsed < cursor + PORTAL_TIMING.active) {
      this.applyTimelineState("Active", (elapsed - cursor) / PORTAL_TIMING.active);
      return;
    }
    cursor += PORTAL_TIMING.active;

    if (elapsed < cursor + PORTAL_TIMING.ready) {
      this.applyTimelineState("Ready", (elapsed - cursor) / PORTAL_TIMING.ready);
      return;
    }
    cursor += PORTAL_TIMING.ready;

    if (elapsed < cursor + PORTAL_TIMING.connected) {
      this.applyTimelineState("Connected", (elapsed - cursor) / PORTAL_TIMING.connected);
      return;
    }
    cursor += PORTAL_TIMING.connected;

    if (elapsed < cursor + PORTAL_TIMING.crossing) {
      this.currentState = "Entering";
      this.stateProgress = clamp01((elapsed - cursor) / PORTAL_TIMING.crossing);
      this.applyCrossingPose(this.stateProgress);
      this.applyVisuals();
      return;
    }
    cursor += PORTAL_TIMING.crossing;

    if (elapsed < cursor + PORTAL_TIMING.portalOut) {
      this.currentState = "PortalOut";
      this.stateProgress = clamp01((elapsed - cursor) / PORTAL_TIMING.portalOut);
      this.applyCameraPose(THRESHOLD_CLEAR_POSE, PORTAL_OUT_POSE, this.stateProgress);
      this.applyVisuals();
      return;
    }
    cursor += PORTAL_TIMING.portalOut;

    if (elapsed < cursor + PORTAL_TIMING.reveal) {
      this.currentState = "Revealing";
      this.stateProgress = clamp01((elapsed - cursor) / PORTAL_TIMING.reveal);
      this.applyRevealPose(this.stateProgress);
      this.applyVisuals();
      return;
    }

    this.currentState = "Landing";
    this.stateProgress = 1;
    this.applyLandingPose();
    this.applyVisuals();
  }

  private applyTimelineState(state: PortalState, progress: number) {
    this.currentState = state;
    this.stateProgress = clamp01(progress);
    this.applyVisuals();
  }

  private applyHeldCamera(state: PortalState) {
    if (state === "Entering") this.applyCrossingPose(this.stateProgress);
    else if (state === "PortalOut") {
      this.applyCameraPose(THRESHOLD_CLEAR_POSE, PORTAL_OUT_POSE, this.stateProgress);
    } else if (state === "Revealing") this.applyRevealPose(this.stateProgress);
    else if (state === "Landing") this.applyLandingPose();
    else this.applyOpeningPose();
  }

  private applyCameraPose(from: CameraPose, to: CameraPose, progress: number) {
    const eased = easeInOutCubic(clamp01(progress));
    this.camera.fov = from.fov + (to.fov - from.fov) * eased;
    this.camera.position.set(
      from.position.x + (to.position.x - from.position.x) * eased,
      from.position.y + (to.position.y - from.position.y) * eased,
      from.position.z + (to.position.z - from.position.z) * eased,
    );
    this.cameraTarget.set(
      from.target.x + (to.target.x - from.target.x) * eased,
      from.target.y + (to.target.y - from.target.y) * eased,
      from.target.z + (to.target.z - from.target.z) * eased,
    );
    this.camera.lookAt(this.cameraTarget);
    this.camera.updateProjectionMatrix();
  }

  private applyCrossingPose(progress: number) {
    this.applySplinePose(this.crossingPoses, smoothstep(progress), CROSSING_STOPS);
  }

  private applyLandingPose() {
    this.applyCameraPose(this.landingPose, this.landingPose, 1);
  }

  private applyOpeningPose() {
    this.applyCameraPose(this.openingPose, this.openingPose, 1);
  }

  private applyRevealPose(progress: number) {
    this.applySplinePose(this.revealPoses, smootherstep(progress), REVEAL_STOPS);
  }

  private applySplinePose(
    poses: readonly CameraPose[],
    progress: number,
    stops?: readonly number[],
  ) {
    const clampedProgress = clamp01(progress);
    let segment = 0;
    let localProgress = 0;

    if (stops && stops.length === poses.length) {
      segment = Math.min(
        poses.length - 2,
        Math.max(0, stops.findIndex((stop) => stop > clampedProgress) - 1),
      );
      if (clampedProgress >= stops[stops.length - 1]) segment = poses.length - 2;
      const segmentStart = stops[segment];
      const segmentEnd = stops[segment + 1];
      localProgress = (clampedProgress - segmentStart) / (segmentEnd - segmentStart);
    } else {
      const segmentProgress = clampedProgress * (poses.length - 1);
      segment = Math.min(poses.length - 2, Math.floor(segmentProgress));
      localProgress = segmentProgress - segment;
    }

    const from = poses[segment];
    const to = poses[segment + 1];
    const before = poses[Math.max(0, segment - 1)];
    const after = poses[Math.min(poses.length - 1, segment + 2)];

    this.camera.fov = catmullRom(before.fov, from.fov, to.fov, after.fov, localProgress);
    this.camera.position.set(
      catmullRom(
        before.position.x,
        from.position.x,
        to.position.x,
        after.position.x,
        localProgress,
      ),
      catmullRom(
        before.position.y,
        from.position.y,
        to.position.y,
        after.position.y,
        localProgress,
      ),
      catmullRom(
        before.position.z,
        from.position.z,
        to.position.z,
        after.position.z,
        localProgress,
      ),
    );
    this.cameraTarget.set(
      catmullRom(before.target.x, from.target.x, to.target.x, after.target.x, localProgress),
      catmullRom(before.target.y, from.target.y, to.target.y, after.target.y, localProgress),
      catmullRom(before.target.z, from.target.z, to.target.z, after.target.z, localProgress),
    );
    this.camera.lookAt(this.cameraTarget);
    this.camera.updateProjectionMatrix();
  }

  private applyPortalTransforms() {
    const positions = this.source.positions;
    const scales = this.source.scales;
    const isLoading = this.currentState === "Loading";
    const loadingScatter = isLoading ? Math.sin(this.stateProgress * Math.PI) : 0;
    const connectedLift =
      this.currentState === "Connected"
        ? smoothstep(this.stateProgress) * 0.82
        : this.currentState === "Entering" || this.currentState === "PortalOut"
          ? 0.82
          : this.currentState === "Revealing"
            ? 0.82 * (1 - smoothstep((this.stateProgress - 0.78) / 0.2))
            : 0;

    for (let index = 0; index < this.mesh.count; index += 1) {
      const offset = index * 3;
      const baseX = positions[offset];
      const baseY = positions[offset + 1];
      const baseZ = positions[offset + 2];
      const baseScaleX = scales?.[offset] ?? 1;
      const baseScaleY = scales?.[offset + 1] ?? 1;
      const baseScaleZ = scales?.[offset + 2] ?? 1;
      const verticalOrder = clamp01((baseY + 0.9) / 4.4);
      const loadingOrder = isLoading
        ? smoothstep((this.stateProgress * 1.3 - verticalOrder * 0.72) * 2.2)
        : 1;
      const unbuilt = 1 - loadingOrder;
      const assemblyDisplacement = loadingScatter * unbuilt;
      const loadingCompression = loadingScatter * (0.62 + unbuilt * 0.28);
      const lowerRelease = clamp01((0.28 - verticalOrder) / 0.28);
      const released = connectedLift > 0 && lowerRelease > 0 && hash(index, 7) > 0.72;
      const connectionScatter =
        released
          ? connectedLift * lowerRelease * (hash(index, 8) - 0.5) * 0.78
          : 0;
      const connectionTrail =
        released
          ? connectedLift * lowerRelease * (0.34 + hash(index, 9) * 0.72)
          : 0;

      this.position.set(
        baseX +
          (PORTAL_CENTER.x - baseX) * loadingCompression * 0.82 +
          (hash(index, 2) - 0.5) * assemblyDisplacement * 0.34 +
          connectionScatter,
        baseY +
          connectedLift -
          connectionTrail +
          assemblyDisplacement * (0.5 + hash(index, 3) * 4.8),
        baseZ +
          (PORTAL_CENTER.z - baseZ) * assemblyDisplacement * 0.64 +
          (hash(index, 4) - 0.5) * assemblyDisplacement * 0.28,
      );

      const loadingScale = isLoading ? 0.16 + loadingOrder * 0.84 : 1;
      this.scale.set(
        baseScaleX * loadingScale,
        baseScaleY * loadingScale,
        baseScaleZ * loadingScale,
      );
      this.matrix.compose(this.position, this.rotation, this.scale);
      this.mesh.setMatrixAt(index, this.matrix);
    }

    this.mesh.instanceMatrix.needsUpdate = true;
    this.effects.group.position.y = connectedLift;
  }

  private applyVisuals() {
    const state = this.currentState;
    const progress = this.stateProgress;

    this.applyPortalTransforms();
    this.mesh.visible = state !== "Landing";
    if (this.clayReview) {
      this.material.color.set(this.clayColor);
      this.material.emissive.set(BRAND_COLORS.black);
      this.material.emissiveIntensity = 0;
      this.effects.group.visible = false;

      for (let index = 0; index < this.mesh.count; index += 1) {
        this.mesh.setColorAt(index, this.whiteColor);
      }
      if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
      return;
    }

    this.effects.group.visible = state !== "Landing";

    if (state === "Dormant" || state === "Landing") {
      this.material.color.set(BRAND_COLORS.white);
      this.material.emissive.set(BRAND_COLORS.green);
      this.material.emissiveIntensity = state === "Dormant" ? 0.008 : 0.028;
      this.effects.setState(state === "Dormant" ? "dormant" : "landing");
    } else if (state === "Loading") {
      this.material.color.set(BRAND_COLORS.white);
      this.material.emissive.set(BRAND_COLORS.blue);
      this.material.emissiveIntensity = 0.18 + Math.sin(progress * Math.PI) * 0.32;
      this.effects.setState("loading", progress);
    } else if (state === "Active") {
      this.material.color.set(BRAND_COLORS.white);
      this.material.emissive.set(BRAND_COLORS.green);
      this.material.emissiveIntensity = 0.22;
      this.effects.setState("active");
    } else if (state === "Ready") {
      this.material.color.set(BRAND_COLORS.white);
      this.material.emissive.set(BRAND_COLORS.green);
      this.material.emissiveIntensity = 0.105;
      this.effects.setState("ready");
    } else if (state === "Connected") {
      this.material.color.set(BRAND_COLORS.white);
      this.material.emissive.set(BRAND_COLORS.green);
      this.material.emissiveIntensity = 0.12;
      this.effects.setState("connected");
    } else if (state === "Entering") {
      const thresholdPulse = Math.sin(smoothstep(progress) * Math.PI);
      this.material.color.set(BRAND_COLORS.white);
      this.material.emissive.set(BRAND_COLORS.green);
      this.material.emissiveIntensity = 0.12 + thresholdPulse * 0.16;
      this.effects.setState("entering", thresholdPulse);
    } else if (state === "PortalOut") {
      this.material.color.set(BRAND_COLORS.white);
      this.material.emissive.set(BRAND_COLORS.green);
      this.material.emissiveIntensity = 0.12;
      this.effects.setState("entering", 0);
    } else if (state === "Revealing") {
      const settle = smoothstep((progress - 0.78) / 0.2);
      this.material.color.set(BRAND_COLORS.white);
      this.material.emissive.set(BRAND_COLORS.green);
      this.material.emissiveIntensity = 0.22 - settle * 0.192;
      this.effects.setState("settling", settle);
    }

    for (let index = 0; index < this.mesh.count; index += 1) {
      const cellProgress = this.mesh.count <= 1 ? 0 : index / (this.mesh.count - 1);

      if (state === "Dormant" || state === "Landing") {
        const trace = hash(index, 14) > (state === "Dormant" ? 0.94 : 0.89);
        this.color
          .copy(this.dormantColor)
          .lerp(this.activeColor, trace ? (state === "Dormant" ? 0.08 : 0.18) : 0.012);
      } else if (state === "Loading") {
        const pulse = Math.sin(progress * Math.PI);
        const localProgress = clamp01((progress * 1.35 - cellProgress * 0.68) * 3.2);
        this.color
          .copy(this.dormantColor)
          .lerp(this.loadingColor, Math.max(localProgress * 0.72, pulse * 0.22));
        if (hash(index, 15) > 0.965 - pulse * 0.04) {
          this.color.lerp(this.whiteColor, 0.18);
        }
      } else if (state === "Active") {
        const charged = hash(index, 18) > 0.68;
        const traceStrength = charged ? 0.62 + hash(index, 19) * 0.22 : 0.12;
        this.color.copy(this.dormantColor).lerp(this.activeColor, traceStrength);
        if (charged && hash(index, 20) > 0.82) {
          this.color.lerp(this.turquoiseColor, 0.22);
        }
      } else if (state === "Ready") {
        const traced = hash(index, 21) > 0.79;
        this.color
          .copy(this.dormantColor)
          .lerp(this.activeColor, traced ? 0.34 + hash(index, 22) * 0.18 : 0.025);
      } else if (state === "Revealing") {
        const settle = smoothstep((progress - 0.78) / 0.2);
        const landingTrace = hash(index, 14) > 0.89;
        this.settledColor
          .copy(this.dormantColor)
          .lerp(this.activeColor, landingTrace ? 0.18 : 0.012);
        this.color.copy(this.activeColor).lerp(this.settledColor, settle);
      } else if (state === "Connected" || state === "Entering" || state === "PortalOut") {
        const approach =
          state === "Entering" ? smoothstep(progress) : state === "PortalOut" ? 1 : 0;
        const blueTrace = hash(index, 16) > 0.78;
        this.color
          .copy(this.dormantColor)
          .lerp(this.activeColor, 0.43 + approach * 0.16 + hash(index, 17) * 0.09);
        if (blueTrace) {
          this.color.lerp(this.loadingColor, 0.62 * (1 - approach * 0.65));
        }
      } else {
        this.color.copy(this.activeColor);
        if (hash(index, 17) > 0.82) {
          this.color.lerp(this.turquoiseColor, 0.32);
        }
      }

      this.mesh.setColorAt(index, this.color);
    }

    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }
}
