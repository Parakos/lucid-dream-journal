export type DreamTag = 'Normal' | 'Vivid' | 'Lucid' | 'Nightmare';

export interface DreamSignMatch {
  word: string;
  startIndex: number;
  endIndex: number;
}

export interface DreamEntry {
  id: string;
  title: string;
  date: string;
  narrative: string;
  lucidityLevel: number;
  tags: DreamTag[];
  detectedSigns: DreamSignMatch[];
  createdAt: string;
  updatedAt: string;
}

export type DreamFormData = Pick<
  DreamEntry,
  'title' | 'date' | 'narrative' | 'lucidityLevel' | 'tags'
>;

export interface DreamStore {
  version: 1;
  entries: DreamEntry[];
}
