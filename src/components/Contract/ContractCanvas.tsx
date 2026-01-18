import type { Contract } from '@/models/Contract';
import type { Field } from '@/models/Field';
import styles from './contractCanvas.module.css';

function FieldInput({ field, disabled, onChange }: { field: Field; disabled: boolean; onChange: (next: Field) => void }) {
  const common = {
    disabled,
    className: styles.input,
  } as const;

  switch (field.type) {
    case 'text':
      return (
        <input
          {...common}
          type="text"
          value={(field.value as string) ?? ''}
          placeholder="Enter text"
          onChange={(e) => onChange({ ...field, value: e.target.value })}
        />
      );
    case 'date':
      return (
        <input
          {...common}
          type="date"
          value={(field.value as string) ?? ''}
          onChange={(e) => onChange({ ...field, value: e.target.value })}
        />
      );
    case 'signature':
      return (
        <input
          {...common}
          type="text"
          value={(field.value as string) ?? ''}
          placeholder="Type full name as signature"
          onChange={(e) => onChange({ ...field, value: e.target.value })}
        />
      );
    case 'checkbox':
      return (
        <label className={styles.checkboxRow}>
          <input
            disabled={disabled}
            type="checkbox"
            checked={Boolean(field.value)}
            onChange={(e) => onChange({ ...field, value: e.target.checked })}
          />
          <span className={styles.checkboxLabel}>Checked</span>
        </label>
      );
  }
}

export default function ContractCanvas({
  contract,
  isLocked,
  onUpdateFields,
}: {
  contract: Contract;
  isLocked: boolean;
  onUpdateFields: (fields: Field[]) => void;
}) {
  return (
    <div className={styles.wrap}>
      <div className={styles.page}>
        {contract.fields.map((f) => (
          <div key={f.id} className={styles.field} style={{ left: `${f.position.x}%`, top: `${f.position.y}%` }}>
            <div className={styles.label}>{f.label}</div>
            <FieldInput
              field={f}
              disabled={isLocked}
              onChange={(next) => {
                const updated = contract.fields.map((x) => (x.id === next.id ? next : x));
                onUpdateFields(updated);
              }}
            />
          </div>
        ))}
      </div>
      <div className={styles.note}>
        {isLocked ? (
          <span>
            This contract is <strong>{contract.status}</strong>. Fields are read-only.
          </span>
        ) : (
          <span className="muted">Tip: fill values, then progress through lifecycle states. No skipping is allowed.</span>
        )}
      </div>
    </div>
  );
}
