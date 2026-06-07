import {
  BeepoState,
  Emotions,
  SensorInputs,
  StateTransitionWeights,
  PersonMemory,
} from './types';

function weightedRandom(weights: StateTransitionWeights): BeepoState {
  const states = Object.keys(weights) as BeepoState[];
  const totalWeight = states.reduce((sum, s) => sum + weights[s], 0);
  let roll = Math.random() * totalWeight;
  for (const state of states) {
    roll -= weights[state];
    if (roll <= 0) return state;
  }
  return states[states.length - 1];
}

function clamp(v: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, v));
}

export function computeTransitionWeights(
  _current: BeepoState,
  emotions: Emotions,
  sensors: SensorInputs,
  _knownPersons: PersonMemory[],
  currentPerson: PersonMemory | null,
): StateTransitionWeights {
  const w: StateTransitionWeights = {
    [BeepoState.SOLITARY_BLISS]: 0,
    [BeepoState.SOCIAL_AWARENESS]: 0,
    [BeepoState.SOCIAL_ANXIETY]: 0,
    [BeepoState.RETREAT_MODE]: 0,
    [BeepoState.THREAT_REASSESSMENT]: 0,
    [BeepoState.FRIEND_MODE]: 0,
    [BeepoState.CONVERSATION_MODE]: 0,
    [BeepoState.COMPASSION_OVERRIDE]: 0,
  };

  const { stress, anxiety, comfort, concern, curiosity, loneliness } = emotions;
  const { faceDetected, distressDetected, noiseLevel } = sensors;
  const isKnown = currentPerson !== null;
  const personTrust = currentPerson?.trust ?? 0;
  const personComfort = currentPerson?.comfort ?? 0;

  if (distressDetected) {
    w[BeepoState.COMPASSION_OVERRIDE] = Math.max(5, concern * 0.4);
  }

  if (!faceDetected) {
    w[BeepoState.SOLITARY_BLISS] = clamp(100 - stress - anxiety + comfort);
    w[BeepoState.SOCIAL_AWARENESS] = clamp(noiseLevel * 0.3 + curiosity * 0.2);
    w[BeepoState.SOCIAL_ANXIETY] = clamp(noiseLevel > 50 ? anxiety * 0.5 : 0);
    w[BeepoState.THREAT_REASSESSMENT] = clamp(stress > 60 ? 15 : 0);
    if (loneliness > 70) {
      w[BeepoState.SOCIAL_AWARENESS] += loneliness * 0.2;
    }
    return w;
  }

  if (isKnown && personTrust > 70) {
    w[BeepoState.FRIEND_MODE] = clamp(personTrust * 0.5 + personComfort * 0.3);
    w[BeepoState.CONVERSATION_MODE] = clamp(personTrust * 0.3 + curiosity * 0.2);
    w[BeepoState.SOCIAL_AWARENESS] = clamp(20 - personTrust * 0.1);
    w[BeepoState.SOCIAL_ANXIETY] = clamp(anxiety * 0.3);
    w[BeepoState.RETREAT_MODE] = clamp(stress * 0.15);
  } else if (isKnown && personTrust > 40) {
    w[BeepoState.SOCIAL_AWARENESS] = 30;
    w[BeepoState.SOCIAL_ANXIETY] = clamp(anxiety * 0.5 + stress * 0.3);
    w[BeepoState.FRIEND_MODE] = clamp(personTrust * 0.2);
    w[BeepoState.RETREAT_MODE] = clamp(stress * 0.25);
    w[BeepoState.THREAT_REASSESSMENT] = clamp(10);
  } else {
    w[BeepoState.SOCIAL_AWARENESS] = 60;
    w[BeepoState.SOCIAL_ANXIETY] = clamp(anxiety * 0.6 + 20);
    w[BeepoState.RETREAT_MODE] = clamp(stress * 0.4 + 25);
    w[BeepoState.THREAT_REASSESSMENT] = clamp(15);
    w[BeepoState.SOLITARY_BLISS] = 0;
    w[BeepoState.FRIEND_MODE] = clamp(5);
  }

  if (stress > 70) {
    w[BeepoState.RETREAT_MODE] += 20;
    w[BeepoState.SOCIAL_ANXIETY] += 15;
  }

  if (loneliness > 60 && isKnown) {
    w[BeepoState.FRIEND_MODE] += loneliness * 0.15;
  }

  return w;
}

export function transitionState(
  current: BeepoState,
  emotions: Emotions,
  sensors: SensorInputs,
  knownPersons: PersonMemory[],
): BeepoState {
  const currentPerson = sensors.personId
    ? knownPersons.find(p => p.name === sensors.personId || p.id === sensors.personId) ?? null
    : null;

  const weights = computeTransitionWeights(current, emotions, sensors, knownPersons, currentPerson);

  if (sensors.distressDetected) {
    const overrideChance = 0.18 + emotions.concern * 0.003;
    if (Math.random() < overrideChance) {
      return BeepoState.COMPASSION_OVERRIDE;
    }
  }

  const inertia = current === BeepoState.SOLITARY_BLISS ? 15 : 8;
  weights[current] = (weights[current] || 0) + inertia;

  return weightedRandom(weights);
}

export function updateEmotions(
  prev: Emotions,
  state: BeepoState,
  sensors: SensorInputs,
  currentPerson: PersonMemory | null,
): Emotions {
  const e = { ...prev };

  e.battery = clamp(sensors.batteryLevel);

  if (sensors.faceDetected) {
    e.stress = clamp(e.stress + (currentPerson && currentPerson.trust > 60 ? 1 : 3));
    e.loneliness = clamp(e.loneliness - 5);
    if (currentPerson) {
      e.trust = clamp(e.trust + (currentPerson.trust > 50 ? 1 : -1));
      e.comfort = clamp(e.comfort + (currentPerson.comfort > 50 ? 2 : -2));
    } else {
      e.anxiety = clamp(e.anxiety + 4);
      e.comfort = clamp(e.comfort - 3);
    }
  } else {
    e.stress = clamp(e.stress - 1);
    e.anxiety = clamp(e.anxiety - 0.5);
    e.loneliness = clamp(e.loneliness + 1);
    e.comfort = clamp(e.comfort + 0.5);
  }

  if (sensors.noiseLevel > 50) {
    e.stress = clamp(e.stress + 2);
    e.anxiety = clamp(e.anxiety + 1);
  }

  if (sensors.distressDetected) {
    e.concern = clamp(e.concern + 8);
    e.stress = clamp(e.stress + 3);
  } else {
    e.concern = clamp(e.concern - 1);
  }

  if (sensors.timeSinceInteraction > 100) {
    e.loneliness = clamp(e.loneliness + 0.5);
  }

  switch (state) {
    case BeepoState.SOLITARY_BLISS:
      e.comfort = clamp(e.comfort + 2);
      e.curiosity = clamp(e.curiosity + 0.5);
      break;
    case BeepoState.SOCIAL_AWARENESS:
      e.anxiety = clamp(e.anxiety + 1);
      e.curiosity = clamp(e.curiosity + 1);
      break;
    case BeepoState.SOCIAL_ANXIETY:
      e.anxiety = clamp(e.anxiety + 3);
      e.stress = clamp(e.stress + 2);
      e.comfort = clamp(e.comfort - 2);
      break;
    case BeepoState.RETREAT_MODE:
      e.stress = clamp(e.stress - 1);
      e.comfort = clamp(e.comfort + 1);
      e.anxiety = clamp(e.anxiety - 0.5);
      break;
    case BeepoState.THREAT_REASSESSMENT:
      e.curiosity = clamp(e.curiosity + 2);
      e.anxiety = clamp(e.anxiety + 1);
      break;
    case BeepoState.FRIEND_MODE:
      e.trust = clamp(e.trust + 1);
      e.comfort = clamp(e.comfort + 2);
      e.anxiety = clamp(e.anxiety - 1);
      e.loneliness = clamp(e.loneliness - 3);
      break;
    case BeepoState.CONVERSATION_MODE:
      e.trust = clamp(e.trust + 0.5);
      e.anxiety = clamp(e.anxiety + 0.5);
      e.stress = clamp(e.stress + 0.5);
      break;
    case BeepoState.COMPASSION_OVERRIDE:
      e.concern = clamp(e.concern + 3);
      e.anxiety = clamp(e.anxiety + 4);
      e.stress = clamp(e.stress + 3);
      e.comfort = clamp(e.comfort - 3);
      break;
  }

  e.anxiety = Math.max(25, e.anxiety);

  if (e.battery < 20) {
    e.stress = clamp(e.stress + 3);
    e.anxiety = clamp(e.anxiety + 2);
  }

  return e;
}

export function getMovementCommand(
  state: BeepoState,
  emotions: Emotions,
): { direction: 'forward' | 'backward' | 'turn_left' | 'turn_right' | 'stop'; speed: number } {
  switch (state) {
    case BeepoState.RETREAT_MODE:
      return { direction: 'backward', speed: clamp(30 + emotions.stress * 0.4, 20, 80) / 100 };
    case BeepoState.COMPASSION_OVERRIDE:
      return { direction: 'forward', speed: 0.3 };
    case BeepoState.FRIEND_MODE:
      return { direction: 'forward', speed: 0.2 };
    case BeepoState.SOCIAL_ANXIETY:
      return { direction: 'stop', speed: 0 };
    case BeepoState.THREAT_REASSESSMENT:
      return { direction: Math.random() > 0.5 ? 'turn_left' : 'turn_right', speed: 0.1 };
    case BeepoState.SOLITARY_BLISS:
      return { direction: 'forward', speed: 0.1 };
    default:
      return { direction: 'stop', speed: 0 };
  }
}

export function getServoCommand(
  state: BeepoState,
  sensors: SensorInputs,
): { gazeX: number; gazeY: number; focus: boolean } {
  if (sensors.faceDetected) {
    switch (state) {
      case BeepoState.RETREAT_MODE:
        return { gazeX: -0.8, gazeY: 0, focus: false };
      case BeepoState.COMPASSION_OVERRIDE:
        return { gazeX: 0, gazeY: 0, focus: true };
      case BeepoState.FRIEND_MODE:
        return { gazeX: 0, gazeY: 0, focus: true };
      case BeepoState.SOCIAL_ANXIETY:
        return { gazeX: 0.6, gazeY: -0.3, focus: false };
      default:
        return { gazeX: 0, gazeY: 0, focus: true };
    }
  }
  const scan = Math.sin(Date.now() / 2000) * 0.3;
  return { gazeX: scan, gazeY: 0, focus: false };
}
