export enum BeepoState {
  SOLITARY_BLISS = 'SOLITARY_BLISS',
  SOCIAL_AWARENESS = 'SOCIAL_AWARENESS',
  SOCIAL_ANXIETY = 'SOCIAL_ANXIETY',
  RETREAT_MODE = 'RETREAT_MODE',
  THREAT_REASSESSMENT = 'THREAT_REASSESSMENT',
  FRIEND_MODE = 'FRIEND_MODE',
  CONVERSATION_MODE = 'CONVERSATION_MODE',
  COMPASSION_OVERRIDE = 'COMPASSION_OVERRIDE',
}

export interface Emotions {
  stress: number;
  trust: number;
  comfort: number;
  anxiety: number;
  curiosity: number;
  concern: number;
  loneliness: number;
  battery: number;
}

export interface PersonMemory {
  id: string;
  name: string;
  trust: number;
  comfort: number;
  positiveEncounters: number;
  negativeEncounters: number;
  lastSeenTimestamp: string | null;
  notes: string[];
}

export interface ObjectMemory {
  id: string;
  name: string;
  trust: number;
  concern: number;
  notes: string[];
}

export interface LocationMemory {
  id: string;
  name: string;
  safety: number;
  comfort: number;
  notes: string[];
}

export interface EventMemory {
  id: string;
  eventType: string;
  description: string;
  emotionalImpact: Record<string, number>;
  timestamp: string;
}

export interface JournalEntry {
  id: string;
  entry: string;
  state: BeepoState;
  emotions: Partial<Emotions>;
  timestamp: string;
}

export interface Thought {
  id: string;
  thought: string;
  state: BeepoState;
  timestamp: string;
}

export interface DialogueEntry {
  id: string;
  speech: string;
  targetPerson: string | null;
  state: BeepoState;
  timestamp: string;
}

export interface SensorInputs {
  faceDetected: boolean;
  personId: string | null;
  distressDetected: boolean;
  noiseLevel: number;
  batteryLevel: number;
  timeSinceInteraction: number;
}

export type StateTransitionWeights = Record<BeepoState, number>;

export const STATE_CONFIG: Record<BeepoState, { label: string; color: string }> = {
  [BeepoState.SOLITARY_BLISS]: { label: 'Solitary Bliss', color: '#22c55e' },
  [BeepoState.SOCIAL_AWARENESS]: { label: 'Social Awareness', color: '#38bdf8' },
  [BeepoState.SOCIAL_ANXIETY]: { label: 'Social Anxiety', color: '#f59e0b' },
  [BeepoState.RETREAT_MODE]: { label: 'Retreat Mode', color: '#ef4444' },
  [BeepoState.THREAT_REASSESSMENT]: { label: 'Threat Reassessment', color: '#fb923c' },
  [BeepoState.FRIEND_MODE]: { label: 'Friend Mode', color: '#818cf8' },
  [BeepoState.CONVERSATION_MODE]: { label: 'Conversation', color: '#a78bfa' },
  [BeepoState.COMPASSION_OVERRIDE]: { label: 'Compassion Override', color: '#ec4899' },
};

export const DEFAULT_EMOTIONS: Emotions = {
  stress: 15,
  trust: 50,
  comfort: 70,
  anxiety: 45,
  curiosity: 40,
  concern: 20,
  loneliness: 30,
  battery: 100,
};

export const DEFAULT_SENSORS: SensorInputs = {
  faceDetected: false,
  personId: null,
  distressDetected: false,
  noiseLevel: 10,
  batteryLevel: 100,
  timeSinceInteraction: 9999,
};
