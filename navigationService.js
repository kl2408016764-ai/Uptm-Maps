// src/services/navigationService.js
import { LIFT_POSITIONS, FLOOR_LEVEL } from './roomsData';

export const FLOOR_NAMES = {
  ground:'Aras Bawah (Ground)', floor_1:'Tingkat 1 (Floor 1)',
  floor_2:'Tingkat 2 (Floor 2)', floor_3:'Tingkat 3 (Floor 3)',
  floor_4:'Tingkat 4 (Floor 4)', floor_5:'Tingkat 5 (Floor 5)',
};
export const FLOOR_SHORT = {
  ground:'Ground', floor_1:'Floor 1', floor_2:'Floor 2',
  floor_3:'Floor 3', floor_4:'Floor 4', floor_5:'Floor 5',
};

const nearestLift = (floor, x) => {
  const L = LIFT_POSITIONS[floor];
  if (!L) return { x:20, y:55 };
  return Math.abs(L.left.x - x) <= Math.abs(L.right.x - x) ? L.left : L.right;
};

export const buildRoute = (start, dest) => {
  if (!start || !dest) return null;
  if (start.floor === dest.floor) {
    return {
      type: 'same_floor', floor: start.floor,
      steps: [{
        floor: start.floor, type: 'walk',
        segments: [{ x1:start.x_coordinate, y1:start.y_coordinate, x2:dest.x_coordinate, y2:dest.y_coordinate }],
        startLabel: start.room_name, endLabel: dest.room_name,
        instruction: `Walk from ${start.room_name} to ${dest.room_name}`,
        pinStart: { x:start.x_coordinate, y:start.y_coordinate, label:start.room_name, color:'#1565C0' },
        pinEnd:   { x:dest.x_coordinate,  y:dest.y_coordinate,  label:dest.room_name,  color:'#E53935' },
      }],
    };
  }
  const goUp    = FLOOR_LEVEL[dest.floor] > FLOOR_LEVEL[start.floor];
  const liftS   = nearestLift(start.floor, start.x_coordinate);
  const liftD   = nearestLift(dest.floor,  dest.x_coordinate);
  const liftName = liftS.x < 50 ? 'Lift 1 & 2 (Left)' : 'Lift 3 & 4 (Right)';
  return {
    type: 'cross_floor', startFloor: start.floor, destFloor: dest.floor,
    steps: [
      {
        floor: start.floor, type: 'walk_to_lift',
        segments: [{ x1:start.x_coordinate, y1:start.y_coordinate, x2:liftS.x, y2:liftS.y }],
        startLabel: start.room_name, endLabel: liftName,
        instruction: `Walk from ${start.room_name} to ${liftName}`,
        pinStart: { x:start.x_coordinate, y:start.y_coordinate, label:start.room_name, color:'#1565C0' },
        pinEnd:   { x:liftS.x, y:liftS.y, label:liftName, color:'#F9A825' },
      },
      {
        type: 'lift', floor: null, fromFloor: start.floor, toFloor: dest.floor,
        direction: goUp ? 'up' : 'down', liftName,
        instruction: `Take ${liftName} ${goUp ? '▲ UP' : '▼ DOWN'} to ${FLOOR_NAMES[dest.floor]}`,
      },
      {
        floor: dest.floor, type: 'walk_to_dest',
        segments: [{ x1:liftD.x, y1:liftD.y, x2:dest.x_coordinate, y2:dest.y_coordinate }],
        startLabel: liftName, endLabel: dest.room_name,
        instruction: `Walk from ${liftName} to ${dest.room_name}`,
        pinStart: { x:liftD.x, y:liftD.y, label:liftName, color:'#F9A825' },
        pinEnd:   { x:dest.x_coordinate, y:dest.y_coordinate, label:dest.room_name, color:'#E53935' },
      },
    ],
  };
};

export const estimateTime = (route) => {
  if (!route) return 1;
  let d = 0;
  for (const s of route.steps) if (s.segments) for (const seg of s.segments) {
    const dx = seg.x2-seg.x1, dy = seg.y2-seg.y1;
    d += Math.sqrt(dx*dx+dy*dy);
  }
  return Math.max(1, Math.round(d * 0.06));
};
