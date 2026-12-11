import { MapContainer, TileLayer } from 'react-leaflet';
import { Route, Routes } from 'react-router-dom';

function MapWorkspace() {
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

  return (
    <section className="p-6">
      <div className="mb-4">
        <h2 className="text-lg font-medium">Explore the map</h2>
        <p className="text-sm text-slate-600">API: {apiUrl}</p>
      </div>
      <MapContainer
        center={[0, 0]}
        zoom={2}
        scrollWheelZoom
        className="h-[calc(100vh-12rem)] min-h-80 w-full rounded-lg"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
      </MapContainer>
    </section>
  );
}

function App() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white px-6 py-4">
        <h1 className="text-xl font-semibold">GeoAssist</h1>
        <p className="mt-1 text-sm text-slate-500">Geospatial workspace</p>
      </header>
      <Routes>
        <Route path="/" element={<MapWorkspace />} />
        <Route
          path="*"
          element={<p className="p-6 text-slate-600">Page not found.</p>}
        />
      </Routes>
    </main>
  );
}

export default App;
