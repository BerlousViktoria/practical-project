import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginUser, logAction } from '../services/api.js';
import './ProfilePage.css';

const ProfilePage = ({ currentUser, setCurrentUser }) => {
  const modalForm = {
    password: '',
    login: '',
  };

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState(modalForm);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();

  const handleReset = () => {
    setFormData(modalForm);
    setError('');
  };

  const closeModal = () => {
    setIsModalOpen(false);
    handleReset();
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleLogOut = async () => {
    setIsLoading(true);
    setError('');

    try {
      if (currentUser) {
        await logAction({
          user_name: currentUser.full_name,
          action: 'Завершив(ла) робочу сесію (вихід із системи)',
        });
      }
      setCurrentUser(null);
    } catch (err) {
      console.error(err);
      setCurrentUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedPassword = formData.password.trim();
    const trimmedLogin = formData.login.trim();

    if (trimmedLogin.length === 0) {
      setError('Логін не може бути порожнім');
      return;
    }

    if (trimmedPassword.length === 0) {
      setError('Пароль не може бути порожнім');
      return;
    }

    setIsLoading(true);

    try {
      const user = await loginUser(trimmedLogin, trimmedPassword);
      await logAction({
        user_name: user.full_name,
        action: 'Увійшов(ла) у корпоративний портал',
      });

      setCurrentUser(user);
      closeModal();
    } catch (err) {
      setError(`Помилка входу: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="profile-wrap">
      <h1 className="profile-title">Профіль та робоча сесія</h1>

      <div className="profile-layout">
        <section className="profile-card">
          {currentUser ? (
            <>
              <div className="profile-header">
                <span className="status-badge status-active">Активна сесія</span>
                <h2 className="user-fullname">{currentUser.full_name}</h2>
                <p className="user-role">{currentUser.role}</p>
              </div>

              <dl className="profile-details">
                <div className="detail-row">
                  <dt className="detail-label">Організація:</dt>
                  <dd className="detail-value">ТОВ «ЛЛД-АУДИТ»</dd>
                </div>
                <div className="detail-row">
                  <dt className="detail-label">Корпоративний логін:</dt>
                  <dd className="detail-value">{currentUser.login}</dd>
                </div>
                <div className="detail-row">
                  <dt className="detail-label">Журналювання дій:</dt>
                  <dd className="detail-value">Увімкнено</dd>
                </div>
              </dl>

              <div className="profile-actions">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => navigate('/dashboard')}
                >
                  Перейти до бази персоналу
                </button>
                <button
                  type="button"
                  className="btn-danger"
                  onClick={handleLogOut}
                  disabled={isLoading}
                >
                  {isLoading ? 'Вихід...' : 'Вийти із системи'}
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="profile-header">
                <span className="status-badge status-guest">Не авторизовано</span>
                <p className="user-role">Увійдіть у систему</p>
              </div>

              <div className="profile-actions">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => setIsModalOpen(true)}
                >
                  Увійти
                </button>
              </div>
            </>
          )}
        </section>

        <section className="profile-info-card">
          <h3>Про внутрішній HR-портал</h3>
          <p>
            Система призначена для централізованого обліку штату працівників ТОВ «ЛЛД-АУДИТ»,
            контролю форматів зайнятості та формування кадрової аналітики.
          </p>
          <ul>
            <li>Усі зміни в базі персоналу фіксуються в журналі подій від імені авторизованого фахівця.</li>
            <li>Дані синхронізуються з хмарною базою PostgreSQL у реальному часі.</li>
          </ul>
        </section>
      </div>

      {isModalOpen && (
        <div className="modal-backdrop" onClick={closeModal}>
          <div className="modal-window" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Вхід у корпоративний портал</h2>
              <button type="button" className="modal-close" onClick={closeModal}>
                ×
              </button>
            </div>

            <form className="modal-form" onSubmit={handleLogin}>
              <div className="form-group">
                <label htmlFor="login">Корпоративний логін</label>
                <input
                  id="login"
                  name="login"
                  type="text"
                  placeholder="kovalchuk@lld-audit.ua"
                  value={formData.login}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label htmlFor="password">Пароль</label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="••••"
                  value={formData.password}
                  onChange={handleChange}
                />
              </div>

              {error && <p className="modal-error">{error}</p>}

              <div className="modal-hint">
                Тестовий доступ: <strong>kovalchuk@lld-audit.ua</strong> / <strong>1234</strong>
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={closeModal}>
                  Скасувати
                </button>
                <button type="submit" className="btn-primary" disabled={isLoading}>
                  {isLoading ? 'Перевірка...' : 'Увійти'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
};

export default ProfilePage;