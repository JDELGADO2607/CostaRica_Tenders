import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import api from '../api/axios';

function formatDateTime(dateStr) {
  if (!dateStr) return '--';
  return new Date(dateStr).toLocaleDateString('es-CR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function formatMoney(val) {
  if (!val) return '--';
  const num = typeof val === 'string' ? parseFloat(val.replace(/[^0-9.]/g, '')) : val;
  if (isNaN(num)) return val;
  return new Intl.NumberFormat('es-CR', { style: 'currency', currency: 'CRC', minimumFractionDigits: 0 }).format(num);
}

function statusBadge(status) {
  if (!status) return { color: 'bg-gray-100 text-gray-600', label: '--' };
  const s = status.toLowerCase();
  if (s.includes('recepcion') || s.includes('recepción') || s.includes('publicada'))
    return { color: 'bg-green-50 text-green-700 border border-green-200', label: status };
  if (s.includes('adjudicada'))
    return { color: 'bg-blue-50 text-blue-700 border border-blue-200', label: status };
  if (s.includes('desierta') || s.includes('cancelada'))
    return { color: 'bg-red-50 text-red-700 border border-red-200', label: status };
  return { color: 'bg-gray-50 text-gray-600 border border-gray-200', label: status };
}

export default function LicitacionDetalle() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/tenders/${id}`)
      .then((res) => setData(res.data))
      .catch(() => setError('Licitacion no encontrada.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="p-8 text-center text-sm text-gray-400">Cargando...</div>;

  if (error) {
    return (
      <div className="text-center py-16">
        <p className="text-gray-500 mb-4">{error}</p>
        <button onClick={() => navigate(-1)} className="text-blue-600 hover:underline text-sm cursor-pointer">Volver</button>
      </div>
    );
  }

  const t = data.tender;
  const products = data.products;
  const badge = statusBadge(t.STATUSOF);

  return (
    <div>
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
        <Link to="/" className="hover:text-gray-700">Inicio</Link>
        <span>/</span>
        <Link to="/busqueda" className="hover:text-gray-700">Busqueda</Link>
        <span>/</span>
        <span className="text-gray-900">Detalle</span>
      </div>

      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer">
          <ArrowLeft size={18} className="text-gray-600" />
        </button>
        <div>
          <h2 className="text-xl font-bold text-gray-900">Detalle Licitacion</h2>
          <p className="text-sm text-gray-500">Informacion general de esta oportunidad de negocio.</p>
        </div>
      </div>

      {/* Info card */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4">
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">ID</p>
            <p className="text-sm text-gray-900 mt-0.5 font-mono">{t.IDOF}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">Estado</p>
            <span className={`inline-block text-xs font-medium px-2.5 py-1 rounded-full mt-0.5 ${badge.color}`}>
              {badge.label}
            </span>
          </div>
          <div className="md:col-span-2">
            <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">Descripcion</p>
            <p className="text-sm text-gray-900 mt-0.5">{t.DESCOF}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">Monto estimado</p>
            <p className="text-sm text-gray-900 mt-0.5 font-semibold">{formatMoney(t.ESTMONTOOF)}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">Plazo</p>
            <p className="text-sm text-gray-900 mt-0.5">{t.PLAZOOF || '--'}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">Fecha publicacion</p>
            <p className="text-sm text-gray-900 mt-0.5">{formatDateTime(t.APTIMEOF)}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">Fecha cierre</p>
            <p className="text-sm text-gray-900 mt-0.5">{formatDateTime(t.ENDTIMEOF)}</p>
          </div>
        </div>
      </div>

      {/* Products table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
        <div className="px-5 py-4 border-b border-gray-100">
          <h3 className="text-sm font-semibold text-gray-900">Items solicitados</h3>
        </div>
        {products.length === 0 ? (
          <div className="p-8 text-center text-sm text-gray-400">No hay items registrados.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-500 uppercase tracking-wider border-b border-gray-100">
                  <th className="px-5 py-3 font-medium">Nombre</th>
                  <th className="px-5 py-3 font-medium">Codigo</th>
                  <th className="px-5 py-3 font-medium">Cantidad</th>
                  <th className="px-5 py-3 font-medium">Precio unitario</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.IDPROD} className="border-b border-gray-50">
                    <td className="px-5 py-3 text-gray-900">{p.NAMEPROD}</td>
                    <td className="px-5 py-3 text-gray-500 font-mono text-xs">{p.CODPROD}</td>
                    <td className="px-5 py-3 text-gray-600">{p.CANTIDADSOL}</td>
                    <td className="px-5 py-3 text-gray-600">{p.PRECIOUNI != null ? formatMoney(p.PRECIOUNI) : 'CRC 0'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
