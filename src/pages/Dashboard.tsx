import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader } from '@/components/common/Card';
import Button from '@/components/common/Button';
import Badge from '@/components/common/Badge';
import { useContractStore } from '@/store/contractStore';
import type { Contract, ContractStatus } from '@/models/Contract';
import { nextPrimaryAction } from '@/utils/lifecycle';

const FILTERS = ['All', 'Active', 'Pending', 'Signed', 'Revoked'] as const;
type Filter = (typeof FILTERS)[number];

function statusTone(s: ContractStatus): 'neutral' | 'good' | 'warn' | 'bad' {
  if (s === 'LOCKED') return 'good';
  if (s === 'SIGNED') return 'good';
  if (s === 'SENT') return 'warn';
  if (s === 'APPROVED') return 'warn';
  if (s === 'REVOKED') return 'bad';
  return 'neutral';
}

function matchesFilter(c: Contract, f: Filter): boolean {
  switch (f) {
    case 'All':
      return true;
    case 'Active':
      return c.status === 'APPROVED' || c.status === 'SENT';
    case 'Pending':
      return c.status === 'CREATED';
    case 'Signed':
      return c.status === 'SIGNED' || c.status === 'LOCKED';
    case 'Revoked':
      return c.status === 'REVOKED';
  }
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { contracts, transitionStatus } = useContractStore();
  const [filter, setFilter] = useState<Filter>('All');

  const visible = useMemo(() => contracts.filter((c) => matchesFilter(c, filter)), [contracts, filter]);

  return (
    <div className="grid">
      <Card>
        <CardHeader
          title="Contracts Dashboard"
          right={
            <div className="row">
              <Link to="/contracts/new">
                <Button variant="primary">+ Create Contract</Button>
              </Link>
              <Link to="/blueprints">
                <Button>Manage Blueprints</Button>
              </Link>
            </div>
          }
        />
        <CardContent>
          <div className="row" style={{ flexWrap: 'wrap' }}>
            {FILTERS.map((f) => (
              <Button key={f} small variant={f === filter ? 'primary' : 'secondary'} onClick={() => setFilter(f)}>
                {f}
              </Button>
            ))}
            <span className="muted" style={{ marginLeft: 'auto' }}>
              {visible.length} shown • {contracts.length} total
            </span>
          </div>

          <div style={{ marginTop: 12, overflowX: 'auto' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Contract Name</th>
                  <th>Blueprint</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {visible.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="muted" style={{ padding: 14 }}>
                      No contracts yet. Create one from a blueprint.
                    </td>
                  </tr>
                ) : (
                  visible.map((c) => {
                    const next = nextPrimaryAction(c.status);
                    return (
                      <tr key={c.id}>
                        <td>
                          <div style={{ fontWeight: 700 }}>{c.name}</div>
                          <div className="muted" style={{ fontSize: 12 }}>
                            ID: {c.id}
                          </div>
                        </td>
                        <td>{c.blueprintName}</td>
                        <td>
                          <Badge label={c.status} tone={statusTone(c.status)} />
                        </td>
                        <td>{new Date(c.createdAt).toLocaleString()}</td>
                        <td>
                          <div className="row" style={{ flexWrap: 'wrap' }}>
                            <Button small onClick={() => navigate(`/contracts/${c.id}`)}>
                              View
                            </Button>
                            {next ? (
                              <Button
                                small
                                variant="primary"
                                onClick={() => {
                                  const res = transitionStatus(c.id, next);
                                  if (!res.ok) alert(res.error);
                                }}
                              >
                                {next}
                              </Button>
                            ) : null}
                            {c.status === 'CREATED' || c.status === 'SENT' ? (
                              <Button
                                small
                                variant="danger"
                                onClick={() => {
                                  const res = transitionStatus(c.id, 'REVOKED');
                                  if (!res.ok) alert(res.error);
                                }}
                              >
                                Revoke
                              </Button>
                            ) : null}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader title="Lifecycle Rules" />
        <CardContent>
          <div className="stack">
            <div>
              <strong>Normal flow:</strong> CREATED → APPROVED → SENT → SIGNED → LOCKED
            </div>
            <div>
              <strong>Revoked:</strong> can happen after CREATED or SENT. Revoked contracts cannot proceed.
            </div>
            <div>
              <strong>Locked:</strong> cannot be edited.
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
