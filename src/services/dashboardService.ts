import { supabase } from '../db/database';
import { OperacionesService } from './operacionesService';
import { SCHOOL } from '../constants';

export interface DashboardStats {
  totalEstudiantes: number;
  cuposOcupados: number;
  porNivel: { mm: number; nt1: number; nt2: number };
  solicitudesPendientes: number;
  mantencionesAbiertas: number;
  permisosPendientes: number;
  productosBajoMinimo: number;
}

async function nivelesActivos(sedeId: string) {
  const { data, error } = await supabase
    .from('estudiantes')
    .select('nivel')
    .eq('sede_id', sedeId)
    .eq('activo', true);

  if (error) throw error;
  if (!data) throw new Error('No se recibió la matrícula de la sede.');
  return data;
}

export const DashboardService = {
  async getStats(sedeId: string, verMatricula: boolean): Promise<DashboardStats> {
    // La vista de Operaciones ya contempla compras parciales, entregas,
    // mantenciones hasta su cierre y existencias activas de la bodega común.
    const [panel, lista] = await Promise.all([
      OperacionesService.getPanel(sedeId),
      verMatricula ? nivelesActivos(sedeId) : [],
    ]);
    if (!panel || ![
      panel.materialesPorRevisar, panel.materialesPorComprar, panel.materialesPorEntregar,
      panel.mantencionesAbiertas, panel.permisosPorResolver,
      panel.productosAgotados, panel.productosBajoMinimo,
    ].every(Number.isFinite)) {
      throw new Error('No se recibió un resumen completo para esta sede.');
    }

    return {
      totalEstudiantes: lista.length,
      cuposOcupados: SCHOOL.capacidadTotal > 0
        ? Math.round(lista.length * 100 / SCHOOL.capacidadTotal) : 0,
      porNivel: {
        mm: lista.filter(e => e.nivel === 'Medio Mayor').length,
        nt1: lista.filter(e => e.nivel === 'NT1').length,
        nt2: lista.filter(e => e.nivel === 'NT2').length,
      },
      solicitudesPendientes: panel.materialesPorRevisar + panel.materialesPorComprar + panel.materialesPorEntregar,
      mantencionesAbiertas: panel.mantencionesAbiertas,
      permisosPendientes: panel.permisosPorResolver,
      productosBajoMinimo: panel.productosAgotados + panel.productosBajoMinimo,
    };
  },
};
