CREATE DATABASE gemadb;
USE gemadb;

CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(100) NOT NULL,
  nombre VARCHAR(50),
  apellido VARCHAR(50),
  codigo INT NOT NULL CHECK (codigo IN (1,2,3))
);
