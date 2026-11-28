import { Employee } from "../../../core/models/employee.models";

const FIRST_NAMES = [
  'Andi', 'Budi', 'Citra', 'Dimas', 'Eka',
  'Fajar', 'Gita', 'Hendra', 'Indah', 'Joko',
  'Kartika', 'Lukman', 'Maya', 'Nadia', 'Putra',
  'Rizky', 'Sinta', 'Teguh', 'Wulan', 'Yoga',
  'Zahra', 'Raka', 'Dewi', 'Fauzan', 'Hafiz',
];

const LAST_NAMES = [
  'Pratama', 'Santoso', 'Wijaya', 'Saputra',
  'Permata', 'Kusuma', 'Setiawan', 'Ramadhan',
  'Maharani', 'Firmansyah', 'Pangestu',
  'Nugraha', 'Lestari', 'Wibowo', 'Hidayat',
  'Anggraini', 'Purnama', 'Kurniawan',
  'Maulana', 'Utami', 'Fauzi', 'Sari', 'Aditya', 'Putri',
];

export const EMPLOYEE_GROUPS = [
  'Frontend Development',
  'Backend Development',
  'Quality Assurance',
  'IT Infrastructure',
  'System Analysis',
  'Product Management',
  'UI/UX Design',
  'Data Engineering',
  'Cyber Security',
  'Business Operations',
];

const JOB_TITLES = [
  'Frontend Engineer',
  'Backend Engineer',
  'Fullstack Developer',
  'System Analyst',
  'Quality Assurance Engineer',
  'UI/UX Designer',
  'DevOps Engineer',
  'Data Engineer',
  'Business Analyst',
  'IT Support Specialist',
  'Software Architect',
  'Product Manager',
];

const EMPLOYEE_STATUSES = [
  'Active',
  'Active',
  'Active',
  'Active',
  'Inactive',
  'Inactive',
  'On Leave'
];

export const EMPLOYEE_STATUS_OPTIONS = Array.from(new Set(EMPLOYEE_STATUSES));

const generateBirthDate = (index: number): string => {
  const year = 1985 + (index % 17);
  const month = (index % 12) + 1;
  const day = (index % 27) + 1;

  return [
    year,
    String(month).padStart(2, '0'),
    String(day).padStart(2, '0'),
  ].join('-');
};

const toSlug = (value: string): string =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '.')
    .replace(/^\.+|\.+$/g, '');

export function generateEmployees(
  count = 120
): Employee[] {
  return Array.from({ length: count }, (_, index) => {
    const firstName =
      FIRST_NAMES[index % FIRST_NAMES.length];

    const lastName =
      LAST_NAMES[
        Math.floor(index / FIRST_NAMES.length) %
        LAST_NAMES.length
      ];

    const fullName = `${firstName} ${lastName}`;
    const username = toSlug(fullName);

    return {
      id: index + 1,
      username,
      firstName,
      lastName,
      email: `${username}@example.com`,
      birthDate: generateBirthDate(index),
      basicSalary: 5000000 + (index % 20) * 500000,
      status:
        EMPLOYEE_STATUSES[
          index % EMPLOYEE_STATUSES.length
        ],
      group:
        EMPLOYEE_GROUPS[
          index % EMPLOYEE_GROUPS.length
        ],
      description:
        JOB_TITLES[index % JOB_TITLES.length],
    };
  });
}
