export const zones = [
  { id: 'career', label: 'Карьерный путь', short: 'Опыт', description: 'Шесть мест работы', position: [-5.65, 1.65, -5.8], angle: .93 },
  { id: 'skills', label: 'Рабочее место', short: 'Навыки', description: 'Инструменты и задачи', position: [-3.6, 1.27, -10.7], angle: .24 },
  { id: 'projects', label: 'Переговорная', short: 'Проекты', description: 'Четыре реальных проекта', position: [5.65, 1.65, -5.9], angle: -.93 },
  { id: 'results', label: 'Стена результатов', short: 'Результаты', description: 'Показатели по компаниям', position: [3.65, 1.67, -11.9], angle: -.18 },
  { id: 'contact', label: 'Дмитрий Козлов', short: 'Связаться', description: 'Позвонить или написать', position: [-.85, 1.54, -3.76], angle: 0 },
] as const;

export type OfficeZone = typeof zones[number]['id'];
