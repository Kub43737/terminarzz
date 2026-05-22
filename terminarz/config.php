<?php
// Plik konfiguracyjny połączenia z bazą danych

$host = 'localhost';           // Adres serwera bazy danych (zwykle localhost)
$db   = 'terminarz_db';        // Nazwa bazy danych
$user = 'root';                // Login użytkownika bazy danych
$pass = '';                    // Hasło do bazy danych (często puste przy XAMPP)

try {
    // Tworzenie połączenia PDO z bazą MySQL
    $pdo = new PDO("mysql:host=$host;dbname=$db;charset=utf8mb4", $user, $pass);
    
    // Ustawienie trybu raportowania błędów na wyjątki
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch(PDOException $e) {
    // W przypadku błędu połączenia - zatrzymujemy skrypt i wyświetlamy komunikat
    die("Błąd połączenia z bazą danych: " . $e->getMessage());
}
?>