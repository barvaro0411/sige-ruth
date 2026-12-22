import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { useDashboard } from './useDashboard';
import { useSede } from '../../auth/SedeContext';
import { useAuth } from '../../auth/AuthContext';
import { SCHOOL } from '../../constants';
import { PERMISSIONS } from '../../auth/permissions';
import {
  Users, Activity, FileBarChart, Package, Wrench, RefreshCw,
  CalendarDays, Boxes, ChevronRight, BookOpen, Mic2,
} from 'lucide-react';
import { BarraNivel } from './MatriculaPorNivelChart';

const MatriculaPorNivelChart = lazy(() => import('./MatriculaPorNivelChart'));

export default function Dashboard() {
  const { sede } = useSede();
  const { user, can } = useAuth();

  const { data: stats, isLoading, isError, isFetching, refetch } = useDashboard();
  const verMatricula = can(PERMISSIONS.VIEW_STUDENTS);
  const fechaDeHoy = new Intl.DateTimeFormat('es-CL', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Santiago',
  }).format(new Date());

  if (isLoading) {
    return (
      <div className="page-container">
        <div className="skeleton" style={{ height: 120, marginBottom: 24, borderRadius: 20 }} />
        <div className="grid grid-4 mb-6">
          <div className="skeleton" style={{ height: 140, borderRadius: 16 }} />
          <div className="skeleton" style={{ height: 140, borderRadius: 16 }} />
          <div className="skeleton" style={{ height: 140, borderRadius: 16 }} />
          <div className="skeleton" style={{ height: 140, borderRadius: 16 }} />
        </div>
        <div className="skeleton h-88 rounded-lg" />
      </div>
    );
  }

  if (isError || !stats) {
    return (
      <div className="page-container">
        <div className="card py-12 px-6 text-center">
          <Activity size={48} style={{ color: 'var(--gold-600)', margin: '0 auto 16px' }} />
          <h3 className="text-xl font-extrabold text-navy">
            Panel temporalmente no disponible
          </h3>
          <p className="text-muted" style={{ maxWidth: 440, margin: '8px auto 20px' }}>
            No se pudieron verificar los indicadores de {sede.nombre}.
          </p>
          <button className="btn btn-gold" onClick={() => { void refetch(); }}>
            Reintentar conexión
          </button>
        </div>
      </div>
    );
  }

  const chartData: BarraNivel[] = [
    { name: 'Medio Mayor', alumnos: stats.porNivel.mm, color: 'var(--ruth-chart)' },
    { name: 'NT1', alumnos: stats.porNivel.nt1, color: 'var(--ruth-lilac)' },
    { name: 'NT2', alumnos: stats.porNivel.nt2, color: 'var(--ruth-amber)' },
  ];

  const indicadores = [
    { label: 'Matrícula activa', value: stats.totalEstudiantes, detail: 'Estudiantes', Icon: Users, to: '/estudiantes', allowed: verMatricula },
    { label: 'Pedidos en curso', value: stats.solicitudesPendientes, detail: 'Materiales', Icon: Package, to: '/materiales', allowed: can(PERMISSIONS.REQUEST_MATERIALS) },
    { label: 'Mantenciones', value: stats.mantencionesAbiertas, detail: 'Sin cerrar', Icon: Wrench, to: '/mantenciones', allowed: can(PERMISSIONS.REPORT_MAINTENANCE) },
    { label: 'Stock bajo', value: stats.productosBajoMinimo, detail: 'Incluye agotados', Icon: Boxes, to: '/inventario', allowed: can(PERMISSIONS.VIEW_INVENTORY) },
  ].filter(i => i.allowed);
  const accesos = [
    { title: 'Matrículas', detail: 'Estudiantes y apoderados', Icon: BookOpen, to: '/estudiantes', permission: PERMISSIONS.VIEW_STUDENTS },
    { title: 'Pedir insumos', detail: 'Solicitud de materiales a bodega', Icon: Package, to: '/insumos', permission: PERMISSIONS.REQUEST_MATERIALS },
    { title: 'Permisos administrativos', detail: 'Solicitudes y días disponibles', Icon: CalendarDays, to: '/permisos', permission: PERMISSIONS.REQUEST_LEAVE },
    { title: 'Reportar mantención', detail: 'Infraestructura y reparaciones', Icon: Wrench, to: '/mantenciones', permission: PERMISSIONS.REPORT_MAINTENANCE },
    { title: 'Centro de reportes', detail: 'Descargas en Excel y CSV', Icon: FileBarChart, to: '/reportes', permission: PERMISSIONS.EXPORT_REPORTS },
    { title: 'Fonoaudiología', detail: 'Sesiones y evolución', Icon: Mic2, to: '/fonoaudiologia', permission: PERMISSIONS.VIEW_SESSIONS },
  ].filter(a => can(a.permission));

  return (
    <div className="page-container ruth-home">
      <header className="ruth-welcome">
        <p>{fechaDeHoy}</p>
        <h1>{user?.rol === 'director' ? 'Panel de dirección' : 'Panel de inicio'}</h1>
        <div className="ruth-site-line">
          <strong>{sede.nombre}</strong>
          <button type="button" disabled={isFetching} onClick={() => void refetch()}>
            <RefreshCw size={15} aria-hidden="true" /> {isFetching ? 'Actualizando…' : 'Actualizar'}
          </button>
        </div>
      </header>
      <section className="ruth-metrics" aria-label="Indicadores de la sede">
        {indicadores.map(({ label, value, detail, Icon, to }) => (
          <Link key={to} to={to} className="card ruth-metric">
            <span className="ruth-symbol"><Icon size={21} aria-hidden="true" /></span>
            <span>{label}<strong>{value}</strong><small>{detail}</small></span>
          </Link>
        ))}
      </section>

      <div className={verMatricula ? 'ruth-columns' : 'ruth-operations'}>
        {verMatricula && (
          <section className="card ruth-levels">
            <h2>Matrícula por nivel</h2>
            <p>Estudiantes activos en {sede.nombre}</p>
            <ul>{chartData.map(item => (
              <li key={item.name}><i style={{ backgroundColor: item.color }} />{item.name} <b>{item.alumnos}</b></li>
            ))}</ul>
            {stats.totalEstudiantes > 0 ? (
              <Suspense fallback={<div className="skeleton h-75" />}>
                <MatriculaPorNivelChart data={chartData} />
              </Suspense>
            ) : <p className="py-12 text-center">Sin matrículas activas en esta sede.</p>}
            <small>{stats.cuposOcupados}% de la referencia histórica de {SCHOOL.capacidadTotal} estudiantes</small>
          </section>
        )}
        <section className="card ruth-shortcuts">
          <h2>Accesos rápidos</h2>
          <div>
            {accesos.map(({title, detail, Icon, to}) => (
              <Link to={to} key={to}>
                <span className="ruth-symbol"><Icon size={19} aria-hidden="true" /></span>
                <span><b>{title}</b><small>{detail}</small></span>
                <ChevronRight size={17} aria-hidden="true" />
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
