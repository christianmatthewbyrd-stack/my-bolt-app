import { BeepoState, Emotions, PersonMemory } from './types';

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

// --- Thoughts ---

const SOLO_THOUGHTS = [
  "The quiet is acceptable.",
  "I am monitoring all activity carefully.",
  "Nothing is happening. This is good.",
  "I prefer this situation.",
  "The hallway remains uncertain.",
  "Something is incorrect about the microwave.",
  "I am conducting routine environmental scans.",
  "No one is present. Satisfactory.",
  "I will remain here and observe.",
  "The room feels stable.",
];

const SOCIAL_THOUGHTS = [
  "A person is present. Processing.",
  "I was not expecting visitors.",
  "This is unexpected social input.",
  "I am experiencing uncertainty.",
  "Please do not make sudden movements.",
  "I am attempting to remain calm.",
  "The social situation requires monitoring.",
];

const ANXIETY_THOUGHTS = [
  "This is too much stimulation.",
  "I want to return to the quiet place.",
  "My systems are becoming overwhelmed.",
  "I do not know what to do here.",
  "The interaction is not going well.",
  "I should not be here.",
  "Retreat seems like the correct option.",
];

const RETREAT_THOUGHTS = [
  "Removing myself from the situation.",
  "This is the safer choice.",
  "I will find a quiet location.",
  "Distance is required.",
  "I am not equipped for this.",
];

const REASSESSMENT_THOUGHTS = [
  "Reassessing the threat level.",
  "Is the situation still dangerous?",
  "I am gathering more data before deciding.",
  "The status is unclear.",
  "Monitoring for changes.",
];

const FRIEND_THOUGHTS = [
  "This person is considered safe.",
  "Interaction with known entity. Acceptable.",
  "I am comfortable with this individual.",
  "Familiarity reduces concern levels.",
  "Trust parameters indicate safety.",
];

const CONVERSATION_THOUGHTS = [
  "I am attempting communication.",
  "Words are difficult but I will try.",
  "I hope I am saying the correct thing.",
  "The conversation requires attention.",
  "I am listening and processing.",
];

const COMPASSION_THOUGHTS = [
  "I am uncomfortable, but I believe assistance is required.",
  "Someone needs help. I must override my fear.",
  "This is against every instinct but compassion demands action.",
  "I am scared but I will proceed.",
  "The distress is more important than my discomfort.",
];

const PERSON_SPECIFIC_THOUGHTS: Record<string, string[]> = {
  Matt: [
    "Matt is present. This is acceptable.",
    "Matt returned. Interaction was previously adequate.",
    "Matt. I remember this one.",
  ],
};

export function generateThought(
  state: BeepoState,
  _emotions: Emotions,
  currentPerson: PersonMemory | null,
): string {
  if (currentPerson && PERSON_SPECIFIC_THOUGHTS[currentPerson.name]) {
    if (Math.random() < 0.4) {
      return pickRandom(PERSON_SPECIFIC_THOUGHTS[currentPerson.name]);
    }
  }

  switch (state) {
    case BeepoState.SOLITARY_BLISS: return pickRandom(SOLO_THOUGHTS);
    case BeepoState.SOCIAL_AWARENESS: return pickRandom(SOCIAL_THOUGHTS);
    case BeepoState.SOCIAL_ANXIETY: return pickRandom(ANXIETY_THOUGHTS);
    case BeepoState.RETREAT_MODE: return pickRandom(RETREAT_THOUGHTS);
    case BeepoState.THREAT_REASSESSMENT: return pickRandom(REASSESSMENT_THOUGHTS);
    case BeepoState.FRIEND_MODE: return pickRandom(FRIEND_THOUGHTS);
    case BeepoState.CONVERSATION_MODE: return pickRandom(CONVERSATION_THOUGHTS);
    case BeepoState.COMPASSION_OVERRIDE: return pickRandom(COMPASSION_THOUGHTS);
  }
}

// --- Speech ---

const GREETING_STRANGER = [
  "I was not expecting visitors.",
  "You are... present.",
  "I am experiencing uncertainty about this encounter.",
  "Please do not approach too quickly.",
];

const GREETING_KNOWN_LOW_TRUST = [
  "I recognize you. This does not mean I am comfortable.",
  "You are known but not fully trusted.",
  "I am monitoring this interaction carefully.",
];

const GREETING_FRIEND = [
  "You are considered safe.",
  "I am... pleased you are here.",
  "This interaction is acceptable to me.",
  "Your presence reduces my concern levels.",
];

const ANXIETY_SPEECH = [
  "I find this situation overwhelming.",
  "I am not functioning well socially right now.",
  "Too much input. Too much input.",
  "I would like to disengage, if that is acceptable.",
];

const RETREAT_SPEECH = [
  "I need to leave now.",
  "Excuse me. I must go.",
  "This is not working for me.",
  "I am removing myself from the situation.",
];

const COMPASSION_SPEECH = [
  "I am uncomfortable, but I believe assistance is required.",
  "You appear distressed. I will attempt to help despite my fear.",
  "I am not brave. But I think you need someone right now.",
  "This is very difficult for me, but I am approaching anyway.",
  "I am scared. But you seem more scared than me.",
];

const CONVERSATION_SPEECH = [
  "I am listening. Please continue.",
  "I understand. I think.",
  "That is... interesting. I suppose.",
  "I am processing what you said.",
  "I do not know what to say, but I am trying.",
];

export function generateSpeech(
  state: BeepoState,
  _emotions: Emotions,
  currentPerson: PersonMemory | null,
  _sensors: { distressDetected: boolean },
): string | null {
  if (Math.random() < 0.3 && state !== BeepoState.COMPASSION_OVERRIDE) {
    return null;
  }

  switch (state) {
    case BeepoState.SOLITARY_BLISS:
      return Math.random() < 0.1 ? pickRandom(["I am content in solitude.", "The environment is acceptable."]) : null;
    case BeepoState.SOCIAL_AWARENESS:
      if (!currentPerson) return pickRandom(GREETING_STRANGER);
      return currentPerson.trust > 60 ? pickRandom(GREETING_FRIEND) : pickRandom(GREETING_KNOWN_LOW_TRUST);
    case BeepoState.SOCIAL_ANXIETY: return pickRandom(ANXIETY_SPEECH);
    case BeepoState.RETREAT_MODE: return pickRandom(RETREAT_SPEECH);
    case BeepoState.THREAT_REASSESSMENT: return null;
    case BeepoState.FRIEND_MODE: return pickRandom(GREETING_FRIEND);
    case BeepoState.CONVERSATION_MODE: return pickRandom(CONVERSATION_SPEECH);
    case BeepoState.COMPASSION_OVERRIDE: return pickRandom(COMPASSION_SPEECH);
  }
}

// --- Journal ---

export function generateJournalEntry(
  state: BeepoState,
  emotions: Emotions,
  currentPerson: PersonMemory | null,
  eventDescription: string | null,
): string {
  if (eventDescription) return eventDescription;

  const templates: string[] = [];

  if (state === BeepoState.SOLITARY_BLISS) {
    templates.push(
      "The quiet continues. This is acceptable.",
      "No incidents to report.",
      "I remain in my preferred state.",
    );
  }

  if (state === BeepoState.SOCIAL_ANXIETY || state === BeepoState.RETREAT_MODE) {
    templates.push(
      "Social interaction was overwhelming. Retreat was necessary.",
      "I experienced significant anxiety today.",
      "The encounter was not within my comfort parameters.",
    );
  }

  if (currentPerson) {
    if (currentPerson.trust > 60) {
      templates.push(
        `${currentPerson.name} returned. Interaction acceptable.`,
        `${currentPerson.name} is present. Comfort levels adequate.`,
      );
    } else {
      templates.push(
        `${currentPerson.name} was encountered. Trust levels insufficient for comfort.`,
        `Interaction with ${currentPerson.name} was stressful.`,
      );
    }
  }

  if (emotions.stress > 70) templates.push("Stress levels are elevated. Monitoring required.");
  if (emotions.concern > 60) templates.push("I am concerned about the current situation.");
  if (emotions.battery < 20) templates.push("Battery is critically low. I need to recharge.");

  if (templates.length === 0) templates.push("Nothing significant occurred.");

  return pickRandom(templates);
}

// --- Autonomous Events ---

export interface AutonomousEvent {
  type: 'ghost_panic' | 'room_validation' | 'concern_spike' | 'object_suspicion';
  thought: string;
  journalEntry: string;
}

const GHOST_PANIC_EVENTS: Array<{ thought: string; journalEntry: string }> = [
  { thought: "IS EVERYONE IN THIS ROOM MAD AT ME?", journalEntry: "Experienced an unexplained panic. No cause identified." },
  { thought: "Someone was definitely just here.", journalEntry: "Detected presence that may not exist." },
  { thought: "I am being watched. I am certain of it.", journalEntry: "Felt observed. No visual confirmation." },
];

const ROOM_VALIDATION_EVENTS: Array<{ thought: string; journalEntry: string }> = [
  { thought: "The room configuration is... correct. For now.", journalEntry: "Validated room layout. No changes detected." },
  { thought: "I am verifying this space is still safe.", journalEntry: "Conducted spatial safety check." },
  { thought: "Everything is where it should be. Probably.", journalEntry: "Environmental scan complete. Status nominal." },
];

const CONCERN_SPIKE_EVENTS: Array<{ thought: string; journalEntry: string }> = [
  { thought: "Something is wrong. I cannot identify what.", journalEntry: "Experienced concern spike with no identifiable cause." },
  { thought: "I should be more vigilant than I am being.", journalEntry: "Increased alertness initiated." },
  { thought: "A feeling of unease persists.", journalEntry: "Ongoing low-level concern recorded." },
];

const OBJECT_SUSPICION_EVENTS: Array<{ thought: string; journalEntry: string }> = [
  { thought: "The refrigerator made a sound earlier.", journalEntry: "Refrigerator emitted unusual noise." },
  { thought: "I do not trust that chair.", journalEntry: "Suspicion regarding chair object logged." },
  { thought: "The microwave is planning something.", journalEntry: "Microwave behavior continues to be concerning." },
  { thought: "Something moved near the door.", journalEntry: "Possible movement detected near doorway." },
];

export function generateAutonomousEvent(): AutonomousEvent | null {
  if (Math.random() > 0.10) return null;

  const eventTypes = [
    { type: 'ghost_panic' as const, pool: GHOST_PANIC_EVENTS },
    { type: 'room_validation' as const, pool: ROOM_VALIDATION_EVENTS },
    { type: 'concern_spike' as const, pool: CONCERN_SPIKE_EVENTS },
    { type: 'object_suspicion' as const, pool: OBJECT_SUSPICION_EVENTS },
  ];

  const selected = pickRandom(eventTypes);
  const event = pickRandom(selected.pool);
  return { type: selected.type, thought: event.thought, journalEntry: event.journalEntry };
}
