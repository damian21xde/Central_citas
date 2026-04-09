CREATE DATABASE citass;
USE citass;


CREATE TABLE personas(
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR (50) NOT NULL,
    lastname VARCHAR(50) NOT NULL,
    edad INT,
    email VARCHAR (50) NOT NULL, 
    password VARCHAR (50) NOT NULL,
);

CREATE TABLE especialidades (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL
);

CREATE TABLE medicos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  especialidad_id INT NOT NULL,
  consultorio VARCHAR(50) NOT NULL,
  activo BOOLEAN DEFAULT TRUE,
  FOREIGN KEY (especialidad_id) REFERENCES especialidades(id)
);

CREATE TABLE citas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  paciente_id INT NOT NULL,
  medico_id INT NOT NULL,
  fecha DATE NOT NULL,
  hora TIME NOT NULL,
  FOREIGN KEY (paciente_id) REFERENCES personas(id),
  FOREIGN KEY (medico_id) REFERENCES medicos(id)
);

-- 
INSERT INTO especialidades (nombre) VALUES 
('Cardiología'), ('Pediatría'), ('Dermatología');
SELECT * FROM personas;


