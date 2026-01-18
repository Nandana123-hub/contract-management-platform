import { useMemo, useRef, useState } from 'react';
import type { Blueprint } from '@/models/Blueprint';
import Button from '@/components/common/Button';
import styles from './canvas.module.css';

export default function BlueprintCanvas({
  blueprint,
  placing,
  onPlace,
  onMove,
}: {
  blueprint: Blueprint;
  placing: boolean;
  onPlace: (pos: { x: number; y: number }) => void;
  onMove: (fieldId: string, delta: { x: number; y: number }) => void;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null);

  const selectedField = useMemo(() => blueprint.fields.find((f) => f.id === selectedFieldId) ?? null, [blueprint.fields, selectedFieldId]);

  function handleClick(e: React.MouseEvent) {
    if (!placing) return;
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    const yPct = ((e.clientY - rect.top) / rect.height) * 100;
    onPlace({ x: xPct, y: yPct });
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.hint}>
        {placing ? (
          <span>
            Placing mode: click anywhere on the page to drop the field.{' '}
            <span className="kbd">Esc</span> to cancel.
          </span>
        ) : (
          <span className="muted">Click a field to select it. Use move controls to adjust position.</span>
        )}
      </div>

      <div
        ref={ref}
        className={[styles.page, placing ? styles.placing : ''].join(' ')}
        onClick={handleClick}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setSelectedFieldId(null);
        }}
      >
        {blueprint.fields.map((f) => (
          <div
            key={f.id}
            className={[styles.field, selectedFieldId === f.id ? styles.selected : ''].join(' ')}
            style={{ left: `${f.position.x}%`, top: `${f.position.y}%` }}
            onClick={(e) => {
              e.stopPropagation();
              setSelectedFieldId(f.id);
            }}
          >
            <div className={styles.fieldLabel}>{f.label}</div>
            <div className={styles.fieldMeta}>{f.type.toUpperCase()}</div>
          </div>
        ))}

        {selectedField ? (
          <div className={styles.controls}>
            <div className="row" style={{ flexWrap: 'wrap' }}>
              <span className="muted" style={{ fontSize: 12 }}>
                Selected: <strong>{selectedField.label}</strong>
              </span>
              <Button small onClick={() => onMove(selectedField.id, { x: -2, y: 0 })}>←</Button>
              <Button small onClick={() => onMove(selectedField.id, { x: 2, y: 0 })}>→</Button>
              <Button small onClick={() => onMove(selectedField.id, { x: 0, y: -2 })}>↑</Button>
              <Button small onClick={() => onMove(selectedField.id, { x: 0, y: 2 })}>↓</Button>
              <Button small variant="ghost" onClick={() => setSelectedFieldId(null)}>
                Deselect
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
