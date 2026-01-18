import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from '@/components/common/Layout';
import Dashboard from '@/pages/Dashboard';
import BlueprintBuilder from '@/pages/BlueprintBuilder';
import CreateContract from '@/pages/CreateContract';
import ContractView from '@/pages/ContractView';

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/blueprints" element={<BlueprintBuilder />} />
        <Route path="/contracts/new" element={<CreateContract />} />
        <Route path="/contracts/:id" element={<ContractView />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Layout>
  );
}
