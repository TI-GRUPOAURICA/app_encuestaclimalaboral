import { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import { Download, RefreshCw, Trash2 } from 'lucide-react';

export default function Admin() {
  const [evaluations, setEvaluations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchEvaluations = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('evaluations')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setEvaluations(data);
    } catch (err) {
      console.error('Error fetching evaluations:', err);
      setError('Error al cargar los datos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvaluations();
  }, []);

  const downloadCSV = () => {
    if (evaluations.length === 0) return;

    const headers = ['Fecha', 'Nombre', 'Puntaje', 'Total Preguntas'];
    const csvContent = [
      headers.join(','),
      ...evaluations.map(e => {
        const date = new Date(e.created_at).toLocaleString();
        return `"${date}","${e.user_name}","${e.score}","${e.total_questions}"`;
      })
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `evaluaciones_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Estás seguro de eliminar este registro?')) return;
    
    try {
      const { error } = await supabase
        .from('evaluations')
        .delete()
        .eq('id', id);
        
      if (error) throw error;
      fetchEvaluations(); // Recargar después de borrar
    } catch (err) {
      console.error('Error deleting:', err);
      alert('Error al eliminar');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-10">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-[#345D9D]">Panel de Resultados</h1>
            <p className="text-gray-500 mt-1">Evaluación: Cuidado y Uso de la IA</p>
          </div>
          
          <div className="flex gap-3">
            <button 
              onClick={fetchEvaluations}
              className="flex items-center gap-2 bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors shadow-sm"
            >
              <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
              Actualizar
            </button>
            <button 
              onClick={downloadCSV}
              disabled={evaluations.length === 0}
              className="flex items-center gap-2 bg-[#345D9D] text-white px-4 py-2 rounded-lg hover:bg-[#2a4c82] transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Download size={18} />
              Descargar CSV
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6">
            <p className="text-red-700">{error}</p>
          </div>
        )}

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-gray-600 font-semibold text-sm">
                  <th className="p-4">Fecha y Hora</th>
                  <th className="p-4">Nombre del Usuario</th>
                  <th className="p-4 text-center">Puntaje</th>
                  <th className="p-4 text-center">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="4" className="p-8 text-center text-gray-500">
                      Cargando resultados...
                    </td>
                  </tr>
                ) : evaluations.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="p-8 text-center text-gray-500">
                      Aún no hay resultados registrados.
                    </td>
                  </tr>
                ) : (
                  evaluations.map((evalItem) => (
                    <tr key={evalItem.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                      <td className="p-4 text-sm text-gray-600">
                        {new Date(evalItem.created_at).toLocaleString()}
                      </td>
                      <td className="p-4 font-medium text-gray-800">
                        {evalItem.user_name}
                      </td>
                      <td className="p-4 text-center">
                        <span className={`inline-flex items-center justify-center px-3 py-1 rounded-full text-sm font-bold ${
                          (evalItem.score / evalItem.total_questions) >= 0.7 
                            ? 'bg-green-100 text-green-700' 
                            : 'bg-yellow-100 text-yellow-700'
                        }`}>
                          {evalItem.score} / {evalItem.total_questions}
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        <button 
                          onClick={() => handleDelete(evalItem.id)}
                          className="text-red-400 hover:text-red-600 transition-colors p-2"
                          title="Eliminar registro"
                        >
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
