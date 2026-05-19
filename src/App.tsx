import { Route, Routes } from 'react-router-dom';
import PublicSite from './pages/PublicSite';
import AdminLayout from './pages/admin/AdminLayout';
import AdminOverview from './pages/admin/AdminOverview';
import AdminAppointments from './pages/admin/AdminAppointments';
import AdminServices from './pages/admin/AdminServices';
import AdminHours from './pages/admin/AdminHours';
import AdminBlockedDates from './pages/admin/AdminBlockedDates';
import AdminSettings from './pages/admin/AdminSettings';
import NotFound from './pages/NotFound';
import SupabaseStatusBanner from './components/SupabaseStatusBanner';

export default function App() {
  return (
    <>
      <SupabaseStatusBanner />
      <Routes>
        <Route path="/" element={<PublicSite />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminOverview />} />
          <Route path="appointments" element={<AdminAppointments />} />
          <Route path="services" element={<AdminServices />} />
          <Route path="hours" element={<AdminHours />} />
          <Route path="blocked" element={<AdminBlockedDates />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
