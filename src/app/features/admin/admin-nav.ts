import { DashboardNavItem } from '../../shared/dashboard-layout/dashboard-layout.component';

export const ADMIN_NAV: DashboardNavItem[] = [
  { label: 'Dashboard', icon: 'dashboard', route: '/admin' },
  { label: 'Users', icon: 'group', route: '/admin/users' },
  { label: 'Donors', icon: 'volunteer_activism', route: '/admin/donors' },
  { label: 'Blood Units', icon: 'bloodtype', route: '/admin/blood-units' },
  { label: 'Blood Requests', icon: 'assignment', route: '/admin/blood-requests' },
  { label: 'Messages', icon: 'mail', route: '/admin/messages' }
];
