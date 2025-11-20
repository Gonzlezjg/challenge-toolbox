import React, { useState, useEffect } from 'react';
import Table from 'react-bootstrap/Table';
import Container from 'react-bootstrap/Container';
import Navbar from 'react-bootstrap/Navbar';
import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button'; // Agregué Button explícito
import Spinner from 'react-bootstrap/Spinner';
import Alert from 'react-bootstrap/Alert';

function App() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchText, setSearchText] = useState('');

  // Función para llamar al API
  const fetchData = async (fileName = '') => {
    setLoading(true);
    setError(null);
    try {
      let url = 'http://localhost:3001/files/data';
      if (fileName) {
        url += `?fileName=${fileName}`;
      }

      const response = await fetch(url);
      if (!response.ok) throw new Error('Error al conectar con el API');
      
      const result = await response.json();
      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // --- EFECTO DE INICIALIZACIÓN (Lectura de URL) ---
  useEffect(() => {
    // Leemos los parámetros actuales del navegador
    const params = new URLSearchParams(window.location.search);
    const fileNameParam = params.get('fileName');

    if (fileNameParam) {
      // Si hay parámetro, actualizamos el input y buscamos
      setSearchText(fileNameParam);
      fetchData(fileNameParam);
    } else {
      // Si no, carga inicial completa
      fetchData();
    }
  }, []); 
  // El array vacío [] asegura que esto solo corra una vez al montar el componente

  // --- MANEJADOR DE BÚSQUEDA (Escritura en URL) ---
  const handleSearch = (e) => {
    e.preventDefault();
    
    // 1. Actualizamos la URL visualmente sin recargar la página
    const url = new URL(window.location);
    if (searchText) {
      url.searchParams.set('fileName', searchText);
    } else {
      url.searchParams.delete('fileName');
    }
    window.history.pushState({}, '', url);

    // 2. Ejecutamos la búsqueda
    fetchData(searchText);
  };

  return (
    <div className="App">
      <Navbar bg="danger" variant="dark" className="mb-4">
        <Container>
          <Navbar.Brand href="/" className="fw-bold">
            React Test App
          </Navbar.Brand>
        </Container>
      </Navbar>

      <Container>
        <Form onSubmit={handleSearch} className="mb-4 d-flex gap-2">
           <Form.Control 
             type="text" 
             placeholder="Buscar por nombre (ej: file1.csv)" 
             value={searchText}
             onChange={(e) => setSearchText(e.target.value)}
           />
           <Button variant="primary" type="submit">Buscar</Button>
        </Form>

        {loading && (
          <div className="text-center my-5">
            <Spinner animation="border" role="status">
              <span className="visually-hidden">Cargando...</span>
            </Spinner>
          </div>
        )}
        
        {error && <Alert variant="danger">{error}</Alert>}

        {!loading && !error && (
          <Table striped bordered hover responsive>
            <thead>
              <tr>
                <th>File Name</th>
                <th>Text</th>
                <th>Number</th>
                <th>Hex</th>
              </tr>
            </thead>
            <tbody>
              {data.length > 0 ? (
                data.map((fileObj) => (
                  fileObj.lines.map((line, index) => (
                    <tr key={`${fileObj.file}-${index}`}>
                      <td>{fileObj.file}</td>
                      <td>{line.text}</td>
                      <td>{line.number}</td>
                      <td>{line.hex}</td>
                    </tr>
                  ))
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="text-center py-3">
                    No se encontraron resultados
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        )}
      </Container>
    </div>
  );
}

export default App;