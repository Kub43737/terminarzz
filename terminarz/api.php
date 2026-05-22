<?php
// Ustawienie nagłówka odpowiedzi jako JSON
header('Content-Type: application/json');

// Załączenie pliku z konfiguracją bazy danych
require_once 'config.php';

// Pobranie parametru 'action' z adresu URL
$action = $_GET['action'] ?? '';

switch($action) {
    
    case 'getMonth':
        // Pobieranie wydarzeń dla konkretnego miesiąca
        $year  = (int)$_GET['year'];      // Konwersja roku na liczbę całkowitą
        $month = (int)$_GET['month'];     // Konwersja miesiąca na liczbę całkowitą
        
        // Utworzenie daty początku i końca miesiąca
        $start = "$year-$month-01";
        $end   = date('Y-m-t', strtotime($start));

        // Przygotowanie zapytania SQL
        $stmt = $pdo->prepare("
            SELECT * FROM events 
            WHERE event_date BETWEEN ? AND ? 
            ORDER BY event_date
        ");
        // Wykonanie zapytania
        $stmt->execute([$start, $end . ' 23:59:59']);
        
        // Zwrócenie wyników w formacie JSON
        echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
        break;

    case 'create':
        // Odczyt danych JSON z ciała żądania POST
        $data = json_decode(file_get_contents('php://input'), true);
        
        // Przygotowanie zapytania INSERT
        $stmt = $pdo->prepare("
            INSERT INTO events (type, title, event_date, description) 
            VALUES (?, ?, ?, ?)
        ");
        
        // Wykonanie zapytania z danymi z formularza
        $success = $stmt->execute([
            $data['type'],
            $data['title'],
            $data['event_date'],
            $data['description'] ?? null
        ]);
        
        // Zwrócenie informacji o sukcesie + ID nowego rekordu
        echo json_encode(['success' => $success, 'id' => $pdo->lastInsertId()]);
        break;

    case 'delete':
        // Usuwanie wydarzenia po ID
        $id = (int)$_GET['id'];                    // Konwersja ID na liczbę
        $stmt = $pdo->prepare("DELETE FROM events WHERE id = ?");
        // Zwrócenie wyniku operacji
        echo json_encode(['success' => $stmt->execute([$id])]);
        break;
}