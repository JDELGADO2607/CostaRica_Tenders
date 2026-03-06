# Frontend Dashboard Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build an intuitive, modern frontend dashboard for browsing, searching, and managing Costa Rica government tenders (licitaciones), fully integrated with the existing Node.js/Express backend API.

**Architecture:** Single-page React application using Vite, with Tailwind CSS v4 for styling. Auth state managed via React Context with JWT tokens stored in localStorage. Axios interceptor handles token injection and 401 redirects globally. All protected routes wrapped in a guard component. Layout uses a collapsible sidebar + top header pattern.

**Tech Stack:** React 18 (Vite), Tailwind CSS v4, Axios, React Router v6, Lucide React (icons)

---

### Task 1: Scaffold Vite + React project with dependencies

**Files:**
- Create: `frontend/` (Vite project root)
- Create: `frontend/package.json`
- Create: `frontend/vite.config.js`
- Create: `frontend/tailwind.config.js`
- Create: `frontend/index.html`
- Create: `frontend/src/main.jsx`
- Create: `frontend/src/App.jsx`
- Create: `frontend/src/index.css`

**Step 1: Scaffold Vite project**

Run:
```bash
cd /Users/robertozuniga/Desktop/code/CostaRica_Tenders
npm create vite@latest frontend -- --template react
```

**Step 2: Install dependencies**

Run:
```bash
cd /Users/robertozuniga/Desktop/code/CostaRica_Tenders/frontend
npm install
npm install axios react-router-dom lucide-react
npm install -D tailwindcss @tailwindcss/vite
```

**Step 3: Configure Tailwind CSS v4 with Vite plugin**

Replace `frontend/vite.config.js`:
```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
})
```

Replace `frontend/src/index.css`:
```css
@import "tailwindcss";
```

**Step 4: Verify dev server starts**

Run:
```bash
cd /Users/robertozuniga/Desktop/code/CostaRica_Tenders/frontend && npm run dev
```
Expected: Vite dev server at http://localhost:5173

**Step 5: Commit**

```bash
git add frontend/
git commit -m "feat: scaffold Vite + React frontend with Tailwind CSS v4"
```

---

### Task 2: Axios interceptor and API client

**Files:**
- Create: `frontend/src/api/axios.js`

**Step 1: Create the API client with interceptors**

```jsx
// frontend/src/api/axios.js
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3000/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('tender_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('tender_token');
      localStorage.removeItem('tender_empresa');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
```

**Step 2: Commit**

```bash
git add frontend/src/api/
git commit -m "feat: add Axios API client with JWT interceptors"
```

---

### Task 3: Auth context and protected route

**Files:**
- Create: `frontend/src/context/AuthContext.jsx`
- Create: `frontend/src/components/ProtectedRoute.jsx`

**Step 1: Create AuthContext**

```jsx
// frontend/src/context/AuthContext.jsx
import { createContext, useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('tender_token'));
  const [empresa, setEmpresa] = useState(() => localStorage.getItem('tender_empresa') || '');

  const login = async (mail, password) => {
    const { data } = await api.post('/empresa/login', { mail, password });
    localStorage.setItem('tender_token', data.token);
    localStorage.setItem('tender_empresa', data.empresa.name);
    setToken(data.token);
    setEmpresa(data.empresa.name);
    return data;
  };

  const register = async (name, mail, password) => {
    const { data } = await api.post('/empresa/register', { name, mail, password });
    return data;
  };

  const logout = async () => {
    try {
      await api.post('/empresa/logout');
    } finally {
      localStorage.removeItem('tender_token');
      localStorage.removeItem('tender_empresa');
      setToken(null);
      setEmpresa('');
    }
  };

  const isAuthenticated = !!token;

  return (
    <AuthContext.Provider value={{ token, empresa, isAuthenticated, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
```

**Step 2: Create ProtectedRoute**

```jsx
// frontend/src/components/ProtectedRoute.jsx
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return children;
}
```

**Step 3: Commit**

```bash
git add frontend/src/context/ frontend/src/components/
git commit -m "feat: add AuthContext and ProtectedRoute component"
```

---

### Task 4: App layout — Sidebar + Header

**Files:**
- Create: `frontend/src/components/Layout.jsx`

**Step 1: Create Layout component with sidebar and header**

The layout includes:
- A left sidebar with navigation icons (Home, Busqueda, Productos)
- A top header with company name and logout button
- Dynamic greeting in the header based on time of day
- Active route highlighting on sidebar items

```jsx
// frontend/src/components/Layout.jsx
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Home, Search, Package, LogOut } from 'lucide-react';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return 'Buenos dias';
  if (hour >= 12 && hour < 20) return 'Buenas tardes';
  return 'Buenas noches';
}

const navItems = [
  { to: '/', icon: Home, label: 'Inicio' },
  { to: '/busqueda', icon: Search, label: 'Busqueda' },
  { to: '/productos', icon: Package, label: 'Productos' },
];

export default function Layout() {
  const { empresa, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-6 border-b border-gray-200">
          <h1 className="text-lg font-bold text-gray-900">CR Tenders</h1>
          <p className="text-xs text-gray-500 mt-1">Licitaciones Costa Rica</p>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6">
          <div>
            <span className="text-sm text-gray-600">{getGreeting()}, </span>
            <span className="text-sm font-semibold text-gray-900">{empresa}</span>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 transition-colors cursor-pointer"
          >
            <LogOut size={16} />
            Cerrar sesion
          </button>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
```

**Step 2: Commit**

```bash
git add frontend/src/components/Layout.jsx
git commit -m "feat: add Layout with sidebar navigation and header"
```

---

### Task 5: Login page

**Files:**
- Create: `frontend/src/pages/Login.jsx`

**Step 1: Create Login page**

Clean login form with email/password inputs, error message display, and link to register. Uses the auth context login function.

```jsx
// frontend/src/pages/Login.jsx
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [mail, setMail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(mail, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Correo o contrasena incorrectos');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900">CR Tenders</h1>
          <p className="text-sm text-gray-500 mt-1">Licitaciones Costa Rica</p>
        </div>
        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">Iniciar sesion</h2>
          {error && (
            <div className="bg-red-50 text-red-700 text-sm px-4 py-3 rounded-lg border border-red-200">
              {error}
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Correo electronico</label>
            <input
              type="email"
              required
              value={mail}
              onChange={(e) => setMail(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="correo@empresa.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Contrasena</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="********"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 cursor-pointer"
          >
            {loading ? 'Ingresando...' : 'Iniciar sesion'}
          </button>
          <p className="text-center text-sm text-gray-500">
            No tienes cuenta?{' '}
            <Link to="/register" className="text-blue-600 hover:underline">Registrate</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
```

**Step 2: Commit**

```bash
git add frontend/src/pages/Login.jsx
git commit -m "feat: add Login page with auth integration"
```

---

### Task 6: Register page

**Files:**
- Create: `frontend/src/pages/Register.jsx`

**Step 1: Create Register page**

Registration form with name, email, password fields. On success, redirects to login with a success message.

```jsx
// frontend/src/pages/Register.jsx
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const [name, setName] = useState('');
  const [mail, setMail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(name, mail, password);
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.error || 'Error al registrar la empresa');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900">CR Tenders</h1>
          <p className="text-sm text-gray-500 mt-1">Licitaciones Costa Rica</p>
        </div>
        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">Registrar empresa</h2>
          {error && (
            <div className="bg-red-50 text-red-700 text-sm px-4 py-3 rounded-lg border border-red-200">
              {error}
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre de empresa</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Distribuidora ABC S.A."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Correo electronico</label>
            <input
              type="email"
              required
              value={mail}
              onChange={(e) => setMail(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="correo@empresa.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Contrasena</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="********"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 cursor-pointer"
          >
            {loading ? 'Registrando...' : 'Crear cuenta'}
          </button>
          <p className="text-center text-sm text-gray-500">
            Ya tienes cuenta?{' '}
            <Link to="/login" className="text-blue-600 hover:underline">Inicia sesion</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
```

**Step 2: Commit**

```bash
git add frontend/src/pages/Register.jsx
git commit -m "feat: add Register page for new empresa signup"
```

---

### Task 7: Home page — Suggested tenders

**Files:**
- Create: `frontend/src/pages/Home.jsx`

**Step 1: Create Home page**

Shows greeting with company name, a preview table of the first 5 suggested tenders, and a "Ver mas" link to full search. Displays entity name (NOMBREENT), estimated amount (ESTMONTOOF), and closing date.

```jsx
// frontend/src/pages/Home.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

function formatDate(dateStr) {
  if (!dateStr) return '--';
  const d = new Date(dateStr);
  return d.toLocaleDateString('es-CR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function formatDateTime(dateStr) {
  if (!dateStr) return '--';
  const d = new Date(dateStr);
  return d.toLocaleDateString('es-CR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function formatMoney(val) {
  if (!val) return '-- ';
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
```

**Step 2: Commit**

```bash
git add frontend/src/pages/Home.jsx
git commit -m "feat: add Home page with suggested tenders table"
```

---

### Task 8: Busqueda page — Full tenders table

**Files:**
- Create: `frontend/src/pages/Busqueda.jsx`

**Step 1: Create Busqueda page**

Full table of all relevant tenders with status badges color-coded by state.

```jsx
// frontend/src/pages/Busqueda.jsx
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
```

**Step 2: Commit**

```bash
git add frontend/src/pages/Busqueda.jsx
git commit -m "feat: add Busqueda page with full tenders table and status badges"
```

---

### Task 9: Tender detail page

**Files:**
- Create: `frontend/src/pages/LicitacionDetalle.jsx`

**Step 1: Create tender detail page**

Two-column info section at top, products table below. Breadcrumb navigation and back button.

```jsx
// frontend/src/pages/LicitacionDetalle.jsx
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
```

**Step 2: Commit**

```bash
git add frontend/src/pages/LicitacionDetalle.jsx
git commit -m "feat: add LicitacionDetalle page with info card and products table"
```

---

### Task 10: Productos page — Product catalog management

**Files:**
- Create: `frontend/src/pages/Productos.jsx`

**Step 1: Create Productos page with search modal and delete confirmation**

Full product management: list registered products, add via search modal with debounce, delete with confirmation. Toast notifications for success/error feedback.

```jsx
// frontend/src/pages/Productos.jsx
import { useState, useEffect, useRef } from 'react';
import { Plus, Trash2, X, Search } from 'lucide-react';
import api from '../api/axios';

export default function Productos() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const loadProducts = () => {
    setLoading(true);
    api.get('/empresa/products')
      .then((res) => setProducts(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadProducts(); }, []);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/empresa/products/${deleteTarget.IDPROD}`);
      showToast('Producto eliminado correctamente');
      setDeleteTarget(null);
      loadProducts();
    } catch (err) {
      showToast(err.response?.data?.error || 'Error al eliminar', 'error');
    }
  };

  return (
    <div>
      {/* Toast */}
      {toast && (
        <div className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-lg text-sm font-medium shadow-lg transition-all ${
          toast.type === 'success' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'
        }`}>
          {toast.message}
        </div>
      )}

      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-900">Catalogo de productos</h2>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors cursor-pointer"
        >
          <Plus size={16} /> Nuevo producto
        </button>
      </div>

      {/* Products table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
        {loading ? (
          <div className="p-8 text-center text-sm text-gray-400">Cargando productos...</div>
        ) : products.length === 0 ? (
          <div className="p-8 text-center text-sm text-gray-400">
            No tienes productos registrados. Agrega uno para recibir sugerencias de licitaciones.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-500 uppercase tracking-wider border-b border-gray-100">
                  <th className="px-5 py-3 font-medium">Codigo</th>
                  <th className="px-5 py-3 font-medium">Nombre</th>
                  <th className="px-5 py-3 font-medium text-right">Accion</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.IDPROD} className="border-b border-gray-50">
                    <td className="px-5 py-3 text-gray-500 font-mono text-xs">{p.CODPROD}</td>
                    <td className="px-5 py-3 text-gray-900">{p.NAMEPROD}</td>
                    <td className="px-5 py-3 text-right">
                      <button
                        onClick={() => setDeleteTarget(p)}
                        className="text-red-500 hover:text-red-700 p-1.5 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add product modal */}
      {showAddModal && (
        <AddProductModal
          onClose={() => setShowAddModal(false)}
          onSuccess={() => {
            setShowAddModal(false);
            showToast('Producto registrado correctamente');
            loadProducts();
          }}
        />
      )}

      {/* Delete confirmation modal */}
      {deleteTarget && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Eliminar producto?</h3>
            <p className="text-sm text-gray-500 mb-6">{deleteTarget.NAMEPROD}</p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors cursor-pointer"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function AddProductModal({ onClose, onSuccess }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [selected, setSelected] = useState(null);
  const [searching, setSearching] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const debounceRef = useRef(null);

  const handleSearch = (value) => {
    setQuery(value);
    setSelected(null);
    setError('');
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (value.trim().length < 2) {
      setResults([]);
      return;
    }
    debounceRef.current = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await api.get(`/products/search?query=${encodeURIComponent(value)}`);
        setResults(res.data);
      } catch {
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 300);
  };

  const handleSubmit = async () => {
    if (!selected) return;
    setSubmitting(true);
    setError('');
    try {
      await api.post('/empresa/products', { prodId: selected.IDPROD });
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.error || 'Error al registrar producto');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Agregar producto</h3>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg cursor-pointer">
            <X size={18} className="text-gray-500" />
          </button>
        </div>

        {error && (
          <div className="bg-red-50 text-red-700 text-sm px-4 py-3 rounded-lg border border-red-200 mb-4">
            {error}
          </div>
        )}

        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Buscar por nombre o codigo..."
            className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            autoFocus
          />
        </div>

        {/* Search results dropdown */}
        {query.trim().length >= 2 && !selected && (
          <div className="mt-2 border border-gray-200 rounded-lg max-h-48 overflow-y-auto">
            {searching ? (
              <div className="p-3 text-sm text-gray-400 text-center">Buscando...</div>
            ) : results.length === 0 ? (
              <div className="p-3 text-sm text-gray-400 text-center">Sin resultados</div>
            ) : (
              results.map((p) => (
                <button
                  key={p.IDPROD}
                  onClick={() => { setSelected(p); setResults([]); }}
                  className="w-full text-left px-4 py-2.5 text-sm hover:bg-blue-50 transition-colors border-b border-gray-50 last:border-0 cursor-pointer"
                >
                  <span className="text-gray-900">{p.NAMEPROD}</span>
                  <span className="text-gray-400 text-xs ml-2">{p.CODPROD}</span>
                </button>
              ))
            )}
          </div>
        )}

        {/* Selected product */}
        {selected && (
          <div className="mt-3 bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 text-sm">
            <span className="text-gray-500">Producto seleccionado: </span>
            <span className="font-semibold text-blue-700">{selected.NAMEPROD}</span>
          </div>
        )}

        <div className="flex gap-3 justify-end mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors cursor-pointer"
          >
            Cancelar
          </button>
          <button
            onClick={handleSubmit}
            disabled={!selected || submitting}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
          >
            {submitting ? 'Registrando...' : 'Aceptar'}
          </button>
        </div>
      </div>
    </div>
  );
}
```

**Step 2: Commit**

```bash
git add frontend/src/pages/Productos.jsx
git commit -m "feat: add Productos page with add/delete modals and search"
```

---

### Task 11: Wire up App router and entry point

**Files:**
- Modify: `frontend/src/App.jsx`
- Modify: `frontend/src/main.jsx`

**Step 1: Replace App.jsx with full router setup**

```jsx
// frontend/src/App.jsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import Busqueda from './pages/Busqueda';
import LicitacionDetalle from './pages/LicitacionDetalle';
import Productos from './pages/Productos';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route path="/" element={<Home />} />
            <Route path="/busqueda" element={<Busqueda />} />
            <Route path="/licitacion/:id" element={<LicitacionDetalle />} />
            <Route path="/productos" element={<Productos />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
```

**Step 2: Replace main.jsx**

```jsx
// frontend/src/main.jsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

**Step 3: Clean up default Vite files**

Run:
```bash
rm -f frontend/src/App.css frontend/src/assets/react.svg frontend/public/vite.svg
```

**Step 4: Run dev server and verify**

Run:
```bash
cd /Users/robertozuniga/Desktop/code/CostaRica_Tenders/frontend && npm run dev
```
Expected: App loads at http://localhost:5173, redirects to /login

**Step 5: Commit**

```bash
git add frontend/
git commit -m "feat: wire up App router with all pages and entry point"
```

---

### Task 12: Final cleanup and .gitignore

**Files:**
- Modify: `frontend/.gitignore` (already created by Vite)

**Step 1: Verify .gitignore includes node_modules and dist**

Vite scaffold should already have this. Verify and adjust if needed.

**Step 2: Run full app smoke test**

Run:
```bash
cd /Users/robertozuniga/Desktop/code/CostaRica_Tenders/frontend && npm run build
```
Expected: Build succeeds with no errors

**Step 3: Final commit**

```bash
git add -A
git commit -m "feat: complete frontend dashboard for Costa Rica Tenders"
```
