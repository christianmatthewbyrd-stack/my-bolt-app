import { supabase } from '../lib/supabase';
import {
  PersonMemory,
  ObjectMemory,
  LocationMemory,
  EventMemory,
  JournalEntry,
  Thought,
  DialogueEntry,
  BeepoState,
  Emotions,
} from './types';

interface DbPerson {
  id: string;
  name: string;
  trust: number;
  comfort: number;
  positive_encounters: number;
  negative_encounters: number;
  last_seen_timestamp: string | null;
  notes: string[];
}

interface DbObject {
  id: string;
  name: string;
  trust: number;
  concern: number;
  notes: string[];
}

interface DbLocation {
  id: string;
  name: string;
  safety: number;
  comfort: number;
  notes: string[];
}

interface DbEvent {
  id: string;
  event_type: string;
  description: string;
  emotional_impact: Record<string, number>;
  timestamp: string;
}

interface DbJournal {
  id: string;
  entry: string;
  state: string;
  emotions: Partial<Emotions>;
  timestamp: string;
}

interface DbThought {
  id: string;
  thought: string;
  state: string;
  timestamp: string;
}

interface DbDialogue {
  id: string;
  speech: string;
  target_person: string | null;
  state: string;
  timestamp: string;
}

function toPersonMemory(db: DbPerson): PersonMemory {
  return {
    id: db.id, name: db.name, trust: db.trust, comfort: db.comfort,
    positiveEncounters: db.positive_encounters, negativeEncounters: db.negative_encounters,
    lastSeenTimestamp: db.last_seen_timestamp, notes: db.notes,
  };
}

function toObjectMemory(db: DbObject): ObjectMemory {
  return { id: db.id, name: db.name, trust: db.trust, concern: db.concern, notes: db.notes };
}

function toLocationMemory(db: DbLocation): LocationMemory {
  return { id: db.id, name: db.name, safety: db.safety, comfort: db.comfort, notes: db.notes };
}

function toEventMemory(db: DbEvent): EventMemory {
  return { id: db.id, eventType: db.event_type, description: db.description, emotionalImpact: db.emotional_impact, timestamp: db.timestamp };
}

function toJournalEntry(db: DbJournal): JournalEntry {
  return { id: db.id, entry: db.entry, state: db.state as BeepoState, emotions: db.emotions, timestamp: db.timestamp };
}

function toThought(db: DbThought): Thought {
  return { id: db.id, thought: db.thought, state: db.state as BeepoState, timestamp: db.timestamp };
}

function toDialogue(db: DbDialogue): DialogueEntry {
  return { id: db.id, speech: db.speech, targetPerson: db.target_person, state: db.state as BeepoState, timestamp: db.timestamp };
}

export async function loadPersons(): Promise<PersonMemory[]> {
  const { data, error } = await supabase.from('beepo_persons').select('*').order('created_at', { ascending: true });
  if (error) { console.error('loadPersons:', error); return []; }
  return (data as DbPerson[]).map(toPersonMemory);
}

export async function loadObjects(): Promise<ObjectMemory[]> {
  const { data, error } = await supabase.from('beepo_objects').select('*').order('created_at', { ascending: true });
  if (error) { console.error('loadObjects:', error); return []; }
  return (data as DbObject[]).map(toObjectMemory);
}

export async function loadLocations(): Promise<LocationMemory[]> {
  const { data, error } = await supabase.from('beepo_locations').select('*').order('created_at', { ascending: true });
  if (error) { console.error('loadLocations:', error); return []; }
  return (data as DbLocation[]).map(toLocationMemory);
}

export async function loadEvents(limit = 50): Promise<EventMemory[]> {
  const { data, error } = await supabase.from('beepo_events').select('*').order('timestamp', { ascending: false }).limit(limit);
  if (error) { console.error('loadEvents:', error); return []; }
  return (data as DbEvent[]).map(toEventMemory);
}

export async function loadJournal(limit = 50): Promise<JournalEntry[]> {
  const { data, error } = await supabase.from('beepo_journal').select('*').order('timestamp', { ascending: false }).limit(limit);
  if (error) { console.error('loadJournal:', error); return []; }
  return (data as DbJournal[]).map(toJournalEntry);
}

export async function loadThoughts(limit = 50): Promise<Thought[]> {
  const { data, error } = await supabase.from('beepo_thoughts').select('*').order('timestamp', { ascending: false }).limit(limit);
  if (error) { console.error('loadThoughts:', error); return []; }
  return (data as DbThought[]).map(toThought);
}

export async function loadDialogue(limit = 50): Promise<DialogueEntry[]> {
  const { data, error } = await supabase.from('beepo_dialogue').select('*').order('timestamp', { ascending: false }).limit(limit);
  if (error) { console.error('loadDialogue:', error); return []; }
  return (data as DbDialogue[]).map(toDialogue);
}

export async function addOrUpdatePerson(
  name: string,
  trustDelta: number,
  comfortDelta: number,
  isPositive: boolean,
): Promise<PersonMemory | null> {
  const { data: existing } = await supabase.from('beepo_persons').select('*').eq('name', name).maybeSingle();

  if (existing) {
    const p = toPersonMemory(existing as DbPerson);
    p.trust = Math.max(0, Math.min(100, p.trust + trustDelta));
    p.comfort = Math.max(0, Math.min(100, p.comfort + comfortDelta));
    if (isPositive) p.positiveEncounters++;
    else p.negativeEncounters++;
    p.lastSeenTimestamp = new Date().toISOString();

    const { error } = await supabase.from('beepo_persons').update({
      trust: p.trust, comfort: p.comfort,
      positive_encounters: p.positiveEncounters, negative_encounters: p.negativeEncounters,
      last_seen_timestamp: p.lastSeenTimestamp, notes: p.notes,
    }).eq('id', p.id);
    if (error) console.error('update person:', error);
    return p;
  }

  const newPerson = {
    name,
    trust: Math.max(0, Math.min(100, 50 + trustDelta)),
    comfort: Math.max(0, Math.min(100, 50 + comfortDelta)),
    positive_encounters: isPositive ? 1 : 0,
    negative_encounters: isPositive ? 0 : 1,
    last_seen_timestamp: new Date().toISOString(),
    notes: [] as string[],
  };
  const { data, error } = await supabase.from('beepo_persons').insert(newPerson).select().maybeSingle();
  if (error) { console.error('insert person:', error); return null; }
  return toPersonMemory(data as DbPerson);
}

export async function saveJournalEntry(entry: string, state: BeepoState, emotions: Emotions): Promise<void> {
  const { error } = await supabase.from('beepo_journal').insert({
    entry, state,
    emotions: { stress: emotions.stress, anxiety: emotions.anxiety, trust: emotions.trust, comfort: emotions.comfort },
  });
  if (error) console.error('saveJournalEntry:', error);
}

export async function saveThought(thought: string, state: BeepoState): Promise<void> {
  const { error } = await supabase.from('beepo_thoughts').insert({ thought, state });
  if (error) console.error('saveThought:', error);
}

export async function saveDialogue(speech: string, state: BeepoState, targetPerson: string | null): Promise<void> {
  const { error } = await supabase.from('beepo_dialogue').insert({ speech, state, target_person: targetPerson });
  if (error) console.error('saveDialogue:', error);
}

export async function saveEvent(eventType: string, description: string, emotionalImpact: Record<string, number>): Promise<void> {
  const { error } = await supabase.from('beepo_events').insert({
    event_type: eventType, description, emotional_impact: emotionalImpact,
  });
  if (error) console.error('saveEvent:', error);
}
