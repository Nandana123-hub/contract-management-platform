import { create } from 'zustand';
import type { Contract, ContractStatus } from '@/models/Contract';
import type { Field } from '@/models/Field';
import { loadFromStorage, saveToStorage } from '@/utils/storage';
import { canTransition } from '@/utils/lifecycle';

const STORAGE_KEY = 'cmp_contracts_v1';

type ContractState = {
  contracts: Contract[];
  createContract: (args: {
    name: string;
    blueprintId: string;
    blueprintName: string;
    fields: Field[];
  }) => Contract;
  updateContractFields: (id: string, fields: Field[]) => void;
  transitionStatus: (id: string, next: ContractStatus) => { ok: boolean; error?: string };
  reset: () => void;
};

function uid(prefix = 'id') {
  return `${prefix}_${Math.random().toString(16).slice(2)}_${Date.now().toString(16)}`;
}

function nowIso() {
  return new Date().toISOString();
}

const initial: Contract[] = loadFromStorage<Contract[]>(STORAGE_KEY, []);

export const useContractStore = create<ContractState>((set, get) => ({
  contracts: initial,

  createContract: ({ name, blueprintId, blueprintName, fields }) => {
    const c: Contract = {
      id: uid('ct'),
      name: name.trim() || 'Untitled Contract',
      blueprintId,
      blueprintName,
      fields: fields.map((f) => ({ ...f })),
      status: 'CREATED',
      createdAt: nowIso(),
    };
    const next = [c, ...get().contracts];
    saveToStorage(STORAGE_KEY, next);
    set({ contracts: next });
    return c;
  },

  updateContractFields: (id, fields) => {
    const current = get().contracts.find((c) => c.id === id);
    if (!current) return;
    if (current.status === 'LOCKED' || current.status === 'REVOKED') {
      return;
    }
    const next = get().contracts.map((c) => (c.id === id ? { ...c, fields } : c));
    saveToStorage(STORAGE_KEY, next);
    set({ contracts: next });
  },

  transitionStatus: (id, nextStatus) => {
    const current = get().contracts.find((c) => c.id === id);
    if (!current) return { ok: false, error: 'Contract not found' };
    if (!canTransition(current.status, nextStatus)) {
      return { ok: false, error: `Invalid transition: ${current.status} → ${nextStatus}` };
    }
    const next = get().contracts.map((c) => (c.id === id ? { ...c, status: nextStatus } : c));
    saveToStorage(STORAGE_KEY, next);
    set({ contracts: next });
    return { ok: true };
  },

  reset: () => {
    saveToStorage(STORAGE_KEY, [] as Contract[]);
    set({ contracts: [] });
  },
}));
