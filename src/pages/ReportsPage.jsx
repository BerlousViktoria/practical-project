import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getEmployees, getLogs } from '../services/api';
import './ReportsPage.css';

const DEPARTMENTS = [
  'Аудит',
  'Бухгалтерія',
  'Податковий консалтинг',
  'ІТ',
  'Адміністрація',
];

const ReportsPage = ({ currentUser }) => {
  const [employees, setEmployees] = useState([]);
  const [logs, setLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(Boolean(currentUser));
  const [error, setError] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    if (!currentUser) {
      return;
    }

    const fetchReportData = async () => {
      setIsLoading(true);
      setError('');
      try {
        const [employeesData, logsData] = await Promise.all([
          getEmployees(),
          getLogs(),
        ]);
        setEmployees(employeesData);
        setLogs(logsData);
      } catch (err) {
        setError(`Помилка формування звіту: ${err.message}`);
      } finally {
        setIsLoading(false);
      }
    };

    fetchReportData();
  }, [currentUser]);

  const totalCount = employees.length;
  const activeCount = employees.filter((emp) => emp.status === 'Працює').length;
  const remoteCount = employees.filter((emp) => emp.work_format === 'Дистанційно').length;
  const absentCount = employees.filter(
    (emp) => emp.status === 'Відпустка' || emp.status === 'Лікарняний'
  ).length;

  const departmentStats = DEPARTMENTS.map((dept) => {
    const count = employees.filter((emp) => emp.department === dept).length;
    const percent = totalCount > 0 ? Math.round((count / totalCount) * 100) : 0;
    return { name: dept, count, percent };
  });

  const currentDate = new Date().toLocaleDateString('uk-UA');

  return (
    <main className="reports-wrap">
      <h1 className="reports-title">Кадрова аналітика та журнал аудиту</h1>
      {currentUser ? (
        <>
          <header className="reports-header">
            <div>
              <p className="reports-subtitle">
                Зведена звітність ТОВ «ЛЛД-АУДИТ» станом на {currentDate}
              </p>
            </div>
          </header>

          {error && <p className="reports-error">*{error}</p>}

          {isLoading ? (
            <section className="report-card">
              <p className="report-state-msg">Формування аналітичних даних...</p>
            </section>
          ) : (
            <>
              <section className="kpi-grid">
                <article className="kpi-card">
                  <span className="kpi-label">Усього в штаті</span>
                  <strong className="kpi-value">{totalCount}</strong>
                  <span className="kpi-note">зареєстрованих працівників</span>
                </article>

                <article className="kpi-card">
                  <span className="kpi-label">Активний склад</span>
                  <strong className="kpi-value kpi-green">{activeCount}</strong>
                  <span className="kpi-note">статус «Працює»</span>
                </article>

                <article className="kpi-card">
                  <span className="kpi-label">Дистанційний формат</span>
                  <strong className="kpi-value kpi-blue">{remoteCount}</strong>
                  <span className="kpi-note">працюють віддалено</span>
                </article>

                <article className="kpi-card">
                  <span className="kpi-label">Тимчасово відсутні</span>
                  <strong className="kpi-value kpi-amber">{absentCount}</strong>
                  <span className="kpi-note">відпустка або лікарняний</span>
                </article>
              </section>

              <div className="reports-grid">
                <section className="report-card">
                  <h2 className="card-heading">Структура персоналу за відділами</h2>

                  <ul className="dept-stats-list">
                    {departmentStats.map((dept) => (
                      <li key={dept.name} className="dept-stat-item">
                        <div className="dept-stat-top">
                          <span className="dept-stat-name">{dept.name}</span>
                          <span className="dept-stat-count">
                            {dept.count} ос. ({dept.percent}%)
                          </span>
                        </div>
                        <div className="progress-bar">
                          <div
                            className="progress-fill"
                            style={{ width: `${dept.percent}%` }}
                          />
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>

                <section className="report-card">
                  <div className="logs-header">
                    <h2 className="card-heading">Журнал подій та аудиту дій</h2>
                    <span className="logs-counter">Записів: {logs.length}</span>
                  </div>

                  {logs.length === 0 ? (
                    <p className="report-state-msg">Історія дій у системі порожня.</p>
                  ) : (
                    <div className="logs-table-wrap">
                      <table className="logs-table">
                        <thead>
                          <tr>
                            <th>Дата та час</th>
                            <th>Фахівець</th>
                            <th>Виконана дія</th>
                          </tr>
                        </thead>
                        <tbody>
                          {logs.map((log) => (
                            <tr key={log.id}>
                              <td className="log-date">
                                {new Date(log.created_at).toLocaleString('uk-UA')}
                              </td>
                              <td className="log-user">{log.user_name}</td>
                              <td className="log-action">{log.action}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              </div>
            </>
          )}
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

export default ReportsPage;