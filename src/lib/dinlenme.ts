// sporcu.glb'nin dinlenme pozunda olculen eklem konumlari (metre). Sahne bunlari modelden
// yeniden olcer; bu kopya testlerde ve sahne yuklenmeden once hareket hesaplarinda kullanilir.
import type { Dinlenme } from './iskelet';

export const DINLENME_ORNEK: Dinlenme = {
  pelvis: [0.0, 0.8909, 0.0031],
  spine_01: [0.0, 1.0105, -0.0333],
  spine_02: [0.0, 1.1093, -0.0354],
  spine_03: [0.0, 1.2081, -0.0486],
  neck_01: [0.0, 1.4993, -0.027],
  head: [0.0, 1.5929, -0.0062],
  clavicle_l: [0.0188, 1.4432, 0.0389],
  upperarm_l: [0.1892, 1.4241, -0.0284],
  lowerarm_l: [0.2396, 1.1363, -0.0388],
  hand_l: [0.2887, 0.8758, 0.0143],
  middle_01_l: [0.3018, 0.7885, 0.0431],
  index_01_l: [0.3276, 0.7873, 0.0405],
  pinky_01_l: [0.2587, 0.8015, 0.0461],
  clavicle_r: [-0.0188, 1.4432, 0.0389],
  upperarm_r: [-0.1892, 1.4241, -0.0284],
  lowerarm_r: [-0.2396, 1.1363, -0.0388],
  hand_r: [-0.2887, 0.8758, 0.0143],
  middle_01_r: [-0.3018, 0.7885, 0.0431],
  index_01_r: [-0.3276, 0.7873, 0.0405],
  pinky_01_r: [-0.2587, 0.8015, 0.0461],
  thigh_l: [0.087, 0.8811, -0.0051],
  calf_l: [0.0774, 0.4603, -0.0321],
  foot_l: [0.0753, 0.0625, -0.0305],
  ball_l: [0.0932, 0.0088, 0.0798],
  thigh_r: [-0.087, 0.8811, -0.0051],
  calf_r: [-0.0774, 0.4603, -0.0321],
  foot_r: [-0.0753, 0.0625, -0.0305],
  ball_r: [-0.0932, 0.0088, 0.0798],
};
