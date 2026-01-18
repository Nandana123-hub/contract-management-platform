import { useMemo } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Card, CardContent, CardHeader } from '@/components/common/Card';
import Button from '@/components/common/Button';
import Badge from '@/components/common/Badge';
import { useContractStore } from '@/store/contractStore';
import type { ContractStatus } from '@/models/Contract';
import { allowedTransitions, isTerminal } from '@/utils/lifecycle';
import ContractCanvas from '@/components/Contract/ContractCanvas';

function tone(status: ContractStatus): 'neutral' | 'good' | 'warn' | 'bad' {
  if (status === 'LOCKED') return 'good';
  if (status === 'SIGNED') return 'good';
  if (status === 'REVOKED') return 'bad';
  if (status === 'SENT' || status === 'APPROVED') return 'warn';
  return 'neutral';
}

export default function ContractView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { contracts, updateContractFields, transitionStatus } = useContractStore();

  const contract = useMemo(() => contracts.find((c) => c.id === id) ?? null, [contracts, id]);

  if (!contract) {
    return (
      <Card>
        <CardHeader title="Contract Not Found" />
        <CardContent>
          <div className="stack">
            <div className="muted">No contract exists with this id.</div>
            <Button variant="primary" onClick={() => navigate('/dashboard')}>
              Back to Dashboard
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  const locked = isTerminal(contract.status);
  const nextOptions = allowedTransitions[contract.status];

  return (
    <div className="grid" style={{ gridTemplateColumns: '1.6fr 1fr' }}>
      <Card>
        <CardHeader
          title={contract.name}
          right={
            <div className="row" style={{ flexWrap: 'wrap' }}>
              <Link to="/dashboard">
                <Button small>Dashboard</Button>
              </Link>
              <Link to="/contracts/new">
                <Button small variant="primary">
                  + New Contract
                </Button>
              </Link>
            </div>
          }
        />
        <CardContent>
          <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
            <div className="stack" style={{ gap: 4 }}>
              <div className="muted">Blueprint: <strong>{contract.blueprintName}</strong></div>
              <div className="muted">Created: {new Date(contract.createdAt).toLocaleString()}</div>
            </div>
            <Badge label={contract.status} tone={tone(contract.status)} />
          </div>

          <div style={{ marginTop: 12 }}>
            <ContractCanvas
              contract={contract}
              isLocked={locked}
              onUpdateFields={(fields) => updateContractFields(contract.id, fields)}
            />
          </div>
        </CardContent>
      </Card>

      <div className="grid">
        <Card>
          <CardHeader title="Lifecycle Actions" right={<span className="muted">No skipping allowed</span>} />
          <CardContent>
            <div className="stack">
              {locked ? (
                <div>
                  This contract is <strong>{contract.status}</strong>. No further transitions allowed.
                </div>
              ) : (
                <>
                  <div className="muted" style={{ fontSize: 12 }}>
                    Allowed next states from <strong>{contract.status}</strong>:
                  </div>
                  <div className="row" style={{ flexWrap: 'wrap' }}>
                    {nextOptions.map((s) => (
                      <Button
                        key={s}
                        variant={s === 'REVOKED' ? 'danger' : 'primary'}
                        onClick={() => {
                          const res = transitionStatus(contract.id, s);
                          if (!res.ok) alert(res.error);
                        }}
                      >
                        {s}
                      </Button>
                    ))}
                    {nextOptions.length === 0 ? <span className="muted">None</span> : null}
                  </div>

                  <div style={{ marginTop: 10, fontSize: 12 }} className="muted">
                    <strong>Rules:</strong> Revoked can happen after CREATED or SENT. Locked cannot be edited.
                  </div>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader title="Field Values" />
          <CardContent>
            <div className="stack">
              {contract.fields.map((f) => (
                <div key={f.id} style={{ border: '1px solid var(--border)', borderRadius: 14, padding: 10 }}>
                  <div style={{ fontWeight: 800 }}>{f.label}</div>
                  <div className="muted" style={{ fontSize: 12 }}>
                    {f.type.toUpperCase()}
                  </div>
                  <div style={{ marginTop: 8 }}>
                    {f.type === 'checkbox' ? String(Boolean(f.value)) : String(f.value ?? '')}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
