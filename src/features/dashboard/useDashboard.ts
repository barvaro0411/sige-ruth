import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../auth/AuthContext';
import { PERMISSIONS } from '../../auth/permissions';
import { useSede } from '../../auth/SedeContext';
import { DashboardService } from '../../services/dashboardService';

export function useDashboard() {
  const { sede } = useSede();
  const { user, can } = useAuth();
  const verMatricula = can(PERMISSIONS.VIEW_STUDENTS);
  return useQuery({
    queryKey: ['dashboard', sede.id, user?.id, user?.rol],
    queryFn: () => DashboardService.getStats(sede.id, verMatricula),
    enabled: !!user && (can(PERMISSIONS.VIEW_DASHBOARD)
      || can(PERMISSIONS.CONFIRM_MATERIAL_DELIVERY)),
    staleTime: 60_000,
    refetchOnWindowFocus: true,
  });
}
