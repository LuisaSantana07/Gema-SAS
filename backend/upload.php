<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

include 'db.php';

if (!isset($_FILES['file']) || $_FILES['file']['error'] !== UPLOAD_ERR_OK) {
    http_response_code(400);
    echo json_encode(["error" => "No se envió archivo o hubo error"]);
    exit;
}

$file = $_FILES['file'];
$ext = pathinfo($file['name'], PATHINFO_EXTENSION);
if (strtolower($ext) !== 'txt') {
    http_response_code(400);
    echo json_encode(["error" => "El archivo debe ser .txt"]);
    exit;
}

$contenido = file_get_contents($file['tmp_name']);
$lineas = explode("\n", trim($contenido));

$errores = [];
$usuariosPreparados = [];

foreach ($lineas as $idx => $linea) {
    $linea = trim($linea);
    if (empty($linea)) continue;

    $datos = str_getcsv($linea);

    if (count($datos) !== 4) {
        $errores[] = "Línea " . ($idx + 1) . ": formato inválido (esperado email,nombre,apellido,código)";
        continue;
    }

    $email = trim($datos[0]);
    $nombre = trim($datos[1]);
    $apellido = trim($datos[2]);
    $codigo = trim($datos[3]);

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $errores[] = "Línea " . ($idx + 1) . ": email inválido";
        continue;
    }

    if (empty($nombre) || empty($apellido)) {
        $errores[] = "Línea " . ($idx + 1) . ": nombre y apellido son obligatorios";
        continue;
    }

    if (!in_array($codigo, ['1', '2', '3'])) {
        $errores[] = "Línea " . ($idx + 1) . ": código inválido (solo permitido 1, 2, 3)";
        continue;
    }

    // Solo agregamos si es valido
    $usuariosPreparados[] = [$email, $nombre, $apellido, $codigo];
}

if (count($errores) > 0) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "mensaje" => "Archivo inválido. Corrige los errores y vuelve a intentar.",
        "errores" => $errores
    ]);
    exit;
}

// Si no hubo errores, ahora sí insertar:
$conn->query("DELETE FROM usuarios");
$insertados = 0;
foreach ($usuariosPreparados as $data) {
    $sql = "INSERT INTO usuarios (email, nombre, apellido, codigo) VALUES (?, ?, ?, ?)";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("sssi", $data[0], $data[1], $data[2], $data[3]);
    if ($stmt->execute()) $insertados++;
    $stmt->close();
}
$conn->close();

echo json_encode([
    "success" => true,
    "insertados" => $insertados,
    "mensaje" => "$insertados usuarios insertados correctamente"
]);
?>
