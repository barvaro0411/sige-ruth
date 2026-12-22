import type { Sede } from '../types';

/** Un RBD compartido en el catálogo requiere confirmación antes de imprimir. */
export function rbdParaFicha(sede: Sede, sedes: readonly Sede[]) {
  const rbd = sede.rbd?.trim();
  if (!rbd) return 'Sin registrar';
  const normalizar = (s: string) => s.replace(/[.\s-]/g, '').toUpperCase();
  const duplicado = sedes.some(otra => otra.id !== sede.id &&
    normalizar(otra.rbd ?? '') === normalizar(rbd));
  return duplicado ? 'Por verificar' : rbd;
}
