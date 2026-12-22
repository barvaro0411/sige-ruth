import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DashboardService } from './dashboardService';

const { from, getPanel } = vi.hoisted(() => ({ from: vi.fn(), getPanel: vi.fn() }));
vi.mock('../db/database', () => ({ supabase: { from } }));
vi.mock('./operacionesService', () => ({ OperacionesService: { getPanel } }));

const panel = {
  materialesPorRevisar: 2, materialesPorComprar: 3, materialesPorEntregar: 4,
  mantencionesAbiertas: 5, permisosPorResolver: 6, productosAgotados: 2, productosBajoMinimo: 5,
};

function niveles(respuesta: unknown) {
  const eq = vi.fn();
  eq.mockReturnValueOnce({ eq }).mockResolvedValueOnce(respuesta);
  from.mockReturnValue({ select: () => ({ eq }) });
  return eq;
}

describe('Panel por sede', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getPanel.mockResolvedValue(panel);
  });

  it('consulta solo la matrícula activa de la sede seleccionada', async () => {
    const eq = niveles({ data: [{ nivel: 'NT1' }, { nivel: 'NT1' }, { nivel: 'Medio Mayor' }] });
    const stats = await DashboardService.getStats('segunda', true);
    expect(getPanel).toHaveBeenCalledWith('segunda');
    expect(eq.mock.calls).toEqual([['sede_id', 'segunda'], ['activo', true]]);
    expect(stats.totalEstudiantes).toBe(3);
    expect(stats.porNivel).toEqual({ mm: 1, nt1: 2, nt2: 0 });
  });

  it('suma los estados operativos sin consultar estudiantes para bodega', async () => {
    const stats = await DashboardService.getStats('primera', false);
    expect(from).not.toHaveBeenCalled();
    expect(stats).toMatchObject({ productosBajoMinimo: 7, solicitudesPendientes: 9, mantencionesAbiertas: 5, permisosPendientes: 6 });
  });

  it('distingue una sede sin estudiantes de un fallo de lectura', async () => {
    niveles({ data: [] });
    expect((await DashboardService.getStats('primera', true)).totalEstudiantes).toBe(0);
    niveles({ data: null, error: new Error('Sin conexión') });
    await expect(DashboardService.getStats('primera', true)).rejects.toThrow('Sin conexión');
  });

  it.each([null, { ...panel, productosAgotados: NaN }])('rechaza una vista ausente o incompleta', async dato => {
    getPanel.mockResolvedValueOnce(dato);
    await expect(DashboardService.getStats('primera', false)).rejects.toThrow(/resumen completo/);
  });
});
