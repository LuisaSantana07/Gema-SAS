<?php
$host = "localhost";
$user = "root";
$pass = "";
$dbname = "gemadb";

$conn = new mysqli($host, $user, $pass, $dbname);

if ($conn->connect_error) {
    die(json_encode(["error" => "Error de conexión: " . $conn->connect_error]));
}

?>
