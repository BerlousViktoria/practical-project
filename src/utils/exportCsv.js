import Papa from 'papaparse';

export const exportEmployeesToCsv = (employees) => {
    const formattedData = employees.map((emp) => ({
        'ПІБ' : emp.full_name,
        'Посада' : emp.position,
        'Відділ' : emp.department,
        'Формат роботи' : emp.work_format,
        'Статус' : emp.status,
        'Дата найму': emp.hire_date,
    }));

    const csvContent = Papa.unparse(formattedData, {
        delimiter: ';',
    });

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = 'список_працівників.csv';
    link.click();

    URL.revokeObjectURL(url);
}