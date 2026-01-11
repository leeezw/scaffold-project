import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthContext } from './hooks/AuthProvider.jsx';
import Login from './pages/Login.jsx';
import UserList from './pages/UserList.jsx';
import RoleList from './pages/RoleList.jsx';
import PermissionList from './pages/PermissionList.jsx';
import SessionList from './pages/SessionList.jsx';
import NotificationCenter from './pages/NotificationCenter.jsx';
import Profile from './pages/Profile.jsx';
import ComponentShowcase from './pages/ComponentShowcase.jsx';
import EquipmentList from './pages/EquipmentList.jsx';
import RentalOrderList from './pages/RentalOrderList.jsx';
import EquipmentCategoryList from './pages/EquipmentCategoryList.jsx';
import CustomerList from './pages/CustomerList.jsx';
import AppLayout from './components/AppLayout.jsx';

function PrivateRoute({ children }) {
  const { token } = useAuthContext();
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/"
        element={(
          <PrivateRoute>
            <AppLayout />
          </PrivateRoute>
        )}
      >
        <Route index element={<UserList />} />
        <Route path="roles" element={<RoleList />} />
        <Route path="permissions" element={<PermissionList />} />
        <Route path="sessions" element={<SessionList />} />
        <Route path="notifications" element={<NotificationCenter />} />
        <Route path="profile" element={<Profile />} />
        <Route path="components" element={<ComponentShowcase />} />
        <Route path="equipments" element={<EquipmentList />} />
        <Route path="equipment-categories" element={<EquipmentCategoryList />} />
        <Route path="rental-orders" element={<RentalOrderList />} />
        <Route path="customers" element={<CustomerList />} />
      </Route>
    </Routes>
  );
}
