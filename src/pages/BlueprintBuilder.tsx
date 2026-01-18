import { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader } from '@/components/common/Card';
import Button from '@/components/common/Button';
import { useBlueprintStore, FIELD_TYPES, clampPos } from '@/store/blueprintStore';
import type { FieldType } from '@/models/Field';
import BlueprintCanvas from '@/components/Blueprint/BlueprintCanvas';
import FieldList from '@/components/Blueprint/FieldList';

export default function BlueprintBuilder() {
  const { blueprints, createBlueprint, renameBlueprint, deleteBlueprint, addField, updateField, removeField } = useBlueprintStore();
  const [selectedId, setSelectedId] = useState<string | null>(blueprints[0]?.id ?? null);
  const selected = useMemo(() => blueprints.find((b) => b.id === selectedId) ?? null, [blueprints, selectedId]);

  // New blueprint
  const [newName, setNewName] = useState('');

  // New field draft
  const [draftType, setDraftType] = useState<FieldType>('text');
  const [draftLabel, setDraftLabel] = useState('');
  const [placing, setPlacing] = useState(false);

  return (
    <div className="grid">
      <Card>
        <CardHeader title="Blueprints" right={<span className="muted">Create reusable contract templates</span>} />
        <CardContent>
          <div className="row" style={{ flexWrap: 'wrap' }}>
            <input
              className="input"
              placeholder="New blueprint name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              style={{ maxWidth: 320 }}
            />
            <Button
              variant="primary"
              onClick={() => {
                const bp = createBlueprint(newName);
                setNewName('');
                setSelectedId(bp.id);
              }}
            >
              + Create
            </Button>
            <span className="muted" style={{ marginLeft: 'auto' }}>
              Tip: add fields, then click on the page to place them.
            </span>
          </div>

          <div style={{ marginTop: 12, overflowX: 'auto' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Fields</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {blueprints.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="muted" style={{ padding: 14 }}>
                      No blueprints yet.
                    </td>
                  </tr>
                ) : (
                  blueprints.map((b) => (
                    <tr key={b.id} style={b.id === selectedId ? { background: 'rgba(0,0,0,0.02)' } : undefined}>
                      <td style={{ fontWeight: 700 }}>{b.name}</td>
                      <td>{b.fields.length}</td>
                      <td>{new Date(b.createdAt).toLocaleString()}</td>
                      <td>
                        <div className="row" style={{ flexWrap: 'wrap' }}>
                          <Button small onClick={() => setSelectedId(b.id)}>
                            Open
                          </Button>
                          <Button
                            small
                            variant="danger"
                            onClick={() => {
                              if (!confirm(`Delete blueprint "${b.name}"?`)) return;
                              deleteBlueprint(b.id);
                              if (selectedId === b.id) setSelectedId(blueprints.filter((x) => x.id !== b.id)[0]?.id ?? null);
                            }}
                          >
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader title="Blueprint Editor" right={selected ? <span className="muted">ID: {selected.id}</span> : undefined} />
        <CardContent>
          {!selected ? (
            <div className="muted">Create or select a blueprint to start.</div>
          ) : (
            <div className="grid" style={{ gridTemplateColumns: '1.4fr 1fr' }}>
              <div className="stack">
                <div className="row" style={{ alignItems: 'flex-end', flexWrap: 'wrap' }}>
                  <div style={{ flex: 1, minWidth: 240 }}>
                    <label className="muted" style={{ fontSize: 12 }}>
                      Blueprint name
                    </label>
                    <input
                      className="input"
                      value={selected.name}
                      onChange={(e) => renameBlueprint(selected.id, e.target.value)}
                    />
                  </div>

                  <div style={{ width: 180 }}>
                    <label className="muted" style={{ fontSize: 12 }}>
                      Field type
                    </label>
                    <select className="select" value={draftType} onChange={(e) => setDraftType(e.target.value as FieldType)}>
                      {FIELD_TYPES.map((t) => (
                        <option key={t.value} value={t.value}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div style={{ flex: 1, minWidth: 220 }}>
                    <label className="muted" style={{ fontSize: 12 }}>
                      Field label
                    </label>
                    <input
                      className="input"
                      placeholder="e.g., Client Name"
                      value={draftLabel}
                      onChange={(e) => setDraftLabel(e.target.value)}
                    />
                  </div>

                  <Button
                    variant={placing ? 'primary' : 'secondary'}
                    onClick={() => {
                      if (!draftLabel.trim()) {
                        alert('Please enter a label for the field.');
                        return;
                      }
                      setPlacing((v) => !v);
                    }}
                  >
                    {placing ? 'Click on Page…' : 'Place on Page'}
                  </Button>

                  <Button
                    variant="danger"
                    onClick={() => {
                      if (!confirm(`Delete blueprint "${selected.name}"?`)) return;
                      deleteBlueprint(selected.id);
                      setSelectedId(blueprints.filter((x) => x.id !== selected.id)[0]?.id ?? null);
                    }}
                  >
                    Delete Blueprint
                  </Button>
                </div>

                <BlueprintCanvas
                  blueprint={selected}
                  placing={placing}
                  onPlace={(pos) => {
                    addField(selected.id, {
                      type: draftType,
                      label: draftLabel.trim(),
                      position: clampPos(pos),
                    });
                    setPlacing(false);
                    setDraftLabel('');
                  }}
                  onMove={(fieldId, delta) => {
                    const f = selected.fields.find((x) => x.id === fieldId);
                    if (!f) return;
                    updateField(selected.id, fieldId, { position: clampPos({ x: f.position.x + delta.x, y: f.position.y + delta.y }) });
                  }}
                />
              </div>

              <FieldList
                blueprint={selected}
                onUpdate={(fieldId, patch) => updateField(selected.id, fieldId, patch)}
                onRemove={(fieldId) => removeField(selected.id, fieldId)}
              />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
