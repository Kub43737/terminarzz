<?php
header('Content-Type: application/json');
require_once 'config.php';

$action = $_GET['action'] ?? '';

switch($action) {
    case 'getMonth':
        $year  = (int)$_GET['year'];
        $month = (int)$_GET['month'];
        
        $start = "$year-$month-01";
        $end   = date('Y-m-t', strtotime($start));

        $stmt = $pdo->prepare("
            SELECT * FROM events 
            WHERE event_date BETWEEN ? AND ? 
            ORDER BY event_date
        ");
        $stmt->execute([$start, $end . ' 23:59:59']);
        echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
        break;

    case 'create':
        $data = json_decode(file_get_contents('php://input'), true);
        
        $stmt = $pdo->prepare("
            INSERT INTO events (type, title, event_date, description) 
            VALUES (?, ?, ?, ?)
        ");
        $success = $stmt->execute([
            $data['type'],
            $data['title'],
            $data['event_date'],
            $data['description'] ?? null
        ]);
        
        echo json_encode(['success' => $success, 'id' => $pdo->lastInsertId()]);
        break;

    case 'delete':
        $id = (int)$_GET['id'];
        $stmt = $pdo->prepare("DELETE FROM events WHERE id = ?");
        echo json_encode(['success' => $stmt->execute([$id])]);
        break;
}