let currentDate = new Date();

const calendar = document.getElementById('calendar');
const monthTitle = document.getElementById('monthTitle');
const modal = document.getElementById('modal');
const modalBody = document.getElementById('modalBody');
const closeModal = document.getElementById('closeModal');

const monthNames = ["Styczeń","Luty","Marzec","Kwiecień","Maj","Czerwiec",
                    "Lipiec","Sierpień","Wrzesień","Październik","Listopad","Grudzień"];

async function loadMonth() {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth() + 1;
    
    monthTitle.textContent = `${monthNames[month-1]} ${year}`;

    const res = await fetch(`api.php?action=getMonth&year=${year}&month=${month}`);
    const events = await res.json();

    renderCalendar(year, month, events);
}

function renderCalendar(year, month, events) {
    calendar.innerHTML = '';

    
    const dayNames = ['Pon', 'Wt', 'Śr', 'Czw', 'Pt', 'Sob', 'Niedz'];
    dayNames.forEach(name => {
        const div = document.createElement('div');
        div.className = 'day-name';
        div.textContent = name;
        calendar.appendChild(div);
    });

    const firstDay = new Date(year, month - 1, 1).getDay();
    const daysInMonth = new Date(year, month, 0).getDate();
    const daysInPrevMonth = new Date(year, month - 1, 0).getDate();

    let startDay = firstDay === 0 ? 6 : firstDay - 1; 

    
    for (let i = startDay - 1; i >= 0; i--) {
        createDayElement(daysInPrevMonth - i, year, month - 1, true, events);
    }

    
    for (let day = 1; day <= daysInMonth; day++) {
        createDayElement(day, year, month, false, events);
    }

    
    const remaining = (42 - (startDay + daysInMonth)) % 7;
    for (let day = 1; day <= remaining; day++) {
        createDayElement(day, year, month + 1, true, events);
    }
}

function createDayElement(day, year, month, isOtherMonth, events) {
    const dateStr = `${year}-${String(month).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
    const dayEvents = events.filter(e => e.event_date.startsWith(dateStr));

    const dayEl = document.createElement('div');
    dayEl.className = `day ${isOtherMonth ? 'other-month' : ''}`;
    
    if (!isOtherMonth && day === new Date().getDate() && 
        month === new Date().getMonth() + 1 && year === new Date().getFullYear()) {
        dayEl.classList.add('today');
    }

    const number = document.createElement('div');
    number.style.fontWeight = 'bold';
    number.style.marginBottom = '8px';
    number.textContent = day;
    dayEl.appendChild(number);

    dayEvents.slice(0, 3).forEach(ev => {
        const evEl = document.createElement('div');
        evEl.className = `event ${ev.type}`;
        evEl.textContent = ev.title;
        dayEl.appendChild(evEl);
    });

    if (dayEvents.length > 3) {
        const more = document.createElement('div');
        more.style.fontSize = '0.75rem';
        more.style.color = '#666';
        more.textContent = `+${dayEvents.length - 3} więcej`;
        dayEl.appendChild(more);
    }

    dayEl.addEventListener('click', () => showDayModal(dateStr, dayEvents));
    calendar.appendChild(dayEl);
}

async function showDayModal(dateStr, dayEvents) {
    modalBody.innerHTML = ''; 

    const h4 = document.createElement('h4');
    h4.textContent = `Dzień: ${dateStr}`;
    modalBody.appendChild(h4);

    if (dayEvents.length > 0) {
        const list = document.createElement('div');
        dayEvents.forEach(ev => {
            const item = document.createElement('div');
            item.style.padding = '10px';
            item.style.border = '1px solid #ddd';
            item.style.borderRadius = '6px';
            item.style.marginBottom = '10px';

            item.innerHTML = `
                <strong>${ev.title}</strong><br>
                <small>${ev.type === 'meeting' ? 'Spotkanie' : 'Zadanie'} • ${ev.event_date.substring(11,16)}</small>
                ${ev.description ? `<p style="margin-top:8px;font-size:0.9rem">${ev.description}</p>` : ''}
            `;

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
        const p = document.createElement('p');
        p.textContent = 'Brak wydarzeń w tym dniu.';
        modalBody.appendChild(p);
    }

    
    const addBtn = document.createElement('button');
    addBtn.className = 'btn btn-primary';
    addBtn.style.width = '100%';
    addBtn.style.marginTop = '15px';
    addBtn.textContent = '➕ Dodaj nowe zdarzenie';
    addBtn.onclick = () => showCreateForm(dateStr);
    modalBody.appendChild(addBtn);

    modal.style.display = 'flex';
}

function showCreateForm(dateStr) {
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

    document.getElementById('createForm').onsubmit = async (e) => {
        e.preventDefault();
        
        const data = {
            type: document.getElementById('type').value,
            title: document.getElementById('title').value,
            event_date: document.getElementById('event_date').value,
            description: document.getElementById('description').value
        };

        const res = await fetch('api.php?action=create', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(data)
        });

        if ((await res.json()).success) {
            modal.style.display = 'none';
            loadMonth();
        }
    };
}

async function deleteEvent(id) {
    if (!confirm('Na pewno usunąć?')) return; 
    
    const res = await fetch(`api.php?action=delete&id=${id}`);
    if ((await res.json()).success) {
        modal.style.display = 'none';
        loadMonth();
    }
}


closeModal.onclick = () => modal.style.display = 'none';
modal.onclick = (e) => { if (e.target === modal) modal.style.display = 'none'; };


document.getElementById('prevMonth').onclick = () => {
    currentDate.setMonth(currentDate.getMonth() - 1);
    loadMonth();
};

document.getElementById('nextMonth').onclick = () => {
    currentDate.setMonth(currentDate.getMonth() + 1);
    loadMonth();
};


loadMonth();