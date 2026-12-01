import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { PhoneIcon, ToothLogoIcon, WhatsAppIcon } from '../components/DentalIcons';
import './AdminPanel.css';

export type AppointmentStatus = 'new' | 'contacted' | 'scheduled' | 'completed' | 'cancelled';

export interface AdminAppointment {
  id: number;
  name: string;
  phone: string;
  whatsapp_digits: string;
  service: string;
  problem: string;
  language: 'ru' | 'kk';
  status: AppointmentStatus;
  status_label: string;
  scheduled_for: string;
  scheduled_for_display: string;
  admin_note: string;
  created_at: string;
  created_at_display: string;
  updated_at: string;
}

interface AdminStats {
  total: number;
  new: number;
  contacted: number;
  scheduled: number;
  completed: number;
  cancelled: number;
  today: number;
}

interface AdminUser {
  username: string;
  email: string;
}

type ViewMode = 'table' | 'kanban' | 'schedule';

const STATUS_OPTIONS: { value: AppointmentStatus; label: string }[] = [
  { value: 'new', label: 'Новая заявка' },
  { value: 'contacted', label: 'Связались' },
  { value: 'scheduled', label: 'Записан на приём' },
  { value: 'completed', label: 'Приём завершён' },
  { value: 'cancelled', label: 'Отменена' },
];

const KANBAN_COLUMNS: { status: AppointmentStatus; title: string; next?: AppointmentStatus; nextLabel?: string }[] = [
  { status: 'new', title: 'Новые заявки', next: 'contacted', nextLabel: 'Связались →' },
  { status: 'contacted', title: 'В работе', next: 'scheduled', nextLabel: 'Записать →' },
  { status: 'scheduled', title: 'Записаны на приём', next: 'completed', nextLabel: 'Завершить ✓' },
  { status: 'completed', title: 'Завершены' },
];

const DEFAULT_SERVICES = [
  'Экстренная помощь при острой боли (24/7)',
  'Лечение кариеса и пульпита',
  'Удаление зуба / зуба мудрости',
  'Имплантация зубов',
  'Ортодонтия и брекеты',
  'Профессиональная чистка и отбеливание',
  'Протезирование и коронки',
];

const TOKEN_STORAGE_KEY = 'dr_arai_admin_token';

const API_BASE = (import.meta.env.VITE_API_URL as string | undefined) || '';

async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const candidates = API_BASE
    ? [`${API_BASE.replace(/\/$/, '')}${path}`]
    : [path, `http://127.0.0.1:8000${path}`];

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let lastErr: unknown = null;
  for (const url of candidates) {
    try {
      const res = await fetch(url, { ...options, headers });
      if (res.status === 404 && !url.startsWith('http')) {
        continue;
      }
      const data = (await res.json().catch(() => ({}))) as T & { error?: string };
      if (!res.ok) {
        const err = new Error(data.error || `Ошибка HTTP ${res.status}`) as Error & {
          status?: number;
        };
        err.status = res.status;
        throw err;
      }
      return data;
    } catch (err) {
      lastErr = err;
      if ((err as { status?: number })?.status === 401) {
        throw err;
      }
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error('Сервер недоступен');
}

function buildWhatsAppLink(item: Pick<AdminAppointment, 'whatsapp_digits' | 'name' | 'service'>) {
  if (!item.whatsapp_digits) return '';
  const text = `Здравствуйте, ${item.name}! Стоматология Dr. Arai по вашей заявке (${item.service || 'консультация'}).`;
  return `https://wa.me/${item.whatsapp_digits}?text=${encodeURIComponent(text)}`;
}

export const AdminPanel: React.FC = () => {
  const [token, setToken] = useState<string | null>(() => {
    try {
      return localStorage.getItem(TOKEN_STORAGE_KEY);
    } catch {
      return null;
    }
  });
  const [user, setUser] = useState<AdminUser | null>(null);
  const [authChecking, setAuthChecking] = useState<boolean>(Boolean(token));

  // Login form state
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Dashboard state
  const [viewMode, setViewMode] = useState<ViewMode>('table');
  const [items, setItems] = useState<AdminAppointment[]>([]);
  const [stats, setStats] = useState<AdminStats>({
    total: 0,
    new: 0,
    contacted: 0,
    scheduled: 0,
    completed: 0,
    cancelled: 0,
    today: 0,
  });
  const [loadingData, setLoadingData] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<AppointmentStatus | 'all'>('all');
  const [langFilter, setLangFilter] = useState<'all' | 'ru' | 'kk'>('all');
  const [toast, setToast] = useState<string | null>(null);

  // Drawer / Modal state
  const [editingItem, setEditingItem] = useState<AdminAppointment | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [savingForm, setSavingForm] = useState(false);

  // Form fields for edit/create drawer
  const [formName, setFormName] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formService, setFormService] = useState(DEFAULT_SERVICES[0]);
  const [formProblem, setFormProblem] = useState('');
  const [formStatus, setFormStatus] = useState<AppointmentStatus>('new');
  const [formScheduledFor, setFormScheduledFor] = useState('');
  const [formAdminNote, setFormAdminNote] = useState('');

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  const handleLogout = useCallback(() => {
    setToken(null);
    setUser(null);
    setAuthChecking(false);
    try {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const fetchDashboardData = useCallback(
    async (activeToken: string, silent = false) => {
      if (!silent) setLoadingData(true);
      try {
        const res = await apiFetch<{ stats: AdminStats; items: AdminAppointment[] }>(
          '/api/admin/appointments/',
          { method: 'GET' },
          activeToken
        );
        setStats(res.stats);
        setItems(res.items);
      } catch (err) {
        if ((err as { status?: number })?.status === 401) {
          handleLogout();
        }
      } finally {
        if (!silent) setLoadingData(false);
      }
    },
    [handleLogout]
  );

  useEffect(() => {
    document.title = 'Dr. Arai — Админ-панель';
  }, []);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    (async () => {
      try {
        const me = await apiFetch<{ user: AdminUser }>('/api/admin/me/', { method: 'GET' }, token);
        if (!cancelled) {
          setUser(me.user);
          await fetchDashboardData(token);
        }
      } catch {
        if (!cancelled) handleLogout();
      } finally {
        if (!cancelled) setAuthChecking(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token, fetchDashboardData, handleLogout]);

  // Auto-refresh every 15 seconds while logged in
  useEffect(() => {
    if (!token || !user) return;
    const interval = window.setInterval(() => {
      void fetchDashboardData(token, true);
    }, 15000);
    return () => window.clearInterval(interval);
  }, [token, user, fetchDashboardData]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    setLoginError(null);
    try {
      const res = await apiFetch<{ token: string; user: AdminUser }>('/api/admin/login/', {
        method: 'POST',
        body: JSON.stringify({
          username: loginUsername.trim(),
          password: loginPassword,
        }),
      });
      try {
        localStorage.setItem(TOKEN_STORAGE_KEY, res.token);
      } catch {
        // ignore
      }
      setToken(res.token);
      setUser(res.user);
      await fetchDashboardData(res.token);
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Неверный логин или пароль');
    } finally {
      setLoginLoading(false);
    }
  };

  const openEditDrawer = (item: AdminAppointment) => {
    setIsCreating(false);
    setEditingItem(item);
    setFormName(item.name);
    setFormPhone(item.phone);
    setFormService(item.service || DEFAULT_SERVICES[0]);
    setFormProblem(item.problem);
    setFormStatus(item.status);
    setFormScheduledFor(item.scheduled_for);
    setFormAdminNote(item.admin_note);
  };

  const openCreateDrawer = () => {
    setEditingItem(null);
    setIsCreating(true);
    setFormName('');
    setFormPhone('');
    setFormService(DEFAULT_SERVICES[0]);
    setFormProblem('');
    setFormStatus('scheduled');
    setFormScheduledFor('');
    setFormAdminNote('');
  };

  const closeDrawer = () => {
    setEditingItem(null);
    setIsCreating(false);
  };

  const handleQuickStatusChange = async (id: number, newStatus: AppointmentStatus) => {
    if (!token) return;
    try {
      await apiFetch<{ item: AdminAppointment }>(
        `/api/admin/appointments/${id}/`,
        {
          method: 'PATCH',
          body: JSON.stringify({ status: newStatus }),
        },
        token
      );
      await fetchDashboardData(token, true);
      showToast('Статус заявки обновлён');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Ошибка обновления');
    }
  };

  const handleDelete = async (id: number) => {
    if (!token) return;
    if (!window.confirm(`Удалить заявку №${id}? Это действие нельзя отменить.`)) return;
    try {
      await apiFetch(`/api/admin/appointments/${id}/`, { method: 'DELETE' }, token);
      if (editingItem?.id === id) closeDrawer();
      await fetchDashboardData(token, true);
      showToast(`Заявка №${id} удалена`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Ошибка удаления');
    }
  };

  const handleDrawerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSavingForm(true);
    try {
      const payload = {
        name: formName,
        phone: formPhone,
        service: formService,
        problem: formProblem,
        status: formStatus,
        scheduled_for: formScheduledFor,
        admin_note: formAdminNote,
      };
      if (isCreating) {
        await apiFetch('/api/admin/appointments/', { method: 'POST', body: JSON.stringify(payload) }, token);
        showToast('Новая запись успешно добавлена');
      } else if (editingItem) {
        await apiFetch(
          `/api/admin/appointments/${editingItem.id}/`,
          { method: 'PATCH', body: JSON.stringify(payload) },
          token
        );
        showToast(`Заявка №${editingItem.id} сохранена`);
      }
      closeDrawer();
      await fetchDashboardData(token, true);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Не удалось сохранить');
    } finally {
      setSavingForm(false);
    }
  };

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (langFilter !== 'all' && item.language !== langFilter) return false;
      if (!q) return true;
      return (
        String(item.id).includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        item.service.toLowerCase().includes(q) ||
        item.problem.toLowerCase().includes(q) ||
        item.admin_note.toLowerCase().includes(q)
      );
    });
  }, [items, searchQuery, statusFilter, langFilter]);

  const scheduledItems = useMemo(() => {
    return [...items]
      .filter((i) => Boolean(i.scheduled_for) && i.status !== 'cancelled')
      .sort((a, b) => a.scheduled_for.localeCompare(b.scheduled_for));
  }, [items]);

  const exportCsv = () => {
    const header = [
      'ID',
      'Имя пациента',
      'Телефон',
      'Услуга',
      'Комментарий',
      'Статус',
      'Язык',
      'Время приёма',
      'Заметка администратора',
      'Дата создания',
    ];
    const rows = filteredItems.map((i) => [
      i.id,
      i.name,
      i.phone,
      i.service,
      i.problem.replace(/\r?\n/g, ' '),
      i.status_label,
      i.language === 'kk' ? 'Қазақша' : 'Русский',
      i.scheduled_for_display,
      i.admin_note.replace(/\r?\n/g, ' '),
      i.created_at_display,
    ]);
    const csvContent =
      '\uFEFF' +
      [header, ...rows]
        .map((row) => row.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(';'))
        .join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `dr_arai_leads_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (authChecking) {
    return (
      <div className="adm-login-page">
        <div className="adm-loader">Загрузка панели управления...</div>
      </div>
    );
  }

  // LOGIN SCREEN
  if (!token || !user) {
    return (
      <div className="adm-login-page">
        <div className="adm-login-card">
          <div className="adm-login-brand">
            <ToothLogoIcon className="adm-login-logo" />
            <div>
              <h1>Dr. Arai CRM</h1>
              <p>Админ-панель стоматологии • 24/7</p>
            </div>
          </div>

          <form className="adm-login-form" onSubmit={handleLoginSubmit}>
            <label className="adm-field">
              <span>Логин администратора</span>
              <input
                type="text"
                required
                autoFocus
                autoComplete="username"
                value={loginUsername}
                onChange={(e) => setLoginUsername(e.target.value)}
                placeholder="admin"
              />
            </label>

            <label className="adm-field">
              <span>Пароль</span>
              <div className="adm-pass-wrap">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  className="adm-pass-toggle"
                  onClick={() => setShowPassword((v) => !v)}
                >
                  {showPassword ? 'Скрыть' : 'Показать'}
                </button>
              </div>
            </label>

            {loginError && <div className="adm-login-error">{loginError}</div>}

            <button type="submit" disabled={loginLoading} className="adm-login-btn">
              {loginLoading ? 'Вход...' : 'Войти в панель'}
            </button>
          </form>

          <a href="/" className="adm-back-site">
            ← Вернуться на сайт клиники
          </a>
        </div>
      </div>
    );
  }

  // MAIN ADMIN DASHBOARD
  return (
    <div className="adm-layout">
      <aside className="adm-sidebar">
        <div className="adm-sidebar__brand">
          <ToothLogoIcon className="adm-sidebar__logo" />
          <div>
            <strong>Dr. Arai</strong>
            <span>Панель клиники 24/7</span>
          </div>
        </div>

        <nav className="adm-sidebar__nav">
          <button
            type="button"
            className={`adm-nav-item ${viewMode === 'table' ? 'is-active' : ''}`}
            onClick={() => setViewMode('table')}
          >
            <span>📋 Все заявки</span>
            {stats.new > 0 && <span className="adm-nav-badge">{stats.new}</span>}
          </button>

          <button
            type="button"
            className={`adm-nav-item ${viewMode === 'kanban' ? 'is-active' : ''}`}
            onClick={() => setViewMode('kanban')}
          >
            <span>🗂 Воронка (Канбан)</span>
          </button>

          <button
            type="button"
            className={`adm-nav-item ${viewMode === 'schedule' ? 'is-active' : ''}`}
            onClick={() => setViewMode('schedule')}
          >
            <span>📅 Расписание приёмов</span>
            {scheduledItems.length > 0 && (
              <span className="adm-nav-badge adm-nav-badge--soft">{scheduledItems.length}</span>
            )}
          </button>
        </nav>

        <div className="adm-sidebar__footer">
          <div className="adm-user-chip">
            <span className="adm-user-avatar">{user.username.slice(0, 1).toUpperCase()}</span>
            <div className="adm-user-meta">
              <strong>{user.username}</strong>
              <span>Администратор</span>
            </div>
          </div>

          <div className="adm-sidebar__links">
            <a href="/" className="adm-side-btn">
              ↗ На сайт
            </a>
            <button type="button" className="adm-side-btn adm-side-btn--logout" onClick={handleLogout}>
              Выйти
            </button>
          </div>
        </div>
      </aside>

      <div className="adm-main">
        <header className="adm-topbar">
          <div>
            <h1 className="adm-topbar__title">
              {viewMode === 'table' && 'Заявки с сайта и записи'}
              {viewMode === 'kanban' && 'Воронка обработки пациентов'}
              {viewMode === 'schedule' && 'График назначенных приёмов'}
            </h1>
            <p className="adm-topbar__sub">
              Автообновление каждые 15 сек • Кызылорда, ул. А. Байтурсынова, 123
            </p>
          </div>

          <div className="adm-topbar__actions">
            <button
              type="button"
              className="adm-btn adm-btn--ghost"
              onClick={() => token && void fetchDashboardData(token)}
              disabled={loadingData}
            >
              {loadingData ? 'Обновление...' : '↻ Обновить'}
            </button>
            <button type="button" className="adm-btn adm-btn--outline" onClick={exportCsv}>
              ⬇ Скачать CSV
            </button>
            <button type="button" className="adm-btn adm-btn--primary" onClick={openCreateDrawer}>
              + Новая запись
            </button>
          </div>
        </header>

        {/* KPI CARDS */}
        <section className="adm-kpis" aria-label="Статистика заявок">
          <button
            type="button"
            className={`adm-kpi adm-kpi--new ${statusFilter === 'new' ? 'is-selected' : ''}`}
            onClick={() => setStatusFilter((f) => (f === 'new' ? 'all' : 'new'))}
          >
            <div className="adm-kpi__top">
              <span>Новые заявки</span>
              {stats.new > 0 && <span className="adm-pulse" />}
            </div>
            <strong>{stats.new}</strong>
          </button>

          <button
            type="button"
            className={`adm-kpi adm-kpi--contacted ${statusFilter === 'contacted' ? 'is-selected' : ''}`}
            onClick={() => setStatusFilter((f) => (f === 'contacted' ? 'all' : 'contacted'))}
          >
            <div className="adm-kpi__top">
              <span>Связались</span>
            </div>
            <strong>{stats.contacted}</strong>
          </button>

          <button
            type="button"
            className={`adm-kpi adm-kpi--scheduled ${statusFilter === 'scheduled' ? 'is-selected' : ''}`}
            onClick={() => setStatusFilter((f) => (f === 'scheduled' ? 'all' : 'scheduled'))}
          >
            <div className="adm-kpi__top">
              <span>Записаны на приём</span>
            </div>
            <strong>{stats.scheduled}</strong>
          </button>

          <button
            type="button"
            className={`adm-kpi adm-kpi--completed ${statusFilter === 'completed' ? 'is-selected' : ''}`}
            onClick={() => setStatusFilter((f) => (f === 'completed' ? 'all' : 'completed'))}
          >
            <div className="adm-kpi__top">
              <span>Завершены</span>
            </div>
            <strong>{stats.completed}</strong>
          </button>

          <button
            type="button"
            className={`adm-kpi adm-kpi--total ${statusFilter === 'all' ? 'is-selected' : ''}`}
            onClick={() => setStatusFilter('all')}
          >
            <div className="adm-kpi__top">
              <span>Всего (сегодня: {stats.today})</span>
            </div>
            <strong>{stats.total}</strong>
          </button>
        </section>

        {/* FILTER TOOLBAR */}
        {viewMode !== 'schedule' && (
          <section className="adm-toolbar">
            <div className="adm-search">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Поиск по имени, телефону, услуге или заметке..."
              />
            </div>

            <div className="adm-filters">
              <div className="adm-pill-group">
                <button
                  type="button"
                  className={`adm-pill ${statusFilter === 'all' ? 'is-active' : ''}`}
                  onClick={() => setStatusFilter('all')}
                >
                  Все ({stats.total})
                </button>
                {STATUS_OPTIONS.map((st) => (
                  <button
                    key={st.value}
                    type="button"
                    className={`adm-pill ${statusFilter === st.value ? 'is-active' : ''}`}
                    onClick={() => setStatusFilter(st.value)}
                  >
                    {st.label}
                  </button>
                ))}
              </div>

              <select
                value={langFilter}
                onChange={(e) => setLangFilter(e.target.value as 'all' | 'ru' | 'kk')}
                className="adm-lang-select"
                aria-label="Фильтр по языку"
              >
                <option value="all">Все языки</option>
                <option value="ru">Русский (RU)</option>
                <option value="kk">Қазақша (KZ)</option>
              </select>
            </div>
          </section>
        )}

        {/* VIEW 1: TABLE */}
        {viewMode === 'table' && (
          <section className="adm-card">
            {filteredItems.length === 0 ? (
              <div className="adm-empty">
                <h3>Заявок пока нет</h3>
                <p>
                  Когда пациент отправит форму на сайте или вы нажмёте «+ Новая запись», заявка
                  сразу появится здесь.
                </p>
              </div>
            ) : (
              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th>№</th>
                      <th>Пациент</th>
                      <th>Телефон и связь</th>
                      <th>Услуга / Проблема</th>
                      <th>Время приёма</th>
                      <th>Статус</th>
                      <th>Создана</th>
                      <th>Действия</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredItems.map((item) => {
                      const waUrl = buildWhatsAppLink(item);
                      return (
                        <tr key={item.id} className={item.status === 'new' ? 'is-new-row' : ''}>
                          <td className="adm-td-id">#{item.id}</td>
                          <td>
                            <button
                              type="button"
                              className="adm-patient-link"
                              onClick={() => openEditDrawer(item)}
                            >
                              {item.name}
                            </button>
                            <span className="adm-lang-tag">
                              {item.language === 'kk' ? 'ҚАЗ' : 'РУС'}
                            </span>
                          </td>
                          <td>
                            <div className="adm-phone-text">{item.phone}</div>
                            <div className="adm-contact-btns">
                              {waUrl && (
                                <a
                                  href={waUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="adm-mini-btn adm-mini-btn--wa"
                                  title="Написать в WhatsApp"
                                >
                                  <WhatsAppIcon /> WhatsApp
                                </a>
                              )}
                              {item.whatsapp_digits && (
                                <a
                                  href={`tel:+${item.whatsapp_digits}`}
                                  className="adm-mini-btn adm-mini-btn--call"
                                  title="Позвонить"
                                >
                                  <PhoneIcon /> Звонок
                                </a>
                              )}
                            </div>
                          </td>
                          <td className="adm-td-service">
                            <strong>{item.service || 'Консультация'}</strong>
                            {item.problem && <p>{item.problem}</p>}
                            {item.admin_note && (
                              <span className="adm-note-preview">📌 {item.admin_note}</span>
                            )}
                          </td>
                          <td>
                            {item.scheduled_for_display ? (
                              <span className="adm-sched-badge">
                                🗓 {item.scheduled_for_display}
                              </span>
                            ) : (
                              <button
                                type="button"
                                className="adm-assign-time-btn"
                                onClick={() => openEditDrawer(item)}
                              >
                                + Назначить время
                              </button>
                            )}
                          </td>
                          <td>
                            <select
                              value={item.status}
                              onChange={(e) =>
                                void handleQuickStatusChange(
                                  item.id,
                                  e.target.value as AppointmentStatus
                                )
                              }
                              className={`adm-status-select adm-status-select--${item.status}`}
                            >
                              {STATUS_OPTIONS.map((st) => (
                                <option key={st.value} value={st.value}>
                                  {st.label}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="adm-td-date">{item.created_at_display}</td>
                          <td>
                            <div className="adm-row-actions">
                              <button
                                type="button"
                                className="adm-action-btn"
                                onClick={() => openEditDrawer(item)}
                              >
                                Открыть
                              </button>
                              <button
                                type="button"
                                className="adm-action-btn adm-action-btn--danger"
                                onClick={() => void handleDelete(item.id)}
                              >
                                ✕
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* VIEW 2: KANBAN */}
        {viewMode === 'kanban' && (
          <section className="adm-kanban">
            {KANBAN_COLUMNS.map((col) => {
              const colItems = filteredItems.filter((i) => i.status === col.status);
              return (
                <div key={col.status} className={`adm-kanban-col adm-kanban-col--${col.status}`}>
                  <div className="adm-kanban-col__header">
                    <h3>{col.title}</h3>
                    <span>{colItems.length}</span>
                  </div>

                  <div className="adm-kanban-col__body">
                    {colItems.length === 0 ? (
                      <div className="adm-kanban-empty">Нет заявок</div>
                    ) : (
                      colItems.map((item) => {
                        const waUrl = buildWhatsAppLink(item);
                        return (
                          <article key={item.id} className="adm-kcard">
                            <div className="adm-kcard__top">
                              <span className="adm-kcard__id">#{item.id}</span>
                              <span className="adm-kcard__date">{item.created_at_display}</span>
                            </div>
                            <h4
                              className="adm-kcard__name"
                              onClick={() => openEditDrawer(item)}
                            >
                              {item.name}
                            </h4>
                            <p className="adm-kcard__phone">{item.phone}</p>
                            <span className="adm-kcard__service">
                              {item.service || 'Консультация'}
                            </span>
                            {item.problem && <p className="adm-kcard__problem">{item.problem}</p>}
                            {item.scheduled_for_display && (
                              <div className="adm-sched-badge">🗓 {item.scheduled_for_display}</div>
                            )}

                            <div className="adm-kcard__footer">
                              <div className="adm-contact-btns">
                                {waUrl && (
                                  <a
                                    href={waUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="adm-mini-btn adm-mini-btn--wa"
                                  >
                                    WhatsApp
                                  </a>
                                )}
                                <button
                                  type="button"
                                  className="adm-mini-btn"
                                  onClick={() => openEditDrawer(item)}
                                >
                                  Карточка
                                </button>
                              </div>

                              {col.next && (
                                <button
                                  type="button"
                                  className="adm-kcard__advance"
                                  onClick={() => void handleQuickStatusChange(item.id, col.next!)}
                                >
                                  {col.nextLabel}
                                </button>
                              )}
                            </div>
                          </article>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </section>
        )}

        {/* VIEW 3: SCHEDULE */}
        {viewMode === 'schedule' && (
          <section className="adm-card">
            {scheduledItems.length === 0 ? (
              <div className="adm-empty">
                <h3>Назначенных по времени приёмов пока нет</h3>
                <p>
                  Откройте любую заявку и укажите «Дата и время приёма», чтобы она отобразилась в
                  расписании врача.
                </p>
              </div>
            ) : (
              <div className="adm-schedule-list">
                {scheduledItems.map((item) => {
                  const waUrl = buildWhatsAppLink(item);
                  return (
                    <div key={item.id} className="adm-schedule-card">
                      <div className="adm-schedule-card__time">
                        <strong>{item.scheduled_for_display}</strong>
                        <span>Заявка #{item.id}</span>
                      </div>
                      <div className="adm-schedule-card__info">
                        <h4>{item.name}</h4>
                        <p>
                          {item.phone} • <strong>{item.service || 'Консультация'}</strong>
                        </p>
                        {item.admin_note && <p className="adm-note-preview">📌 {item.admin_note}</p>}
                      </div>
                      <div className="adm-schedule-card__actions">
                        {waUrl && (
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="adm-mini-btn adm-mini-btn--wa"
                          >
                            WhatsApp
                          </a>
                        )}
                        <button
                          type="button"
                          className="adm-action-btn"
                          onClick={() => openEditDrawer(item)}
                        >
                          Редактировать
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </div>

      {/* SLIDE-OVER DRAWER FOR CREATE / EDIT */}
      {(editingItem || isCreating) && (
        <div className="adm-drawer-backdrop" onClick={closeDrawer}>
          <div className="adm-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="adm-drawer__header">
              <div>
                <h2>
                  {isCreating
                    ? 'Новая запись пациента'
                    : `Заявка №${editingItem?.id} — ${editingItem?.name}`}
                </h2>
                {editingItem && (
                  <p>
                    Создана: {editingItem.created_at_display} • Язык:{' '}
                    {editingItem.language === 'kk' ? 'Қазақша' : 'Русский'}
                  </p>
                )}
              </div>
              <button type="button" className="adm-drawer__close" onClick={closeDrawer}>
                ✕
              </button>
            </div>

            <form className="adm-drawer__form" onSubmit={handleDrawerSubmit}>
              <div className="adm-form-grid">
                <label className="adm-field">
                  <span>Имя пациента *</span>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="Например: Айгерим Серикова"
                  />
                </label>

                <label className="adm-field">
                  <span>Телефон / WhatsApp *</span>
                  <input
                    type="tel"
                    required
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    placeholder="+7 (701) 000-00-00"
                  />
                </label>
              </div>

              <label className="adm-field">
                <span>Услуга</span>
                <select value={formService} onChange={(e) => setFormService(e.target.value)}>
                  {!DEFAULT_SERVICES.includes(formService) && formService && (
                    <option value={formService}>{formService}</option>
                  )}
                  {DEFAULT_SERVICES.map((srv) => (
                    <option key={srv} value={srv}>
                      {srv}
                    </option>
                  ))}
                </select>
              </label>

              <div className="adm-form-grid">
                <label className="adm-field">
                  <span>Статус заявки</span>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as AppointmentStatus)}
                  >
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st.value} value={st.value}>
                        {st.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="adm-field">
                  <span>Дата и время приёма</span>
                  <input
                    type="datetime-local"
                    value={formScheduledFor}
                    onChange={(e) => setFormScheduledFor(e.target.value)}
                  />
                </label>
              </div>

              <label className="adm-field">
                <span>Описание проблемы (от пациента)</span>
                <textarea
                  rows={3}
                  value={formProblem}
                  onChange={(e) => setFormProblem(e.target.value)}
                  placeholder="Жалобы, пожелания по времени..."
                />
              </label>

              <label className="adm-field">
                <span>Заметка администратора / врача</span>
                <textarea
                  rows={3}
                  value={formAdminNote}
                  onChange={(e) => setFormAdminNote(e.target.value)}
                  placeholder="Внутренняя заметка: кабинет, предварительная цена, врач..."
                />
              </label>

              <div className="adm-drawer__actions">
                {editingItem && (
                  <button
                    type="button"
                    className="adm-btn adm-btn--danger"
                    onClick={() => void handleDelete(editingItem.id)}
                  >
                    Удалить
                  </button>
                )}
                <div className="adm-drawer__actions-right">
                  <button type="button" className="adm-btn adm-btn--ghost" onClick={closeDrawer}>
                    Отмена
                  </button>
                  <button type="submit" disabled={savingForm} className="adm-btn adm-btn--primary">
                    {savingForm ? 'Сохранение...' : 'Сохранить'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {toast && <div className="adm-toast">{toast}</div>}
    </div>
  );
};
