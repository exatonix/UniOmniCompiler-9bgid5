// Powered by OnSpace.AI
// System Check Service — prerequisite verification

export interface DiskInfo {
  path: string;
  total: string;
  used: string;
  available: string;
  percent: number;
}

export interface ConflictInfo {
  language: string;
  versions: string[];
  paths: string[];
  active: string;
}

export async function getDiskInfo(): Promise<DiskInfo[]> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        { path: '/opt/uoc',       total: '100 GB', used: '51.8 GB',  available: '48.2 GB', percent: 52 },
        { path: '/opt/uoc/tools', total: '40 GB',  used: '22.1 GB',  available: '17.9 GB', percent: 55 },
        { path: '/opt/uoc/langs', total: '60 GB',  used: '29.7 GB',  available: '30.3 GB', percent: 49 },
      ]);
    }, 500);
  });
}

export async function getVersionConflicts(): Promise<ConflictInfo[]> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        {
          language: 'C++',
          versions: ['C++14', 'C++17', 'C++20'],
          paths: [
            '/opt/uoc/cpp/cpp14',
            '/opt/uoc/cpp/cpp17',
            '/opt/uoc/cpp/cpp20',
          ],
          active: 'C++17',
        },
        {
          language: 'Python',
          versions: ['3.10', '3.11'],
          paths: [
            '/opt/uoc/python/3.10',
            '/opt/uoc/python/3.11',
          ],
          active: '3.11',
        },
        {
          language: 'GCC',
          versions: ['12.3.0', '13.2.0'],
          paths: [
            '/opt/uoc/tools/gcc-12',
            '/opt/uoc/tools/gcc-13',
          ],
          active: '13.2.0',
        },
      ]);
    }, 700);
  });
}
