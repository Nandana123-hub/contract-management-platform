import { create } from 'zustand';
import type { Blueprint } from '@/models/Blueprint';
import type { Field, FieldType, FieldPosition } from '@/models/Field';
import { loadFromStorage, saveToStorage } from '@/utils/storage';

const STORAGE_KEY = 'cmp_blueprints_v1';

type BlueprintState = {
  blueprints: Blueprint[];
  createBlueprint: (name: string) => Blueprint;
  renameBlueprint: (id: string, name: string) => void;
  deleteBlueprint: (id: string) => void;
  addField: (blueprintId: string, field: Omit<Field, 'id'>) => void;
  updateField: (blueprintId: string, fieldId: string, patch: Partial<Field>) => void;
  removeField: (blueprintId: string, fieldId: string) => void;
  reset: () => void;
};

function uid(prefix = 'id') {
  return `${prefix}_${Math.random().toString(16).slice(2)}_${Date.now().toString(16)}`;
}

function nowIso() {
  return new Date().toISOString();
}

const initial: Blueprint[] = loadFromStorage<Blueprint[]>(STORAGE_KEY, []);

export const useBlueprintStore = create<BlueprintState>((set, get) => ({
  blueprints: initial,

  createBlueprint: (name) => {
    const bp: Blueprint = { id: uid('bp'), name: name.trim() || 'Untitled Blueprint', fields: [], createdAt: nowIso() };
    const next = [bp, ...get().blueprints];
    saveToStorage(STORAGE_KEY, next);
    set({ blueprints: next });
    return bp;
  },

  renameBlueprint: (id, name) => {
    const next = get().blueprints.map((b) => (b.id === id ? { ...b, name: name.trim() || b.name } : b));
    saveToStorage(STORAGE_KEY, next);
    set({ blueprints: next });
  },

  deleteBlueprint: (id) => {
    const next = get().blueprints.filter((b) => b.id !== id);
    saveToStorage(STORAGE_KEY, next);
    set({ blueprints: next });
  },

  addField: (blueprintId, field) => {
    const next = get().blueprints.map((b) =>
      b.id === blueprintId
        ? { ...b, fields: [...b.fields, { ...field, id: uid('f') }] }
        : b
    );
    saveToStorage(STORAGE_KEY, next);
    set({ blueprints: next });
  },

  updateField: (blueprintId, fieldId, patch) => {
    const next = get().blueprints.map((b) => {
      if (b.id !== blueprintId) return b;
      return {
        ...b,
        fields: b.fields.map((f) => (f.id === fieldId ? { ...f, ...patch } : f)),
      };
    });
    saveToStorage(STORAGE_KEY, next);
    set({ blueprints: next });
  },

  removeField: (blueprintId, fieldId) => {
    const next = get().blueprints.map((b) =>
      b.id === blueprintId ? { ...b, fields: b.fields.filter((f) => f.id !== fieldId) } : b
    );
    saveToStorage(STORAGE_KEY, next);
    set({ blueprints: next });
  },

  reset: () => {
    saveToStorage(STORAGE_KEY, [] as Blueprint[]);
    set({ blueprints: [] });
  },
}));

export function clampPos(pos: FieldPosition): FieldPosition {
  return {
    x: Math.max(0, Math.min(100, pos.x)),
    y: Math.max(0, Math.min(100, pos.y)),
  };
}

export const FIELD_TYPES: { value: FieldType; label: string }[] = [
  { value: 'text', label: 'Text' },
  { value: 'date', label: 'Date' },
  { value: 'signature', label: 'Signature' },
  { value: 'checkbox', label: 'Checkbox' },
];
