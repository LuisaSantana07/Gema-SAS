<?php
ini_set('display_errors',1);
ini_set('display_startup_errors',1);
error_reporting(E_ALL);

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

include 'db.php';

$sql = "SELECT email, nombre, apellido, codigo FROM usuarios ORDER BY nombre";
$result = $conn->query($sql);

$activos = [];
$inactivos = [];
$espera = [];

if ($result) {
    while($row = $result->fetch_assoc()) {
        if ($row['codigo'] == 1) $activos[] = $row;
        elseif ($row['codigo'] == 2) $inactivos[] = $row;
        elseif ($row['codigo'] == 3) $espera[] = $row;
    }
}

$conn->close();

echo json_encode([
    "activos" => $activos,
    "inactivos" => $inactivos,
    "espera" => $espera
]);
?>
