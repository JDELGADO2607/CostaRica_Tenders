import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

function formatDate(dateStr) {
  if (!dateStr) return '--';
  return new Date(dateStr).toLocaleDateString('es-CR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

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
  if (!status) return { color: 'bg-gray-100 text-gray-600', label: status || 'Desconocido' };
  const s = status.toLowerCase();
  if (s.includes('recepcion') || s.includes('recepción') || s.includes('publicada'))
    return { color: 'bg-green-50 text-green-700 border border-green-200', label: status };
  if (s.includes('adjudicada'))
    return { color: 'bg-blue-50 text-blue-700 border border-blue-200', label: status };
  if (s.includes('desierta') || s.includes('cancelada'))
    return { color: 'bg-red-50 text-red-700 border border-red-200', label: status };
  return { color: 'bg-gray-50 text-gray-600 border border-gray-200', label: status };
}

export default function Busqueda() {
  const navigate = useNavigate();
  const [tenders, setTenders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/tenders')
      .then((res) => setTenders(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <h2 className="text-xl font-bold text-gray-900">Busqueda</h2>
        {!loading && (
          <span className="bg-blue-50 text-blue-700 text-xs font-medium px-2.5 py-1 rounded-full border border-blue-200">
            {tenders.length} resultados
          </span>
        )}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
        {loading ? (
          <div className="p-8 text-center text-sm text-gray-400">Cargando licitaciones...</div>
        ) : tenders.length === 0 ? (
          <div className="p-8 text-center text-sm text-gray-400">
            No se encontraron licitaciones relevantes para tu empresa.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-500 uppercase tracking-wider border-b border-gray-100">
                  <th className="px-5 py-3 font-medium">ID</th>
                  <th className="px-5 py-3 font-medium">Nombre</th>
                  <th className="px-5 py-3 font-medium">Estado</th>
                  <th className="px-5 py-3 font-medium">Monto</th>
                  <th className="px-5 py-3 font-medium">Apertura</th>
                  <th className="px-5 py-3 font-medium">Cierre</th>
                </tr>
              </thead>
              <tbody>
                {tenders.map((t) => {
                  const badge = statusBadge(t.STATUSOF);
                  return (
                    <tr
                      key={t.IDLIC}
                      onClick={() => navigate(`/licitacion/${t.IDLIC}`)}
                      className="border-b border-gray-50 hover:bg-gray-50 cursor-pointer transition-colors"
                    >
                      <td className="px-5 py-3 text-gray-500 font-mono text-xs">{t.IDOF}</td>
                      <td className="px-5 py-3 text-gray-900 font-medium max-w-sm truncate">{t.DESCOF}</td>
                      <td className="px-5 py-3">
                        <span className={`inline-block text-xs font-medium px-2.5 py-1 rounded-full ${badge.color}`}>
                          {badge.label}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-gray-600">{formatMoney(t.ESTMONTOOF)}</td>
                      <td className="px-5 py-3 text-gray-500">{formatDate(t.APTIMEOF)}</td>
                      <td className="px-5 py-3 text-gray-500">{formatDateTime(t.ENDTIMEOF)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
