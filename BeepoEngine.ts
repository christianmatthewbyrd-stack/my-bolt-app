import {
  BeepoState,
  Emotions,
  SensorInputs,
  PersonMemory,
  ObjectMemory,
  LocationMemory,
  EventMemory,
  JournalEntry,
  Thought,
  DialogueEntry,
  DEFAULT_EMOTIONS,
  DEFAULT_SENSORS,
} from './types';
import { transitionState, updateEmotions, getMovementCommand, getServoCommand } from './stateMachine';
import { generateThought, generateSpeech, generateJournalEntry, generateAutonomousEvent, AutonomousEvent } from './speech';
import { loadPersons, loadObjects, loadLocations, loadEvents, loadJournal, loadThoughts, loadDialogue, addOrUpdatePerson, saveJournalEntry, saveThought, saveDialogue, saveEvent } from './memory';

export interface BeepoSnapshot {
  state: BeepoState;
  emotions: Emotions;
  sensors: SensorInputs;
  currentThought: string;
  currentSpeech: string | null;
  movement: { direction: string; speed: number };
  servo: { gazeX: number; gazeY: number; focus: boolean };
  knownPersons: PersonMemory[];
  knownObjects: ObjectMemory[];
  knownLocations: LocationMemory[];
  recentEvents: EventMemory[];
  recentJournal: JournalEntry[];
  recentThoughts: Thought[];
  recentDialogue: DialogueEntry[];
  lastTransition: { from: BeepoState; to: BeepoState } | null;
  tickCount: number;
}

export type SnapshotListener = (snap: BeepoSnapshot) => void;

export class BeepoEngine {
  private state: BeepoState = BeepoState.SOLITARY_BLISS;
  private emotions: Emotions = { ...DEFAULT_EMOTIONS };
  private sensors: SensorInputs = { ...DEFAULT_SENSORS };
  private knownPersons: PersonMemory[] = [];
  private knownObjects: ObjectMemory[] = [];
  private knownLocations: LocationMemory[] = [];
  private recentEvents: EventMemory[] = [];
  private recentJournal: JournalEntry[] = [];
  private recentThoughts: Thought[] = [];
  private recentDialogue: DialogueEntry[] = [];
  private currentThought = "Initializing systems.";
  private currentSpeech: string | null = null;
  private lastTransition: { from: BeepoState; to: BeepoState } | null = null;
  private tickCount = 0;
  private listeners: SnapshotListener[] = [];
  private intervalId: ReturnType<typeof setInterval> | null = null;
  private loaded = false;

  async init(): Promise<void> {
    if (this.loaded) return;
    this.knownPersons = await loadPersons();
    this.knownObjects = await loadObjects();
    this.knownLocations = await loadLocations();
    this.recentEvents = await loadEvents();
    this.recentJournal = await loadJournal();
    this.recentThoughts = await loadThoughts();
    this.recentDialogue = await loadDialogue();
    this.loaded = true;
    this.emit();
  }

  subscribe(fn: SnapshotListener): () => void {
    this.listeners.push(fn);
    return () => { this.listeners = this.listeners.filter(l => l !== fn); };
  }

  private emit(): void {
    const snap = this.getSnapshot();
    for (const fn of this.listeners) fn(snap);
  }

  getSnapshot(): BeepoSnapshot {
    const movement = getMovementCommand(this.state, this.emotions);
    const servo = getServoCommand(this.state, this.sensors);
    return {
      state: this.state, emotions: { ...this.emotions }, sensors: { ...this.sensors },
      currentThought: this.currentThought, currentSpeech: this.currentSpeech,
      movement, servo,
      knownPersons: [...this.knownPersons], knownObjects: [...this.knownObjects],
      knownLocations: [...this.knownLocations], recentEvents: [...this.recentEvents],
      recentJournal: [...this.recentJournal], recentThoughts: [...this.recentThoughts],
      recentDialogue: [...this.recentDialogue], lastTransition: this.lastTransition,
      tickCount: this.tickCount,
    };
  }

  start(tickMs = 2000): void {
    if (this.intervalId) return;
    this.intervalId = setInterval(() => this.tick(), tickMs);
  }

  stop(): void {
    if (this.intervalId) { clearInterval(this.intervalId); this.intervalId = null; }
  }

  setSensors(partial: Partial<SensorInputs>): void {
    this.sensors = { ...this.sensors, ...partial };
    this.emit();
  }

  tick(): void {
    this.tickCount++;

    const currentPerson = this.sensors.personId
      ? this.knownPersons.find(p => p.name === this.sensors.personId || p.id === this.sensors.personId) ?? null
      : null;

    const autoEvent = generateAutonomousEvent();
    if (autoEvent) this.processAutonomousEvent(autoEvent);

    this.emotions = updateEmotions(this.emotions, this.state, this.sensors, currentPerson);

    const newState = transitionState(this.state, this.emotions, this.sensors, this.knownPersons);
    if (newState !== this.state) {
      this.lastTransition = { from: this.state, to: newState };
      this.state = newState;
    }

    this.currentThought = generateThought(this.state, this.emotions, currentPerson);
    this.currentSpeech = generateSpeech(this.state, this.emotions, currentPerson, this.sensors);

    this.sensors.batteryLevel = Math.max(0, this.sensors.batteryLevel - 0.1);
    this.emotions.battery = this.sensors.batteryLevel;

    if (this.sensors.faceDetected && this.sensors.personId) {
      const isFriend = this.state === BeepoState.FRIEND_MODE || this.state === BeepoState.CONVERSATION_MODE;
      addOrUpdatePerson(this.sensors.personId, isFriend ? 2 : -1, isFriend ? 3 : -2, isFriend).then(p => {
        if (p) {
          const idx = this.knownPersons.findIndex(ep => ep.id === p.id);
          if (idx >= 0) this.knownPersons[idx] = p;
          else this.knownPersons.push(p);
        }
      });
    }

    saveThought(this.currentThought, this.state);
    if (this.currentSpeech) saveDialogue(this.currentSpeech, this.state, currentPerson?.name ?? null);

    if (this.tickCount % 5 === 0) {
      const journalText = generateJournalEntry(this.state, this.emotions, currentPerson, autoEvent?.journalEntry ?? null);
      saveJournalEntry(journalText, this.state, this.emotions);
    }

    if (!this.sensors.faceDetected) this.sensors.timeSinceInteraction += 1;
    else this.sensors.timeSinceInteraction = 0;

    if (this.tickCount % 10 === 0) this.refreshRecent();

    this.emit();
  }

  private processAutonomousEvent(event: AutonomousEvent): void {
    this.currentThought = event.thought;
    switch (event.type) {
      case 'ghost_panic':
        this.emotions.stress = Math.min(100, this.emotions.stress + 15);
        this.emotions.anxiety = Math.min(100, this.emotions.anxiety + 10);
        break;
      case 'concern_spike':
        this.emotions.concern = Math.min(100, this.emotions.concern + 12);
        this.emotions.anxiety = Math.min(100, this.emotions.anxiety + 5);
        break;
      case 'object_suspicion':
        this.emotions.concern = Math.min(100, this.emotions.concern + 8);
        break;
      case 'room_validation':
        this.emotions.comfort = Math.min(100, this.emotions.comfort + 3);
        break;
    }
    saveEvent(event.type, event.journalEntry, { stress: this.emotions.stress, anxiety: this.emotions.anxiety });
  }

  private async refreshRecent(): Promise<void> {
    const [events, journal, thoughts, dialogue] = await Promise.all([
      loadEvents(20), loadJournal(20), loadThoughts(20), loadDialogue(20),
    ]);
    this.recentEvents = events;
    this.recentJournal = journal;
    this.recentThoughts = thoughts;
    this.recentDialogue = dialogue;
  }

  simulateFaceDetected(personName: string | null): void {
    this.setSensors({ faceDetected: true, personId: personName, timeSinceInteraction: 0 });
  }

  simulateFaceLost(): void {
    this.setSensors({ faceDetected: false, personId: null, distressDetected: false });
  }

  simulateDistress(): void { this.setSensors({ distressDetected: true }); }

  simulateNoise(level: number): void { this.setSensors({ noiseLevel: level }); }

  simulateBatteryDrain(): void { this.setSensors({ batteryLevel: Math.max(0, this.sensors.batteryLevel - 20) }); }

  simulateBatteryRecharge(): void { this.setSensors({ batteryLevel: 100 }); }

  resetSensors(): void { this.sensors = { ...DEFAULT_SENSORS }; this.emit(); }
}
