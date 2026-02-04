import { Routes, Route, Navigate } from "react-router-dom";

import PublicLayout from "./layouts/PublicLayout";
import AdminLayout from "./layouts/AdminLayout";
import KioskLayout from "./layouts/KioskLayout";
import DisplayLayout from "./layouts/DisplayLayout";

import Home from "./pages/Home";
import Services from "./pages/Services";
import Track from "./pages/Track";
import Info from "./pages/Info";
import FormRouter from "./pages/FormRouter";
import DevDbTest from "./pages/DevDbTest";

import KioskHome from "./pages/kiosk/KioskHome";
import KioskForm from "./pages/kiosk/KioskForm";
import KioskSuccess from "./pages/kiosk/KioskSuccess";

import Login from "./pages/admin/Login";
import Dashboard from "./pages/admin/Dashboard";
import TicketsList from "./pages/admin/TicketsList";
import TicketDetail from "./pages/admin/TicketDetail";
import CmsHome from "./pages/admin/CmsHome";
import CmsCategories from "./pages/admin/CmsCategories";
import CmsItems from "./pages/admin/CmsItems";
import CmsNotices from "./pages/admin/CmsNotices";
import CmsInfo from "./pages/admin/CmsInfo";
import PetugasManagement from "./pages/admin/PetugasManagement";

import DisplayInfo from "./pages/display/DisplayInfo";
import RoomDisplay from "./pages/display/RoomDisplay";


export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/layanan" element={<Services />} />
        <Route path="/form/:serviceType" element={<FormRouter />} />
        <Route path="/lacak" element={<Track />} />
        <Route path="/info" element={<Info />} />
        <Route path="/dev/db-test" element={<DevDbTest />} />
      </Route>

      <Route path="/kiosk" element={<KioskLayout />}>
        <Route index element={<Navigate to="/kiosk/registrasi" replace />} />
        <Route path="registrasi" element={<KioskHome />} />
        <Route path="registrasi/form" element={<KioskForm />} />
        <Route path="registrasi/sukses" element={<KioskSuccess />} />
      </Route>

      <Route path="/display" element={<DisplayLayout />}>
        <Route index element={<Navigate to="/display/info" replace />} />
        <Route path="info" element={<DisplayInfo />} />
        <Route path="ruang" element={<RoomDisplay />} />
      </Route>

      <Route path="/admin" element={<AdminLayout />}>
        <Route path="login" element={<Login />} />
        <Route path="dashboard" element={<Dashboard />} />
        
        {/* Ticket Management */}
        <Route path="tickets" element={<TicketsList />} />
        <Route path="tickets/:id" element={<TicketDetail />} />
        
        {/* CMS Routes */}
        <Route path="cms" element={<CmsHome />} />
        <Route path="cms/categories" element={<CmsCategories />} />
        <Route path="cms/items" element={<CmsItems />} />
        <Route path="cms/notices" element={<CmsNotices />} />
        <Route path="cms/info" element={<CmsInfo />} />

        {/* User Management */}
        <Route path="petugas" element={<PetugasManagement />} />

        <Route index element={<Navigate to="/admin/dashboard" replace />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
