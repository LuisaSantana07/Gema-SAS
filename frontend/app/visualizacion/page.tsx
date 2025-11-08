
"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface Usuario {
  email: string;
  nombre: string;
  apellido: string;
}

interface DatosAPI {
  activos: Usuario[];
  inactivos: Usuario[];
  espera: Usuario[];
}

export default function Visualizacion() {
  const [data, setData] = useState<DatosAPI>({
    activos: [],
    inactivos: [],
    espera: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const fetchData = async () => {
      try {
        console.log("Iniciando fetch a getData.php...");
        
        const response = await fetch(
          "http://localhost/GEMA%20SAS/backend/getData.php",
          {
            method: "GET",
            headers: {
              "Accept": "application/json",
            },
          }
        );

        console.log("Respuesta status:", response.status);

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const jsonData: DatosAPI = await response.json();
        console.log("Datos recibidos:", jsonData);

        // Validar que los datos tengan la estructura correcta
        if (!jsonData.activos || !jsonData.inactivos || !jsonData.espera) {
          throw new Error("Estructura de datos inválida");
        }

        setData(jsonData);
        setError(null);
      } catch (err: any) {
        console.error("Error completo:", err);
        setError(`Error: ${err.message}`);
        // Mantener datos vacíos para evitar undefined
        setData({
          activos: [],
          inactivos: [],
          espera: [],
        });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const renderTable = (
    title: string,
    count: number,
    usuarios: Usuario[]
  ) => (
    <div style={{ marginTop: "30px", marginBottom: "30px" }}>
      <h2 style={{ fontSize: "20px", marginBottom: "10px", color: "#333" }}>
        {title} <span style={{ color: "#0070f3" }}>({count})</span>
      </h2>

      {usuarios && usuarios.length > 0 ? (
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            border: "1px solid #ddd",
          }}
        >
          <thead>
            <tr style={{ background: "#0070f3", color: "white" }}>
              <th style={{ padding: "12px", textAlign: "left", border: "1px solid #ddd" }}>
                Email
              </th>
              <th style={{ padding: "12px", textAlign: "left", border: "1px solid #ddd" }}>
                Nombre
              </th>
              <th style={{ padding: "12px", textAlign: "left", border: "1px solid #ddd" }}>
                Apellido
              </th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map((usuario, idx) => (
              <tr
                key={idx}
                style={{
                  background: idx % 2 === 0 ? "#f9f9f9" : "white",
                }}
              >
                <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                  {usuario.email}
                </td>
                <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                  {usuario.nombre}
                </td>
                <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                  {usuario.apellido}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p style={{ color: "#999" }}>No hay usuarios en esta categoría</p>
      )}
    </div>
  );

  if (loading) {
    return (
      <main style={{ padding: "40px", textAlign: "center" }}>
        <p style={{ fontSize: "18px" }}>⏳ Cargando datos...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main style={{ padding: "40px", maxWidth: "600px", margin: "0 auto" }}>
        <div style={{ background: "#fee", padding: "20px", borderRadius: "6px", border: "1px solid #fcc" }}>
          <h2 style={{ color: "#c00", marginBottom: "10px" }}>✗ Error</h2>
          <p style={{ marginBottom: "20px", color: "#666" }}>{error}</p>
          <p style={{ fontSize: "14px", color: "#999", marginBottom: "20px" }}>
            Verifica que:
          </p>
          <ul style={{ fontSize: "14px", color: "#666", marginLeft: "20px" }}>
            <li>XAMPP esté activo (Apache y MySQL)</li>
            <li>El archivo getData.php esté en C:\xampp\htdocs\GEMA SAS\backend\</li>
            <li>La base de datos gemadb exista</li>
          </ul>
          <button
            onClick={() => router.push("/")}
            style={{
              background: "#0070f3",
              color: "white",
              padding: "10px 20px",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
              marginTop: "10px",
            }}
          >
            ← Volver
          </button>
        </div>
      </main>
    );
  }

  const totalUsuarios = data.activos.length + data.inactivos.length + data.espera.length;

  return (
    <main style={{ padding: "40px", maxWidth: "1200px", margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "30px", borderBottom: "2px solid #0070f3", paddingBottom: "20px" }}>
        <div>
          <h1 style={{ fontSize: "28px", color: "#333", marginBottom: "5px" }}>
            Visualización de Usuarios
          </h1>
          <p style={{ color: "#666" }}>
            Total de usuarios: <strong>{totalUsuarios}</strong>
          </p>
        </div>
        <button
          onClick={() => router.push("/")}
          style={{
            background: "#666",
            color: "white",
            padding: "10px 20px",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
            fontSize: "14px",
          }}
        >
          ← Cargar Nuevo Archivo
        </button>
      </div>

      {totalUsuarios === 0 ? (
        <div style={{ textAlign: "center", padding: "40px", background: "#f5f5f5", borderRadius: "6px" }}>
          <p style={{ color: "#999", fontSize: "16px" }}>
            No hay datos cargados. Por favor carga un archivo.
          </p>
        </div>
      ) : (
        <>
          {renderTable("✓ Usuarios Activos", data.activos.length, data.activos)}
          {renderTable("✗ Usuarios Inactivos", data.inactivos.length, data.inactivos)}
          {renderTable("- Usuarios en Espera", data.espera.length, data.espera)}
        </>
      )}
    </main>
  );
}
