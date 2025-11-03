'use client';

import { useState } from 'react';

export default function TrendsSidebar() {
  const [trends] = useState([
    // Пример трендов; загрузи из API если есть
    { id: 1, name: '#Соцсеть', count: 1234 },
    { id: 2, name: '#Друзья', count: 567 },
  ]);

  return (
    <div className="w-64 bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
      <h3 className="font-bold mb-4">Тренды</h3>
      <ul>
        {trends.map((trend) => (
          <li key={trend.id} className="mb-2">
            <a href="#" className="text-blue-500 hover:underline">
              {trend.name}
            </a>
            <span className="text-gray-500 ml-2">{trend.count}</span>
          </li>
        ))}
      </ul>
      {/* Если есть другой контент (реклама/твиты), добавь здесь */}
    </div>
  );
}
