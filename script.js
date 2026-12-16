const STORAGE_KEYS = {
  events: 'campushub_custom_events_v1',
  registrations: 'campushub_registrations_v1'
};

const starterEvents = [
  {
    id: 'event-ai-meetup', title: 'Data & AI Meetup', category: 'Talk',
    date: '2027-01-14', time: '10:00', location: 'Innovation Hall',
    description: 'A friendly introduction to how data and artificial intelligence are changing the way we learn, work, and solve problems.',
    capacity: 80, registered: 36, theme: 'violet', icon: '✺'
  },
  {
    id: 'event-career-lab', title: 'Career Design Lab', category: 'Workshop',
    date: '2027-01-21', time: '13:30', location: 'Room B12',
    description: 'Build a clearer career direction, improve your CV, and practise presenting your strengths in a supportive group.',
    capacity: 35, registered: 21, theme: 'orange', icon: '✎'
  },
  {
    id: 'event-green-campus', title: 'Green Campus Day', category: 'Community',
    date: '2027-01-28', time: '09:00', location: 'Central Garden',
    description: 'Join fellow students for a practical day focused on small environmental actions that can make campus better.',
    capacity: 100, registered: 64, theme: 'mint', icon: '✿'
  },
  {
    id: 'event-startup-night', title: 'Startup Pitch Night', category: 'Talk',
    date: '2027-02-04', time: '16:00', location: 'Main Auditorium',
    description: 'Discover student business ideas, hear short pitches, and meet people who are excited to build something new.',
    capacity: 60, registered: 42, theme: 'blue', icon: '↗'
  }
];

const readStorage = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch (error) {
    console.warn(`Could not read ${key} from local storage.`, error);
    return fallback;
  }
};
const saveStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn(`Could not save ${key} to local storage.`, error);
    showToast('Your browser could not save this change.');
  }
};

let customEvents = readStorage(STORAGE_KEYS.events, []);
let registrations = readStorage(STORAGE_KEYS.registrations, []);
let activeFilter = 'All';
let activeEventId = null;

const elements = {
  grid: document.getElementById('eventsGrid'),
  search: document.getElementById('eventSearch'),
  count: document.getElementById('resultsCount'),
  empty: document.getElementById('emptyState'),
  modal: document.getElementById('eventModal'),
  organizerPanel: document.getElementById('organizerPanel'),
  form: document.getElementById('eventForm'),
  feedback: document.getElementById('formFeedback'),
  managedList: document.getElementById('managedEventsList'),
  managedCount: document.getElementById('managedCount'),
  toast: document.getElementById('toast')
};

function allEvents() {
  return [...starterEvents, ...customEvents];
}

function getRegisteredCount(event) {
  const isCustomEvent = customEvents.some((item) => item.id === event.id);
  // Starter-event registrations are saved separately; custom-event counts live with the event.
  return Number(event.registered || 0) + (!isCustomEvent && registrations.includes(event.id) ? 1 : 0);
}

function formatDate(dateString, options = { day: '2-digit', month: 'short', year: 'numeric' }) {
  const date = new Date(`${dateString}T12:00:00`);
  if (Number.isNaN(date.getTime())) return dateString;
  return new Intl.DateTimeFormat('en-GB', options).format(date);
}

function dateParts(dateString) {
  const date = new Date(`${dateString}T12:00:00`);
  return {
    day: new Intl.DateTimeFormat('en-GB', { day: '2-digit' }).format(date),
    month: new Intl.DateTimeFormat('en-GB', { month: 'short' }).format(date)
  };
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;'
  })[character]);
}

function renderEvents() {
  const searchTerm = elements.search.value.trim().toLowerCase();
  const filtered = allEvents().filter((event) => {
    const matchesCategory = activeFilter === 'All' || event.category === activeFilter;
    const searchable = `${event.title} ${event.category} ${event.location} ${event.description}`.toLowerCase();
    return matchesCategory && searchable.includes(searchTerm);
  });

  elements.count.textContent = `${filtered.length} ${filtered.length === 1 ? 'event' : 'events'}`;
  elements.grid.innerHTML = filtered.map((event) => {
    const date = dateParts(event.date);
    return `
      <article class="event-card" data-event-id="${escapeHTML(event.id)}" tabindex="0" role="button" aria-label="View details for ${escapeHTML(event.title)}">
        <div class="event-art ${escapeHTML(event.theme)}">
          <div class="date-float"><b>${date.day}</b><small>${date.month}</small></div>
          <span class="art-emoji" aria-hidden="true">${escapeHTML(event.icon || '✦')}</span>
        </div>
        <div class="event-content">
          <span class="event-category">${escapeHTML(event.category)}</span>
          <h3>${escapeHTML(event.title)}</h3>
          <p class="event-description">${escapeHTML(event.description)}</p>
          <div class="event-bottom"><span class="event-location">⌖ ${escapeHTML(event.location)}</span><span class="event-arrow" aria-hidden="true">↗</span></div>
        </div>
      </article>`;
  }).join('');

  elements.empty.classList.toggle('hidden', filtered.length > 0);
  elements.grid.classList.toggle('hidden', filtered.length === 0);
}

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add('show');
  window.clearTimeout(showToast.timeoutId);
  showToast.timeoutId = window.setTimeout(() => elements.toast.classList.remove('show'), 2500);
}

function openEventModal(eventId) {
  const event = allEvents().find((item) => item.id === eventId);
  if (!event) return;
  activeEventId = eventId;
  const date = formatDate(event.date);
  document.getElementById('modalVisual').className = `modal-visual ${event.theme}`;
  document.getElementById('modalVisual').textContent = event.icon || '✦';
  document.getElementById('modalMeta').textContent = `${event.category} · CAMPUS EVENT`;
  document.getElementById('modalTitle').textContent = event.title;
  document.getElementById('modalDescription').textContent = event.description;
  document.getElementById('modalDetails').innerHTML = `
    <div class="detail-item"><small>Date</small><b>${escapeHTML(date)}</b></div>
    <div class="detail-item"><small>Time</small><b>${escapeHTML(event.time)}</b></div>
    <div class="detail-item"><small>Location</small><b>${escapeHTML(event.location)}</b></div>
    <div class="detail-item"><small>Category</small><b>${escapeHTML(event.category)}</b></div>`;
  const remaining = Math.max(0, Number(event.capacity) - getRegisteredCount(event));
  document.getElementById('modalCapacity').textContent = `${remaining} seats remaining`;
  const registerButton = document.getElementById('registerButton');
  const alreadyRegistered = registrations.includes(eventId);
  registerButton.disabled = alreadyRegistered || remaining === 0;
  registerButton.textContent = alreadyRegistered ? 'Already registered ✓' : remaining === 0 ? 'Event is full' : 'Register for event →';
  registerButton.style.opacity = registerButton.disabled ? '.65' : '1';
  document.getElementById('modalFeedback').textContent = alreadyRegistered ? 'Your place is saved in this browser.' : '';
  elements.modal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
  document.getElementById('modalClose').focus();
}

function closeEventModal() {
  elements.modal.classList.add('hidden');
  document.body.style.overflow = '';
  activeEventId = null;
}

function registerForEvent() {
  if (!activeEventId || registrations.includes(activeEventId)) return;
  const event = allEvents().find((item) => item.id === activeEventId);
  if (!event || Number(event.registered) >= Number(event.capacity)) return;
  registrations.push(activeEventId);
  saveStorage(STORAGE_KEYS.registrations, registrations);
  if (customEvents.some((item) => item.id === activeEventId)) {
    customEvents = customEvents.map((item) => item.id === activeEventId ? { ...item, registered: item.registered + 1 } : item);
    saveStorage(STORAGE_KEYS.events, customEvents);
  }
  const updatedEvent = allEvents().find((item) => item.id === activeEventId);
  document.getElementById('modalCapacity').textContent = `${Math.max(0, updatedEvent.capacity - getRegisteredCount(updatedEvent))} seats remaining`;
  const button = document.getElementById('registerButton');
  button.disabled = true;
  button.textContent = 'Already registered ✓';
  document.getElementById('modalFeedback').textContent = 'Registration confirmed! Your place is saved in this browser.';
  showToast('You are registered for this event.');
  renderEvents();
  if (customEvents.some((item) => item.id === activeEventId)) renderManagedEvents();
}

function toggleOrganizerPanel() {
  const wasHidden = elements.organizerPanel.classList.contains('hidden');
  elements.organizerPanel.classList.toggle('hidden');
  if (wasHidden) {
    elements.organizerPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => elements.form.elements.title.focus(), 350);
  }
}

function renderManagedEvents() {
  elements.managedCount.textContent = customEvents.length;
  if (customEvents.length === 0) {
    elements.managedList.innerHTML = '<p class="muted-small">Your events will appear here after publishing.</p>';
    return;
  }
  elements.managedList.innerHTML = customEvents.map((event) => `
    <div class="managed-item"><div><b>${escapeHTML(event.title)}</b><small>${formatDate(event.date)} · ${escapeHTML(event.category)} · ${event.registered}/${event.capacity} registered</small></div>
    <button class="delete-event" type="button" data-delete-id="${escapeHTML(event.id)}" aria-label="Delete ${escapeHTML(event.title)}">Delete</button></div>`).join('');
}

function createEvent(formData) {
  const title = String(formData.get('title') || '').trim();
  const date = String(formData.get('date') || '');
  const time = String(formData.get('time') || '');
  const location = String(formData.get('location') || '').trim();
  const description = String(formData.get('description') || '').trim();
  const capacity = Number(formData.get('capacity'));
  if (!title || !date || !time || !location || !description || !Number.isInteger(capacity) || capacity < 1 || capacity > 500) {
    elements.feedback.textContent = 'Please complete all fields with valid values.';
    return;
  }
  const event = {
    id: `custom-${Date.now()}`,
    title, category: String(formData.get('category')), date, time, location, description,
    capacity, registered: 0, theme: String(formData.get('theme') || 'violet'), icon: '✦'
  };
  customEvents.unshift(event);
  saveStorage(STORAGE_KEYS.events, customEvents);
  elements.form.reset();
  elements.form.elements.time.value = '14:00';
  elements.form.elements.capacity.value = '40';
  elements.feedback.textContent = 'Event published! It is now visible in the event list.';
  renderEvents();
  renderManagedEvents();
  showToast('Your event has been published.');
}

// Event listeners
 elements.grid.addEventListener('click', (event) => {
  const card = event.target.closest('[data-event-id]');
  if (card) openEventModal(card.dataset.eventId);
});
elements.grid.addEventListener('keydown', (event) => {
  const card = event.target.closest('[data-event-id]');
  if (card && (event.key === 'Enter' || event.key === ' ')) {
    event.preventDefault();
    openEventModal(card.dataset.eventId);
  }
});
elements.search.addEventListener('input', renderEvents);
document.querySelectorAll('.filter-chip').forEach((button) => {
  button.addEventListener('click', () => {
    activeFilter = button.dataset.filter;
    document.querySelectorAll('.filter-chip').forEach((chip) => chip.classList.toggle('selected', chip === button));
    renderEvents();
  });
});
document.getElementById('resetFilters').addEventListener('click', () => {
  elements.search.value = '';
  activeFilter = 'All';
  document.querySelectorAll('.filter-chip').forEach((chip) => chip.classList.toggle('selected', chip.dataset.filter === 'All'));
  renderEvents();
});
document.getElementById('organizerToggle').addEventListener('click', toggleOrganizerPanel);
document.getElementById('modalClose').addEventListener('click', closeEventModal);
elements.modal.addEventListener('click', (event) => { if (event.target === elements.modal) closeEventModal(); });
document.getElementById('registerButton').addEventListener('click', registerForEvent);
document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && !elements.modal.classList.contains('hidden')) closeEventModal(); });
elements.form.addEventListener('submit', (event) => {
  event.preventDefault();
  createEvent(new FormData(elements.form));
});
elements.managedList.addEventListener('click', (event) => {
  const button = event.target.closest('[data-delete-id]');
  if (!button) return;
  const eventId = button.dataset.deleteId;
  customEvents = customEvents.filter((item) => item.id !== eventId);
  registrations = registrations.filter((id) => id !== eventId);
  saveStorage(STORAGE_KEYS.events, customEvents);
  saveStorage(STORAGE_KEYS.registrations, registrations);
  renderEvents();
  renderManagedEvents();
  showToast('Your event has been removed.');
});
document.getElementById('menuToggle').addEventListener('click', () => {
  const nav = document.querySelector('.main-nav');
  const isOpen = nav.classList.toggle('open');
  document.getElementById('menuToggle').setAttribute('aria-expanded', String(isOpen));
});
document.querySelectorAll('.main-nav a').forEach((link) => link.addEventListener('click', () => {
  document.querySelector('.main-nav').classList.remove('open');
  document.getElementById('menuToggle').setAttribute('aria-expanded', 'false');
}));

renderEvents();
renderManagedEvents();
