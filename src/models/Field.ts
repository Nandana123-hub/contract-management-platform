export type FieldType = 'text' | 'date' | 'signature' | 'checkbox';

export interface FieldPosition {
  x: number; // 0..100 (percentage)
  y: number; // 0..100 (percentage)
}

export interface Field {
  id: string;
  type: FieldType;
  label: string;
  position: FieldPosition;
  value?: string | boolean;
}
