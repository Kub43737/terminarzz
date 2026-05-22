// =============================================
// Główny plik JavaScript aplikacji Terminarz
// =============================================

// Zmienna przechowująca aktualnie wyświetlany miesiąc i rok
let currentDate = new Date();   

// Pobranie referencji do kluczowych elementów HTML (DOM)
const calendar = document.getElementById('calendar');           // Kontener z kalendarzem
const monthTitle = document.getElementById('monthTitle');       // Nagłówek z miesiącem i rokiem
const modal = document.getElementById('modal');                 // Okno modalne (popup)
const modalBody = document.getElementById('modalBody');         // Miejsce na zawartość modalu
const closeModal = document.getElementById('closeModal');       // Przycisk zamknięcia modalu

// Tablica z polskimi nazwami miesięcy (indeks 0 = Styczeń)
const monthNames = ["Styczeń","Luty","Marzec","Kwiecień","Maj","Czerwiec",
                    "Lipiec","Sierpień","Wrzesień","Październik","Listopad","Grudzień"];

// =============================================
// Ładowanie danych i renderowanie kalendarza
// =============================================

async function loadMonth() {
    // Pobranie aktualnego roku i miesiąca z currentDate
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth() + 1;   // +1 bo miesiące w JS zaczynają się od 0
    
    // Ustawienie tytułu miesiąca w nagłówku
    monthTitle.textContent = `${monthNames[month-1]} ${year}`;

    // Wysyłanie zapytania do API o wydarzenia z danego miesiąca
    const res = await fetch(`api.php?action=getMonth&year=${year}&month=${month}`);
    
    // Konwersja odpowiedzi na obiekt JavaScript
    const events = await res.json();

    // Renderowanie kalendarza z pobranymi wydarzeniami
    renderCalendar(year, month, events);
}

// =============================================
// Renderowanie całego kalendarza
// =============================================

function renderCalendar(year, month, events) {
    // Wyczyszczenie poprzedniej zawartości kalendarza
    calendar.innerHTML = '';

    // Tablica z nazwami dni tygodnia (Poniedziałek jako pierwszy)
    const dayNames = ['Pon', 'Wt', 'Śr', 'Czw', 'Pt', 'Sob', 'Niedz'];
    
    // Dodanie nagłówków dni tygodnia
    dayNames.forEach(name => {
        const div = document.createElement('div');
        div.className = 'day-name';
        div.textContent = name;
        calendar.appendChild(div);
    });

    // Obliczenie pierwszego dnia miesiąca i liczby dni
    const firstDay = new Date(year, month - 1, 1).getDay();        // Dzień tygodnia
    const daysInMonth = new Date(year, month, 0).getDate();        // Ile dni ma miesiąc
    const daysInPrevMonth = new Date(year, month - 1, 0).getDate(); // Ile dni miał poprzedni miesiąc

    // Przeliczenie na poniedziałek jako pierwszy dzień tygodnia
    let startDay = firstDay === 0 ? 6 : firstDay - 1;

    // ==================== Poprzedni miesiąc ====================
    for (let i = startDay - 1; i >= 0; i--) {
        createDayElement(daysInPrevMonth - i, year, month - 1, true, events);
    }

    // ==================== Bieżący miesiąc ====================
    for (let day = 1; day <= daysInMonth; day++) {
        createDayElement(day, year, month, false, events);
    }

    // ==================== Następny miesiąc ====================
    const remaining = (42 - (startDay + daysInMonth)) % 7;   // Uzupełnienie do 6 tygodni
    for (let day = 1; day <= remaining; day++) {
        createDayElement(day, year, month + 1, true, events);
    }
}

// =============================================
// Tworzenie jednego dnia w kalendarzu
// =============================================

function createDayElement(day, year, month, isOtherMonth, events) {
    // Tworzenie stringa z datą w formacie YYYY-MM-DD
    const dateStr = `${year}-${String(month).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
    
    // Filtrowanie wydarzeń dla tego konkretnego dnia
    const dayEvents = events.filter(e => e.event_date.startsWith(dateStr));

    // Tworzenie elementu dnia
    const dayEl = document.createElement('div');
    dayEl.className = `day ${isOtherMonth ? 'other-month' : ''}`;
    
    // Podświetlenie dzisiejszego dnia
    if (!isOtherMonth && 
        day === new Date().getDate() && 
        month === new Date().getMonth() + 1 && 
        year === new Date().getFullYear()) {
        dayEl.classList.add('today');
    }

    // Numer dnia miesiąca
    const number = document.createElement('div');
    number.style.fontWeight = 'bold';
    number.style.marginBottom = '8px';
    number.textContent = day;
    dayEl.appendChild(number);

    // Wyświetlenie maksymalnie 3 wydarzeń
    dayEvents.slice(0, 3).forEach(ev => {
        const evEl = document.createElement('div');
        evEl.className = `event ${ev.type}`;
        evEl.textContent = ev.title;
        dayEl.appendChild(evEl);
    });

    // Jeśli jest więcej niż 3 wydarzenia - pokaż informację
    if (dayEvents.length > 3) {
        const more = document.createElement('div');
        more.style.fontSize = '0.75rem';
        more.style.color = '#666';
        more.textContent = `+${dayEvents.length - 3} więcej`;
        dayEl.appendChild(more);
    }

    // Dodanie kliknięcia na cały dzień
    dayEl.addEventListener('click', () => showDayModal(dateStr, dayEvents));
    
    // Dodanie dnia do kalendarza
    calendar.appendChild(dayEl);
}

// =============================================
// Wyświetlenie modalu z wydarzeniami dnia
// =============================================

async function showDayModal(dateStr, dayEvents) {
    modalBody.innerHTML = '';   // Wyczyszczenie zawartości modalu

    // Nagłówek z datą
    const h4 = document.createElement('h4');
    h4.textContent = `Dzień: ${dateStr}`;
    modalBody.appendChild(h4);

    // Jeśli są wydarzenia w tym dniu
    if (dayEvents.length > 0) {
        const list = document.createElement('div');
        
        dayEvents.forEach(ev => {
            const item = document.createElement('div');
            item.style.padding = '10px';
            item.style.border = '1px solid #ddd';
            item.style.borderRadius = '6px';
            item.style.marginBottom = '10px';

            // Wypełnienie informacji o wydarzeniu
            item.innerHTML = `
                <strong>${ev.title}</strong><br>
                <small>${ev.type === 'meeting' ? 'Spotkanie' : 'Zadanie'} • ${ev.event_date.substring(11,16)}</small>
                ${ev.description ? `<p style="margin-top:8px;font-size:0.9rem">${ev.description}</p>` : ''}
            `;

            // Przycisk usuwania wydarzenia
            const delBtn = document.createElement('button');
            delBtn.className = 'btn btn-danger';
            delBtn.style.marginTop = '8px';
            delBtn.textContent = 'Usuń';
            delBtn.onclick = () => deleteEvent(ev.id);
            item.appendChild(delBtn);

            list.appendChild(item);
        });
        modalBody.appendChild(list);
    } else {
        // Brak wydarzeń
        const p = document.createElement('p');
        p.textContent = 'Brak wydarzeń w tym dniu.';
        modalBody.appendChild(p);
    }

    // Przycisk dodawania nowego zdarzenia
    const addBtn = document.createElement('button');
    addBtn.className = 'btn btn-primary';
    addBtn.style.width = '100%';
    addBtn.style.marginTop = '15px';
    addBtn.textContent = '➕ Dodaj nowe zdarzenie';
    addBtn.onclick = () => showCreateForm(dateStr);
    modalBody.appendChild(addBtn);

    // Wyświetlenie modalu
    modal.style.display = 'flex';
}

// =============================================
// Formularz tworzenia nowego wydarzenia
// =============================================

function showCreateForm(dateStr) {
    // Wypełnienie modalu formularzem
    modalBody.innerHTML = `
        <form id="createForm">
            <div class="form-group">
                <label>Typ zdarzenia</label>
                <select id="type" required>
                    <option value="meeting">Spotkanie</option>
                    <option value="task">Zadanie</option>
                </select>
            </div>
            <div class="form-group">
                <label>Tytuł</label>
                <input type="text" id="title" required>
            </div>
            <div class="form-group">
                <label>Data i godzina</label>
                <input type="datetime-local" id="event_date" value="${dateStr}T09:00" required>
            </div>
            <div class="form-group">
                <label>Opis (opcjonalnie)</label>
                <textarea id="description"></textarea>
            </div>
            <button type="submit" class="btn btn-primary" style="width:100%">Zapisz zdarzenie</button>
        </form>
    `;

    // Obsługa wysyłania formularza
    document.getElementById('createForm').onsubmit = async (e) => {
        e.preventDefault();   // Zapobiegnięcie przeładowaniu strony
        
        const data = {
            type: document.getElementById('type').value,
            title: document.getElementById('title').value,
            event_date: document.getElementById('event_date').value,
            description: document.getElementById('description').value
        };

        // Wysyłanie danych do API
        const res = await fetch('api.php?action=create', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(data)
        });

        const result = await res.json();
        
        if (result.success) {
            modal.style.display = 'none';   // Zamknięcie modalu
            loadMonth();                    // Odświeżenie kalendarza
        }
    };
}

// =============================================
// Usuwanie wydarzenia
// =============================================

async function deleteEvent(id) {
    // Potwierdzenie usunięcia (jedyny alert w aplikacji)
    if (!confirm('Na pewno chcesz usunąć to wydarzenie?')) return;
    
    const res = await fetch(`api.php?action=delete&id=${id}`);
    const result = await res.json();
    
    if (result.success) {
        modal.style.display = 'none';
        loadMonth();        // Odświeżenie kalendarza
    }
}

// =============================================
// Obsługa modalu
// =============================================

closeModal.onclick = () => modal.style.display = 'none';

modal.onclick = (e) => { 
    if (e.target === modal) modal.style.display = 'none'; 
};

// =============================================
// Nawigacja między miesiącami
// =============================================

document.getElementById('prevMonth').onclick = () => {
    currentDate.setMonth(currentDate.getMonth() - 1);
    loadMonth();
};

document.getElementById('nextMonth').onclick = () => {
    currentDate.setMonth(currentDate.getMonth() + 1);
    loadMonth();
};

// =============================================
// Uruchomienie aplikacji po załadowaniu strony
// =============================================

loadMonth();