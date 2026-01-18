import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader } from '@/components/common/Card';
import Button from '@/components/common/Button';
import { useBlueprintStore } from '@/store/blueprintStore';
import { useContractStore } from '@/store/contractStore';

export default function CreateContract() {
  const navigate = useNavigate();
  const { blueprints } = useBlueprintStore();
  const { createContract } = useContractStore();

  const [selectedBpId, setSelectedBpId] = useState<string>(blueprints[0]?.id ?? '');
  const selectedBp = useMemo(() => blueprints.find((b) => b.id === selectedBpId) ?? null, [blueprints, selectedBpId]);

  const [name, setName] = useState('');

  return (
    <div className="grid">
      <Card>
        <CardHeader title="Create Contract" right={<span className="muted">Generate a contract from an existing blueprint</span>} />
        <CardContent>
          {blueprints.length === 0 ? (
            <div className="stack">
              <div className="muted">You need at least one blueprint to create a contract.</div>
              <Button variant="primary" onClick={() => navigate('/blueprints')}>Go to Blueprints</Button>
            </div>
          ) : (
            <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', alignItems: 'end' }}>
              <div>
                <label className="muted" style={{ fontSize: 12 }}>
                  Contract name
                </label>
                <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., NDA - ACME" />
              </div>

              <div>
                <label className="muted" style={{ fontSize: 12 }}>
                  Blueprint
                </label>
                <select className="select" value={selectedBpId} onChange={(e) => setSelectedBpId(e.target.value)}>
                  {blueprints.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} ({b.fields.length} fields)
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ gridColumn: '1 / -1' }}>
                <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
                  <div className="muted">
                    {selectedBp ? (
                      <span>
                        This contract will inherit <strong>{selectedBp.fields.length}</strong> fields from <strong>{selectedBp.name}</strong>.
                      </span>
                    ) : null}
                  </div>
                  <Button
                    variant="primary"
                    onClick={() => {
                      if (!selectedBp) return;
                      const c = createContract({
                        name,
                        blueprintId: selectedBp.id,
                        blueprintName: selectedBp.name,
                        fields: selectedBp.fields,
                      });
                      navigate(`/contracts/${c.id}`);
                    }}
                  >
                    Create Contract
                  </Button>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {selectedBp ? (
        <Card>
          <CardHeader title="Blueprint Preview" />
          <CardContent>
            <div className="muted" style={{ marginBottom: 10 }}>
              Fields (position in % of page):
            </div>
            <table className="table">
              <thead>
                <tr>
                  <th>Label</th>
                  <th>Type</th>
                  <th>X</th>
                  <th>Y</th>
                </tr>
              </thead>
              <tbody>
                {selectedBp.fields.map((f) => (
                  <tr key={f.id}>
                    <td style={{ fontWeight: 700 }}>{f.label}</td>
                    <td>{f.type.toUpperCase()}</td>
                    <td>{f.position.x.toFixed(1)}%</td>
                    <td>{f.position.y.toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
