import { useEffect, useState } from 'react';
import api from './api';
import { useNotifications } from './components/NotificationProvider';
import Ticket from './components/Ticket';
import PantallaLogin from './PantallaLogin';
import PantallaVentas from './PantallaVentas';
import PantallaHistorial from './PantallaHistorial';
import PantallaCierre from './PantallaCierre';

function App() {
  const { notify } = useNotifications();
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('kiosco_user');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });
  const [pantallaActual, setPantallaActual] = useState(() => {
    return localStorage.getItem('kiosco_screen') || 'Ventas';
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem('kiosco_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('kiosco_user');
      localStorage.removeItem('kiosco_screen');
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      localStorage.setItem('kiosco_screen', pantallaActual);
    }
  }, [pantallaActual, user]);

  const [config, setConfig] = useState({
    nombreNegocio: "Kiosco POS",
    direccion: "",
    telefono: "",
    mensajePie: ""
  });

  const cargarConfig = () => {
    api.get('/api/config')
      .then(setConfig)
      .catch(err => {
        console.error("Error cargando config", err);
        notify('Error cargando configuración', 'error');
      });
  };

  useEffect(() => {
    cargarConfig();
  }, []);

  useEffect(() => {
    const manejarTeclas = (e) => {
      if (!user) return;
      if (e.key === 'Enter' && pantallaActual === 'Ventas') {
        const event = new CustomEvent('procesar-venta');
        window.dispatchEvent(event);
      }
    };
    window.addEventListener('keydown', manejarTeclas);
    return () => window.removeEventListener('keydown', manejarTeclas);
  }, [user, pantallaActual]);

  const [ventaGlobalPrint, setVentaGlobalPrint] = useState(null);

  const alImprimirFisico = (venta) => {
    setVentaGlobalPrint(venta);
    document.body.classList.add('printing-ticket');
    setTimeout(() => {
      window.print();
      setVentaGlobalPrint(null);
      document.body.classList.remove('printing-ticket');
    }, 1000);
  };

  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth > 1024);

  const navegar = (pantalla) => {
    setPantallaActual(pantalla);
    if (window.innerWidth <= 1024) {
      setSidebarOpen(false);
    }
  };

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 1024) setSidebarOpen(true);
      else setSidebarOpen(false);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  if (!user) {
    return <PantallaLogin alIngresar={setUser} config={config} />;
  }

  return (
    <>
      <div className={`app-shell ${!sidebarOpen ? 'sidebar-closed' : ''}`}>
        <button
          className="sidebar-toggle no-print"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          title={sidebarOpen ? "Ocultar menú" : "Mostrar menú"}
        >
          {sidebarOpen ? '✕' : '☰'}
        </button>

        <aside className="sidebar no-print">
          <div className="sidebar-header" style={{ height: '100px', padding: '0 0.5rem 0 2.2rem', display: 'flex', alignItems: 'center', justifyContent: 'flex-start', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
            {config.logoUrl ? (
              <img src={config.logoUrl} alt="Logo" style={{ maxWidth: '100%', maxHeight: '50px', objectFit: 'contain' }} />
            ) : (
              <img src="/logo3.png" alt="Logo" style={{ width: '100%', maxWidth: '110%', height: 'auto', maxHeight: '200px', objectFit: 'contain', filter: 'drop-shadow(0 0 5px rgba(0,0,0,0.5))' }} />
            )}
          </div>

          <div className="sidebar-menu">
            <button
              onClick={() => navegar('Ventas')}
              className={`nav-link ${pantallaActual === 'Ventas' ? 'active' : ''}`}
            >
              VENTAS
            </button>
            <button
              onClick={() => navegar('Historial')}
              className={`nav-link ${pantallaActual === 'Historial' ? 'active' : ''}`}
            >
              HISTORIAL
            </button>
            <button
              onClick={() => navegar('Caja')}
              className={`nav-link ${pantallaActual === 'Caja' ? 'active' : ''}`}
            >
              CERRAR CAJA
            </button>
          </div>
        </aside>

        <main className="app-shell-main" style={{ display: 'flex', flexDirection: 'column', width: '100%', overflow: 'hidden' }}>
          <header className="top-header no-print" style={{ height: '80px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: sidebarOpen ? '0 1.5rem' : '0 1.5rem 0 4.5rem', borderBottom: '1px solid rgba(255,255,255,0.05)', transition: 'padding 0.3s' }}>
            <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 'bold', color: 'white', letterSpacing: '1px' }}>
              {config.nombreNegocio} <span style={{ fontSize: '0.7rem', verticalAlign: 'middle', background: '#3b82f6', padding: '2px 8px', borderRadius: '4px', marginLeft: '10px' }}>CAJERO V1</span>
            </h2>
            <div
              className="user-profile"
              onClick={() => { setUser(null); setPantallaActual('Ventas'); }}
              title="Cerrar sesión"
            >
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '0.9rem' }}>{user.nombre}</div>
                <div className="logout-btn">[CERRAR SESIÓN]</div>
              </div>
              <div style={{ fontSize: '1.5rem' }}>👤</div>
            </div>
          </header>

          <div className="app-container" style={{ flexGrow: 1, overflowY: 'auto' }}>
            {pantallaActual === 'Ventas' && <PantallaVentas onPrint={alImprimirFisico} config={config} />}
            {pantallaActual === 'Historial' && <PantallaHistorial onPrint={alImprimirFisico} adminMode={false} />}
            {pantallaActual === 'Caja' && <PantallaCierre user={user} />}
          </div>
        </main>
      </div>
      {ventaGlobalPrint && <Ticket venta={ventaGlobalPrint} config={config} />}
    </>
  );
}

export default App;