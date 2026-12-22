import type { EstudianteResumen } from '../../types';
import { cleanRut } from '../../utils/rut';

function texto(s: string) {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/\s+/g, ' ');
}

export function coincideEstudiante(
  e: Pick<EstudianteResumen, 'rut' | 'nombre' | 'apellidoPaterno' | 'apellidoMaterno'>,
  consulta: string,
) {
  const buscar = texto(consulta);
  if (!buscar) return true;
  if (/^[0-9.\s-]+k?$/.test(buscar)) {
    const rut = cleanRut(buscar);
    return rut.length > 0 && cleanRut(e.rut).includes(rut);
  }
  const nombre = texto([e.nombre, e.apellidoPaterno, e.apellidoMaterno].join(' '));
  return buscar.split(' ').every(parte => nombre.includes(parte));
}
