import type { ContractStatus } from '@/models/Contract';

export const allowedTransitions: Record<ContractStatus, ContractStatus[]> = {
  CREATED: ['APPROVED', 'REVOKED'],
  APPROVED: ['SENT'],
  SENT: ['SIGNED', 'REVOKED'],
  SIGNED: ['LOCKED'],
  LOCKED: [],
  REVOKED: [],
};

export function canTransition(current: ContractStatus, next: ContractStatus): boolean {
  return allowedTransitions[current].includes(next);
}

export const statusOrder: ContractStatus[] = [
  'CREATED',
  'APPROVED',
  'SENT',
  'SIGNED',
  'LOCKED',
  'REVOKED',
];

export function nextPrimaryAction(status: ContractStatus): ContractStatus | null {
  const map: Partial<Record<ContractStatus, ContractStatus>> = {
    CREATED: 'APPROVED',
    APPROVED: 'SENT',
    SENT: 'SIGNED',
    SIGNED: 'LOCKED',
  };
  return map[status] ?? null;
}

export function isTerminal(status: ContractStatus): boolean {
  return status === 'LOCKED' || status === 'REVOKED';
}
