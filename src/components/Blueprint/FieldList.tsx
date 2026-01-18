import type { Blueprint } from '@/models/Blueprint';
import type { Field } from '@/models/Field';
import Button from '@/components/common/Button';
import { Card, CardContent, CardHeader } from '@/components/common/Card';

export default function FieldList({
  blueprint,
  onUpdate,
  onRemove,
}: {
  blueprint: Blueprint;
  onUpdate: (fieldId: string, patch: Partial<Field>) => void;
  onRemove: (fieldId: string) => void;
}) {
  return (
    <Card>
      <CardHeader title="Fields" right={<span className="muted">{blueprint.fields.length} total</span>} />
      <CardContent>
        {blueprint.fields.length === 0 ? (
          <div className="muted">No fields yet. Add a field and place it on the page.</div>
        ) : (
          <div className="stack">
            {blueprint.fields.map((f) => (
              <div key={f.id} style={{ border: '1px solid var(--border)', borderRadius: 14, padding: 12 }}>
                <div className="row" style={{ justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ fontWeight: 800 }}>{f.label}</div>
                    <div className="muted" style={{ fontSize: 12 }}>
                      {f.type.toUpperCase()} • ({f.position.x.toFixed(1)}%, {f.position.y.toFixed(1)}%)
                    </div>
                  </div>
                  <Button small variant="danger" onClick={() => onRemove(f.id)}>
                    Remove
                  </Button>
                </div>

                <div className="grid" style={{ gridTemplateColumns: '1fr 1fr 1fr', marginTop: 10 }}>
                  <div>
                    <label className="muted" style={{ fontSize: 12 }}>
                      Label
                    </label>
                    <input className="input" value={f.label} onChange={(e) => onUpdate(f.id, { label: e.target.value })} />
                  </div>
                  <div>
                    <label className="muted" style={{ fontSize: 12 }}>
                      X (%)
                    </label>
                    <input
                      className="input"
                      type="number"
                      value={Number(f.position.x.toFixed(1))}
                      onChange={(e) => onUpdate(f.id, { position: { ...f.position, x: Number(e.target.value) } })}
                    />
                  </div>
                  <div>
                    <label className="muted" style={{ fontSize: 12 }}>
                      Y (%)
                    </label>
                    <input
                      className="input"
                      type="number"
                      value={Number(f.position.y.toFixed(1))}
                      onChange={(e) => onUpdate(f.id, { position: { ...f.position, y: Number(e.target.value) } })}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
