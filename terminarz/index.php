<?php require_once 'config.php'; ?>
<!DOCTYPE html>
<html lang="pl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Terminarz Spotkań i Zadań</title>
    <link rel="stylesheet" href="assets/style.css">
</head>
<body>
    <div class="container">
        <h1>Terminarz Spotkań i Zadań</h1>
        
        <div class="calendar-header">
            <button id="prevMonth">‹ Poprzedni</button>
            <h2 id="monthTitle"></h2>
            <button id="nextMonth">Następny ›</button>
        </div>

        <div class="calendar" id="calendar"></div>
    </div>

    
    <div class="modal" id="modal">
        <div class="modal-content">
            <div class="modal-header">
                <h3 id="modalTitle">Szczegóły dnia</h3>
                <button class="close-btn" id="closeModal">✕</button>
            </div>
            
            <div class="modal-body" id="modalBody">
                
            </div>
        </div>
    </div>

    <script src="assets/script.js"></script>
</body>
</html>