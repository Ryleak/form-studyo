// sporcu.glb'nin dinlenme pozunda olculen eklem konumlari (metre). Sahne bunlari modelden
// yeniden olcer; bu kopya testlerde ve sahne yuklenmeden once hareket hesaplarinda kullanilir.
import type { Dinlenme } from './iskelet';

export const DINLENME_ORNEK: Dinlenme = {
  pelvis: [0.0, 0.9828, 0.0046],
  spine_01: [0.0, 1.0683, -0.0281],
  spine_02: [0.0, 1.1397, -0.0185],
  spine_03: [0.0, 1.2032, -0.0271],
  neck_01: [0.0, 1.5647, 0.0118],
  head: [0.0, 1.6653, 0.0472],
  clavicle_l: [0.0237, 1.4878, 0.0256],
  upperarm_l: [0.1922, 1.4577, 0.0185],
  lowerarm_l: [0.3692, 1.2549, 0.0181],
  hand_l: [0.5093, 1.1209, 0.2184],
  middle_01_l: [0.5587, 1.0645, 0.3084],
  index_01_l: [0.5403, 1.0781, 0.3279],
  pinky_01_l: [0.5693, 1.0448, 0.267],
  clavicle_r: [-0.0237, 1.4878, 0.0256],
  upperarm_r: [-0.1922, 1.4577, 0.0185],
  lowerarm_r: [-0.3692, 1.2549, 0.0181],
  hand_r: [-0.5093, 1.1209, 0.2184],
  middle_01_r: [-0.5587, 1.0645, 0.3084],
  index_01_r: [-0.5403, 1.0781, 0.3279],
  pinky_01_r: [-0.5693, 1.0448, 0.267],
  thigh_l: [0.1115, 0.9747, -0.0062],
  calf_l: [0.1549, 0.5231, 0.0281],
  foot_l: [0.2051, 0.0754, 0.0127],
  ball_l: [0.2093, 0.0086, 0.145],
  thigh_r: [-0.1115, 0.9747, -0.0062],
  calf_r: [-0.1549, 0.5231, 0.0281],
  foot_r: [-0.2051, 0.0754, 0.0127],
  ball_r: [-0.2093, 0.0086, 0.145],
};
