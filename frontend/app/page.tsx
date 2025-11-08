"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";

export default function Page() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<boolean>(false);
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!file) {
      setError(true);
      return;
    }

    setLoading(true);
    setError(false);
    setSuccess(false);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await axios.post(
        "http://localhost/GEMA%20SAS/backend/upload.php",
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
          timeout: 10000,
        }
      );

      if (response.data.success === false) {
        setError(true);    // Solo marca error, no muestra texto técnico
        setSuccess(false);
        setFile(null);
        return;
      }

      if (response.status === 200 && response.data.success === true) {
        setSuccess(true);
        setFile(null);
        setTimeout(() => {
          router.push("/visualizacion");
        }, 2000);
      }
    } catch (err: any) {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={{ padding: "40px", maxWidth: "600px", margin: "0 auto", minHeight: "100vh", display: "flex", flexDirection: "column", justifyContent: "center" }}>
      <div style={{ textAlign: "center", marginBottom: "40px" }}>
        <h1 style={{ fontSize: "32px", marginBottom: "10px", color: "#333", fontWeight: "bold" }}>
          GEMA SAS
        </h1>
        <p style={{ color: "#666", fontSize: "16px" }}>
          Sistema de Carga de Datos
        </p>
      </div>

      {/* Mensaje de éxito */}
      {success && (
        <div
          style={{
            background: "#efe",
            border: "2px solid #0a0",
            padding: "15px",
            borderRadius: "6px",
            marginBottom: "20px",
            color: "#060",
            textAlign: "center",
          }}
        >
          ✓ Archivo cargado exitosamente. Redirigiendo...
        </div>
      )}

      {/* Mensaje de error bonito */}
      {error && (
        <div
          style={{
            background: "#fee",
            border: "2px solid #f00",
            padding: "20px",
            borderRadius: "8px",
            marginBottom: "20px",
            color: "#c00",
            textAlign: "left"
          }}
        >
          <h3 style={{ marginBottom: "8px", fontWeight: "bold", color: "#b30000" }}>✗ No se pudo procesar el archivo</h3>
          <p style={{ color: "#c00", marginBottom: "7px", fontWeight: "bold" }}>
            El archivo que seleccionaste no cumple los requisitos:
          </p>
          <ul style={{ color: "#c00", fontSize: "14px", marginLeft: "18px", marginBottom: "4px" }}>
            <li>Extensión: <strong>.txt</strong></li>
            <li>Cada línea debe tener: <strong>email, nombre, apellido, código</strong></li>
            <li>No puede haber campos vacíos</li>
            <li>El código debe ser <strong>1 (activo)</strong>, <strong>2 (inactivo)</strong> o <strong>3 (en espera)</strong></li>
          </ul>
          <p style={{ color: "#b30000", fontStyle: "italic", fontSize: "13px", margin:0 }}>
            Por favor revisa y corrige el archivo para continuar.
          </p>
        </div>
      )}

      {/* Formulario */}
      <form onSubmit={handleSubmit}>
        <div
          style={{
            border: "3px dashed #0070f3",
            padding: "40px 20px",
            borderRadius: "8px",
            textAlign: "center",
            marginBottom: "20px",
            background: file ? "#f0f7ff" : "#f9f9f9",
            transition: "all 0.3s ease",
            cursor: "pointer",
          }}
          onDragOver={(e) => {
            e.preventDefault();
            e.currentTarget.style.background = "#e3f2fd";
            e.currentTarget.style.borderColor = "#0070f3";
          }}
          onDragLeave={(e) => {
            e.currentTarget.style.background = file ? "#f0f7ff" : "#f9f9f9";
            e.currentTarget.style.borderColor = "#0070f3";
          }}
          onDrop={(e) => {
            e.preventDefault();
            const droppedFile = e.dataTransfer.files[0];
            if (droppedFile && droppedFile.name.endsWith(".txt")) {
              setFile(droppedFile);
              setError(false);
            } else {
              setError(true);
            }
          }}
        >
          <label style={{ display: "block", cursor: "pointer" }}>
            <div style={{ marginBottom: "10px", fontSize: "24px" }}>📄</div>
            <p style={{ color: "#666", marginBottom: "10px", fontSize: "16px" }}>
              {file ? `✓ ${file.name}` : "Arrastra tu archivo .txt aquí o"}
            </p>
            <input
              type="file"
              accept=".txt"
              onChange={(e) => {
                const selectedFile = e.target.files?.[0];
                if (selectedFile) {
                  if (selectedFile.name.endsWith(".txt")) {
                    setFile(selectedFile);
                    setError(false);
                  } else {
                    setError(true);
                    setFile(null);
                  }
                }
              }}
              style={{ display: "none" }}
              disabled={loading}
            />
            <span style={{
              color: "#0070f3",
              fontSize: "16px",
              fontWeight: "bold",
              textDecoration: "underline",
              cursor: "pointer"
            }}>
              selecciona un archivo
            </span>
          </label>
        </div>

        {/* Info del archivo */}
        {file && (
          <div style={{ marginBottom: "20px", padding: "10px", background: "#f0f7ff", borderRadius: "6px" }}>
            <p style={{ color: "#0070f3", margin: "5px 0", fontSize: "14px" }}>
              <strong>Archivo seleccionado:</strong> {file.name}
            </p>
            <p style={{ color: "#666", margin: "5px 0", fontSize: "14px" }}>
              <strong>Tamaño:</strong> {(file.size / 1024).toFixed(2)} KB
            </p>
          </div>
        )}

        {/* Botón de envío */}
        <button
          type="submit"
          disabled={!file || loading}
          style={{
            background: file && !loading ? "#0070f3" : "#ccc",
            color: "white",
            border: "none",
            padding: "15px 30px",
            borderRadius: "6px",
            fontSize: "16px",
            fontWeight: "bold",
            cursor: file && !loading ? "pointer" : "not-allowed",
            width: "100%",
            transition: "all 0.3s ease",
            opacity: file && !loading ? 1 : 0.6,
          }}
          onMouseOver={(e) => {
            if (file && !loading) {
              e.currentTarget.style.background = "#0056b3";
            }
          }}
          onMouseOut={(e) => {
            if (file && !loading) {
              e.currentTarget.style.background = "#0070f3";
            }
          }}
        >
          {loading ? "⏳ Subiendo..." : "Subir Archivo"}
        </button>
      </form>

      {/* Requisitos del archivo */}
      <div style={{ marginTop: "40px", padding: "20px", background: "#f5f5f5", borderRadius: "6px" }}>
        <h3 style={{ color: "#333", marginBottom: "10px", fontSize: "14px" }}>
          +Formato del archivo requerido:
        </h3>
        <ul style={{ color: "#666", fontSize: "13px", marginLeft: "20px" }}>
          <li>Extensión: .txt</li>
          <li>Separador: comas (,)</li>
          <li>Campos: email, nombre, apellido, código</li>
          <li>Códigos: 1 (activo), 2 (inactivo), 3 (en espera)</li>
          <li>Ejemplo: user@email.com,Juan,Pérez,1</li>
        </ul>
      </div>
    </main>
  );
}
