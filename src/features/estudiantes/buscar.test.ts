import { describe, expect, it } from 'vitest';
import { coincideEstudiante } from './buscar';
import { rbdParaFicha } from '../../utils/sedes';
import { getToday } from '../../utils/dates';

const estudiante = { nombre: 'Martín', apellidoPaterno: 'Acuña', apellidoMaterno: 'Ríos', rut: '1234K' };
const sede = { id: 'uno', nombre: 'Primera', direccion: '', rbd: ' 123-4 ' };

describe('Matrícula y ficha por sede', () => {
  it('busca por apellidos y nombre en cualquier orden, con o sin tildes', () => {
    expect(coincideEstudiante(estudiante, '  rios  MARTIN Acuna ')).toBe(true);
    expect(coincideEstudiante(estudiante, 'Martín Silva')).toBe(false);
  });
  it('admite RUN con puntos, guion y dígito k minúscula', () => {
    expect(coincideEstudiante(estudiante, '1.234-k')).toBe(true);
    expect(coincideEstudiante(estudiante, '---')).toBe(false);
  });
  it('no imprime un RBD que se repite en otra sede visible', () => {
    expect(rbdParaFicha(sede, [sede, { ...sede, id: 'dos', rbd: '1234' }])).toBe('Por verificar');
    expect(rbdParaFicha(sede, [sede])).toBe('123-4');
    expect(rbdParaFicha({ ...sede, rbd: null }, [])).toBe('Sin registrar');
  });
  it('usa el día de Santiago tanto en verano como en invierno', () => {
    expect(getToday(new Date('2026-01-02T03:30:00Z'))).toBe('2026-01-02');
    expect(getToday(new Date('2026-07-02T03:30:00Z'))).toBe('2026-07-01');
  });
});
