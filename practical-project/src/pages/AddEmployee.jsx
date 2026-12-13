import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { addEmployee, logAction } from '../services/api';
import './AddEmployee.css';

const initialFormState = {
  full_name: '',
  position: '',
  department: 'Аудит',
  work_format: 'Офіс',
  status: 'Працює',
  hire_date: new Date().toISOString().split('T')[0],
};

const AddEmployeePage = ({ currentUser }) => {
  const [formData, setFormData] = useState(initialFormState);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  

  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleReset = () => {
    setFormData(initialFormState);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedName = formData.full_name.trim();
    const nameRegex = /^[А-Яа-яІіЇїЄєҐґA-Za-z\s'.-]+$/;

    if (trimmedName.length < 3 || !nameRegex.test(trimmedName)) {
      setError("ПІБ має містити щонайменше 3 літери та лише дозволені символи («'», «.», «-»).");
      return;
    }

    if (formData.position.trim().length < 2) {
      setError('Вкажіть повну назву посади працівника.');
      return;
    }

    if (!formData.hire_date) {
      setError('Оберіть дату підпису контракту.');
      return;
    }

    try {
      setIsSubmitting(true);

      const newEmployee = await addEmployee({
        ...formData,
        full_name: trimmedName,
        position: formData.position.trim(),
      });

      const authorName = currentUser ? currentUser.full_name : 'Гість (без авторизації)';
      await logAction({
        user_name: authorName,
        action: `Додав(ла) нового працівника: ${newEmployee.full_name} (${newEmployee.position}, відділ «${newEmployee.department}»)`,
      });

      navigate('/dashboard');
    } catch (err) {
      setError(`Помилка збереження: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="content-wrap">
      <h1 className="info-title">Створення нового працівника</h1>

      {currentUser ? (<>
      <div className="add-layout">
        <div className="add-left-column">
          <section className="info-section">
            <ul className="info-list">
              <li className="info-item">
                <strong className="info-point">ПІБ працівника:</strong>{' '}
                складається не менше ніж із 3 літер і не містить розділових знаків, окрім «'», «.» та «-».
              </li>
              <li className="info-item">
                <strong className="info-point">Посада працівника:</strong>{' '}
                вказується повною назвою без скорочень (наприклад: Провідний аудитор, Податковий консультант).
              </li>
              <li className="info-item">
                <strong className="info-point">Відділ:</strong>{' '}
                Аудит, Бухгалтерія, Податковий консалтинг, ІТ або Адміністрація.
              </li>
              <li className="info-item">
                <strong className="info-point">Формат роботи:</strong>{' '}
                Офіс, Гібрид або Дистанційно.
              </li>
              <li className="info-item">
                <strong className="info-point">Статус:</strong>{' '}
                Працює, Відпустка, Лікарняний або Звільнений.
              </li>
              <li className="info-item">
                <strong className="info-point">Дата підпису контракту:</strong>{' '}
                вказується фактична дата прийняття на роботу, а не дата внесення в базу.
              </li>
            </ul>
          </section>

          <section className="form-section">
            <form className="employee-form" onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="full_name">ПІБ працівника</label>
                  <input
                    id="full_name"
                    type="text"
                    name="full_name"
                    placeholder="Іваненко Петро Сергійович"
                    value={formData.full_name}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="position">Посада</label>
                  <input
                    id="position"
                    type="text"
                    name="position"
                    placeholder="Провідний аудитор"
                    value={formData.position}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="department">Відділ</label>
                  <select
                    id="department"
                    name="department"
                    value={formData.department}
                    onChange={handleChange}
                  >
                    <option value="Аудит">Аудит</option>
                    <option value="Бухгалтерія">Бухгалтерія</option>
                    <option value="Податковий консалтинг">Податковий консалтинг</option>
                    <option value="ІТ">ІТ</option>
                    <option value="Адміністрація">Адміністрація</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="work_format">Формат роботи</label>
                  <select
                    id="work_format"
                    name="work_format"
                    value={formData.work_format}
                    onChange={handleChange}
                  >
                    <option value="Офіс">Офіс</option>
                    <option value="Гібрид">Гібрид</option>
                    <option value="Дистанційно">Дистанційно</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="status">Статус</label>
                  <select
                    id="status"
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                  >
                    <option value="Працює">Працює</option>
                    <option value="Відпустка">Відпустка</option>
                    <option value="Лікарняний">Лікарняний</option>
                    <option value="Звільнений">Звільнений</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="hire_date">Дата підпису контракту</label>
                  <input
                    id="hire_date"
                    type="date"
                    name="hire_date"
                    value={formData.hire_date}
                    onChange={handleChange}
                  />
                </div>
              </div>

              {error && <p className="form-error">*{error}</p>}

              <div className="form-actions">
                <button type="button" className="btn-secondary" onClick={handleReset}>
                  Очистити форму
                </button>
                <button type="submit" className="btn-primary" disabled={isSubmitting}>
                  {isSubmitting ? 'Збереження...' : 'Додати працівника'}
                </button>
              </div>
            </form>
          </section>
        </div>

        <section className="preview-section">
          <h2 className="preview-heading">Картка працівника матиме вигляд:</h2>

          <article className="preview-card">
            <div className="preview-grid">
              <div className="preview-field">
                <span className="preview-label">ПІБ</span>
                <div className="preview-value">
                  {formData.full_name.trim() || 'Не вказано'}
                </div>
              </div>

              <div className="preview-field">
                <span className="preview-label">Відділ</span>
                <div className="preview-value">{formData.department}</div>
              </div>

              <div className="preview-field">
                <span className="preview-label">Статус</span>
                <div className="preview-value">{formData.status}</div>
              </div>

              <div className="preview-field">
                <span className="preview-label">Посада</span>
                <div className="preview-value">
                  {formData.position.trim() || 'Не вказано'}
                </div>
              </div>

              <div className="preview-field">
                <span className="preview-label">Формат роботи</span>
                <div className="preview-value">{formData.work_format}</div>
              </div>

              <div className="preview-field">
                <span className="preview-label">Дата найму</span>
                <div className="preview-value">
                  {formData.hire_date || 'Не обрано'}
                </div>
              </div>
            </div>
          </article>
        </section>
      </div>
      
      </>) : (
            <section className='profile-card'>
              <div className="profile-header">
                <span className="status-badge status-guest">Не авторизовано</span>
                <p className="user-role">Увійдіть у систему</p>
              </div>

              <div className="profile-actions">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => navigate('/', { state: { openLoginModal: true } })}
                >
                  Перейти у профіль та увійти в обліковий запис
                </button>
              </div>
            </section>        
      )}
      
    </main>
  );
};

export default AddEmployeePage;