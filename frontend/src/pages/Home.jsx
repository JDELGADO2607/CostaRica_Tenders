import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

function formatDateTime(dateStr) {
  if (!dateStr) return '--';
  const d = new Date(dateStr);
  return d.toLocaleDateString('es-CR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function formatMoney(val) {
  if (!val) return '--';
  const num = typeof val === 'string' ? parseFloat(val.replace(/[^0-9.]/g, '')) : val;
  if (isNaN(num)) return val;
  return new Intl.NumberFormat('es-CR', { style: 'currency', currency: 'CRC', minimumFractionDigits: 0 }).format(num);
}

export default function Home() {
  const { empresa } = useAuth();
  const navigate = useNavigate();
  const [tenders, setTenders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/tenders')
      .then((res) => setTenders(res.data.slice(0, 5)))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const greeting = (() => {
    const h = new Date().getHours();
    if (h >= 5 && h < 12) return 'Buenos dias';
    if (h >= 12 && h < 20) return 'Buenas tardes';
    return 'Buenas noches';
  })();

  return (
    <div>
      <h2 className="text-xl font-bold text-gray-900">
        {greeting}, {empresa}
      </h2>
      <p className="text-sm text-gray-500 mt-1">Aqui estan tus negocios sugeridos basados en tus productos registrados.</p>

      <div className="mt-6 bg-white rounded-xl border border-gray-200 shadow-sm">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h3 className="text-sm font-semibold text-gray-900">Negocios sugeridos</h3>
          <button
            onClick={() => navigate('/busqueda')}
            className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 font-medium cursor-pointer"
          >
            Ver mas <ArrowRight size={14} />
          </button>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-gray-400">Cargando licitaciones...</div>
        ) : tenders.length === 0 ? (
          <div className="p-8 text-center text-sm text-gray-400">No hay licitaciones disponibles por el momento.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-500 uppercase tracking-wider border-b border-gray-100">
                  <th className="px-5 py-3 font-medium">ID</th>
                  <th className="px-5 py-3 font-medium">Nombre</th>
                  <th className="px-5 py-3 font-medium">Comprador</th>
                  <th className="px-5 py-3 font-medium">Monto</th>
                  <th className="px-5 py-3 font-medium">Cierre</th>
                </tr>
              </thead>
              <tbody>
                {tenders.map((t) => (
                  <tr
                    key={t.IDLIC}
                    onClick={() => navigate(`/licitacion/${t.IDLIC}`)}
                    className="border-b border-gray-50 hover:bg-gray-50 cursor-pointer transition-colors"
                  >
                    <td className="px-5 py-3 text-gray-500 font-mono text-xs">{t.IDOF}</td>
                    <td className="px-5 py-3 text-gray-900 font-medium max-w-xs truncate">{t.DESCOF}</td>
                    <td className="px-5 py-3 text-gray-600">{t.NOMBREENT || '--'}</td>
                    <td className="px-5 py-3 text-gray-600">{formatMoney(t.ESTMONTOOF)}</td>
                    <td className="px-5 py-3 text-gray-500">{formatDateTime(t.ENDTIMEOF)}</td>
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
