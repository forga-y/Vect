/**
 * 2D 几何点与骨骼姿态运动学契约
 * 架构职责：支撑纸娃娃挂点锚定、二段式 IK 骨骼解算与连续蒙皮共用同一坐标系。
 */

export interface Point2D {
  x: number;
  y: number;
}

export type BodyBuildId = 'slender' | 'balanced' | 'hourglass' | 'broad' | 'relaxed';

export type BuiltinPoseId =
  | 'standingCalm'
  | 'handOnHip'
  | 'crossedArms'
  | 'walkingStride'
  | 'pocketRelaxed'
  | 'friendlyWave'
  | 'presenting'
  | 'thinkingChin'
  | 'peaceCheer'
  | 'leaningCool';
export type PoseId = BuiltinPoseId | (string & {});

export type HandGestureId =
  | 'auto'
  | 'relaxed'
  | 'openWave'
  | 'peaceSign'
  | 'thumbsUp'
  | 'pointing'
  | 'holding'
  | 'fist';

export type ResolvedHandGesture = Exclude<HandGestureId, 'auto'> | 'pocketTucked';

export interface BodyMetrics {
  build: BodyBuildId;
  shoulderHalf: number;
  waistHalf: number;
  hipHalf: number;
  limbScale: number;
  neckScale: number;
}

/** 声明式骨骼姿态预设契约（数据与 IK 解算器分离，支持动态注册扩展新动作） */
export interface PosePresetSpec {
  id: PoseId;
  label?: string;
  description?: string;
  pelvisShiftX: number;
  pelvisTilt: number;
  baseSpineLean: number;
  shoulderTiltOffset: number;
  /** 前臂长度覆写规则（如双臂环抱需随肩宽动态伸展） */
  forearmShoulderScaled?: boolean;
  armL: {
    upper: number;
    fore: number;
    z: 'behind' | 'front';
    gesture: ResolvedHandGesture;
    spreadWeight: number;
    /** 若指定为插兜或托腮等锚点覆写，直接对齐骨骼目标位 */
    wristTarget?: 'pocket' | 'chin';
  };
  armR: {
    upper: number;
    fore: number;
    z: 'behind' | 'front';
    gesture: ResolvedHandGesture;
    spreadWeight: number;
    wristTarget?: 'pocket' | 'chin';
  };
  legL: {
    ankleOffsetX: number;
    liftY: number;
    footAngle: number;
    kneeOutSign?: -1 | 1;
    ignoreStanceScale?: boolean;
  };
  legR: {
    ankleOffsetX: number;
    liftY: number;
    footAngle: number;
    kneeOutSign?: -1 | 1;
    ignoreStanceScale?: boolean;
  };
  propHand: 'left' | 'right';
  propMode: 'handheld' | 'crookHang';
  handBiasL?: number;
  handBiasR?: number;
  /** 自定义手型参数作用在哪一侧手掌（默认双侧） */
  customGestureTarget?: 'left' | 'right' | 'both';
}

export interface PoseRig {
  id: PoseId;
  metrics: BodyMetrics;
  pelvisCenter: Point2D;
  pelvisTilt: number;
  spineLean: number;
  neckTop: Point2D;
  neckBase: Point2D;
  headOffset: Point2D;
  headRotation: number;
  shoulderL: Point2D;
  shoulderR: Point2D;
  elbowL: Point2D;
  elbowR: Point2D;
  wristL: Point2D;
  wristR: Point2D;
  handAngleL: number;
  handAngleR: number;
  handGestureL: ResolvedHandGesture;
  handGestureR: ResolvedHandGesture;
  armsOrder: {
    left: 'behind' | 'front';
    right: 'behind' | 'front';
  };
  waistL: Point2D;
  waistR: Point2D;
  hipL: Point2D;
  hipR: Point2D;
  crotch: Point2D;
  kneeL: Point2D;
  kneeR: Point2D;
  ankleL: Point2D;
  ankleR: Point2D;
  footAngleL: number;
  footAngleR: number;
  armsOverTorso: boolean;
  propHand: 'left' | 'right';
  propAnchor: Point2D;
  propAngle: number;
  propMode: 'handheld' | 'crookHang';
}
