<?php require_once 'config.php'; ?>   // Załączenie konfiguracji bazy (choć w tym pliku nie jest jeszcze używane)

<!DOCTYPE html>
<html lang="pl">
<head>
    <meta charset="UTF-8">                    <!-- Kodowanie znaków -->
    <meta name="viewport" content="width=device-width, initial-scale=1.0">  <!-- Responsywność -->
    <title>Terminarz Spotkań i Zadań</title>
    <link rel="stylesheet" href="assets/style.css">   <!-- Podłączenie stylów CSS -->
</head>
<body>
    <div class="container">
        <h1>Terminarz Spotkań i Zadań</h1>           <!-- Tytuł aplikacji -->
        
        <div class="calendar-header">
            <button id="prevMonth">‹ Poprzedni</button>    <!-- Przycisk poprzedniego miesiąca -->
            <h2 id="monthTitle"></h2>                      <!-- Wyświetlanie aktualnego miesiąca i roku -->
            <button id="nextMonth">Następny ›</button>     <!-- Przycisk następnego miesiąca -->
        </div>

        <div class="calendar" id="calendar"></div>     <!-- Miejsce na kalendarz -->
    </div>

    <!-- Modal (okno popup) -->
    <div class="modal" id="modal">
        <div class="modal-content">
            <div class="modal-header">
                <h3 id="modalTitle">Szczegóły dnia</h3>
                <button class="close-btn" id="closeModal">✕</button>  <!-- Przycisk zamknięcia -->
            </div>
            
            <div class="modal-body" id="modalBody">
                <!-- Zawartość modalu generowana dynamicznie przez JavaScript -->
            </div>
        </div>
    </div>

    <script src="assets/script.js"></script>   <!-- Podłączenie głównego skryptu JavaScript -->
</body>
</html>