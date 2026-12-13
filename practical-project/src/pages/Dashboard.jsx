import { useNavigate } from 'react-router-dom';
import { exportEmployeesToCsv } from '../utils/exportCsv';
import { useState, useEffect } from 'react';
import { deleteEmployee, updateEmployee, getEmployees, logAction } from '../services/api';
import './Dashboard.css';

const Dashboard = ({ currentUser }) => {
  const [employees, setEmployees] = useState([]);
  const [isLoading, setIsLoading] = useState(Boolean(currentUser));
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('Усі');
  const [formatFilter, setFormatFilter] = useState('Усі');

  const navigate = useNavigate();

  useEffect(() => {
    if (!currentUser) {
      return;
    }

    const fetchEmployees = async () => {
      setIsLoading(true);
      setError('');
      try {
        const data = await getEmployees();
        setEmployees(data);
      } catch (err) {
        setError(`Помилка завантаження даних: ${err.message}`);
      } finally {
        setIsLoading(false);
      }
    };

    fetchEmployees();
  }, [currentUser]);

  const filteredEmployees = employees.filter((emp) => {
    const query = searchQuery.trim().toLowerCase();
    const matchesSearch =
      emp.full_name.toLowerCase().includes(query) ||
      emp.position.toLowerCase().includes(query);
    const matchesDepartment =
      departmentFilter === 'Усі' || emp.department === departmentFilter;
    const matchesFormat =
      formatFilter === 'Усі' || emp.work_format === formatFilter;

    return matchesSearch && matchesDepartment && matchesFormat;
  });

  const handleStatusChange = async (employee, newStatus) => {
    setError('');
    try {
      await updateEmployee(employee.id, { status: newStatus });
      setEmployees((prev) =>
        prev.map((item) =>
          item.id === employee.id ? { ...item, status: newStatus } : item
        )
      );

      await logAction({
        user_name: currentUser.full_name,
        action: `Змінив(ла) статус працівника ${employee.full_name} на «${newStatus}»`,
      });
    } catch (err) {
      setError(`Помилка оновлення статусу: ${err.message}`);
    }
  };

  const handleDelete = async (employee) => {
    const confirmed = window.confirm(
      `Видалити запис працівника ${employee.full_name} (${employee.position})?`
    );
    if (!confirmed) {
      return;
    }

    setError('');
    try {
      await deleteEmployee(employee.id);
      setEmployees((prev) => prev.filter((item) => item.id !== employee.id));

      await logAction({
        user_name: currentUser.full_name,
        action: `Видалив(ла) працівника ${employee.full_name} (${employee.position})`,
      });
    } catch (err) {
      setError(`Помилка видалення: ${err.message}`);
    }
  };

  const handleExport = async() => {
    if (filteredEmployees.length == 0) {
      return;
    }

    exportEmployeesToCsv(filteredEmployees);

    try{
      await logAction({
        user_name: currentUser.full_name,
        action: `Експортував(ла) список працівників у CSV`
      });
    } catch(err){
      setError(err.message);
    }
  };

  return (
    <main className="dashboard-wrap">
      <h1 className="dashboard-title">База персоналу ТОВ «ЛЛД-АУДИТ»</h1>
      {currentUser ? (
        <>
          <header className="dashboard-header">
            <div>
              <p className="dashboard-subtitle">
                Загальна кількість записів у штаті: {employees.length}
              </p>
            </div>
            <button
              type="button"
              className="btn-primary"
              onClick={() => navigate('/add')}
            >
              + Додати працівника
            </button>
          </header>

          <section className="filters-bar">
            <div className="filter-group filter-search">
              <label htmlFor="search">Пошук працівника</label>
              <input
                id="search"
                type="text"
                placeholder="Введіть ПІБ або посаду..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="filter-group">
              <label htmlFor="department-filter">Відділ</label>
              <select
                id="department-filter"
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
              >
                <option value="Усі">Усі відділи</option>
                <option value="Аудит">Аудит</option>
                <option value="Бухгалтерія">Бухгалтерія</option>
                <option value="Податковий консалтинг">Податковий консалтинг</option>
                <option value="ІТ">ІТ</option>
                <option value="Адміністрація">Адміністрація</option>
              </select>
            </div>

            <div className="filter-group">
              <label htmlFor="format-filter">Формат роботи</label>
              <select
                id="format-filter"
                value={formatFilter}
                onChange={(e) => setFormatFilter(e.target.value)}
              >
                <option value="Усі">Усі формати</option>
                <option value="Офіс">Офіс</option>
                <option value="Гібрид">Гібрид</option>
                <option value="Дистанційно">Дистанційно</option>
              </select>
            </div>
          </section>

          {error && <p className="dashboard-error">*{error}</p>}

          <section className="table-card">
            {isLoading ? (
              <p className="table-state-msg">Завантаження бази персоналу...</p>
            ) : filteredEmployees.length === 0 ? (
              <p className="table-state-msg">
                За вказаними параметрами працівників не знайдено.
              </p>
            ) : (
              <div className="table-responsive">
                <table className="employees-table">
                  <thead>
                    <tr>
                      <th>ПІБ</th>
                      <th>Посада</th>
                      <th>Відділ</th>
                      <th>Формат роботи</th>
                      <th>Статус</th>
                      <th>Дата найму</th>
                      <th>Дії</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredEmployees.map((emp) => (
                      <tr key={emp.id}>
                        <td className="emp-name">{emp.full_name}</td>
                        <td>{emp.position}</td>
                        <td>
                          <span className="dept-tag">{emp.department}</span>
                        </td>
                        <td>{emp.work_format}</td>
                        <td>
                          <select
                            className={`status-select status-${emp.status}`}
                            value={emp.status}
                            onChange={(e) => handleStatusChange(emp, e.target.value)}
                          >
                            <option value="Працює">Працює</option>
                            <option value="Відпустка">Відпустка</option>
                            <option value="Лікарняний">Лікарняний</option>
                            <option value="Звільнений">Звільнений</option>
                          </select>
                        </td>
                        <td>{emp.hire_date}</td>
                        <td>
                          <button
                            type="button"
                            className="btn-delete"
                            onClick={() => handleDelete(emp)}
                          >
                            Видалити
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
            <button type='button' className='btn-primary btn-export'
            onClick={handleExport}>Експортувати в CSV (Excel)</button>
        </>
      ) : (
        <section className="profile-card">
          <div className="profile-header">
            <span className="status-badge status-guest">Не авторизовано</span>
            <p className="user-role">Увійдіть у систему</p>
          </div>

          <div className="profile-actions">
            <button
              type="button"
              className="btn-primary"
              onClick={() => navigate('/')}
            >
              Перейти у профіль та увійти в обліковий запис
            </button>
          </div>
        </section>
      )}
    </main>
  );
};

export default Dashboard;