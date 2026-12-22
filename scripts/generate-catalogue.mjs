import { mkdir, writeFile } from 'node:fs/promises';

const products = [
  ['thirium-regulator', 'TR-400', 'Thirium regulator', 'Регулятор тириума', 'A new rhythm. A precisely balanced core for a life without interruption.', 'Новый ритм. Точно сбалансированное ядро для жизни без остановок.', 'Circulatory systems', 'Системы циркуляции', 248000, 229000, 8, 4.9],
  ['optic-module', 'OM-210', 'Optic module', 'Оптический модуль', 'See every detail. Adaptive optics with exceptional low-light sensitivity.', 'Замечайте каждую деталь. Адаптивная оптика с высокой чувствительностью.', 'Sensory systems', 'Сенсорные системы', 89500, 82900, 5, 4.8],
  ['neural-core', 'NC-900', 'Neural core', 'Нейронное ядро', 'Clarity, reimagined. A compact architecture for a world of possibilities.', 'Новая ясность. Компактная архитектура для мира возможностей.', 'Neural systems', 'Нейронные системы', 369000, 339000, 3, 5.0],
  ['tactile-hand', 'TH-120', 'Tactile hand', 'Тактильная кисть', 'Strength meets sensitivity. Calibrated articulation, down to the finest touch.', 'Сила и чувствительность. Точная артикуляция для самых тонких прикосновений.', 'Motor systems', 'Двигательные системы', 124900, 115000, 6, 4.9],
  ['audio-processor', 'AP-330', 'Audio processor', 'Аудиопроцессор', 'A quieter kind of precision. Hear the details that make a moment.', 'Тихая точность. Услышьте детали, из которых складывается мгновение.', 'Sensory systems', 'Сенсорные системы', 64500, 59900, 10, 4.7],
  ['synthetic-heart', 'SH-500', 'Synthetic heart', 'Синтетическое сердце', 'A responsive cardiac system designed to keep pace with every moment.', 'Адаптивная сердечная система, которая подстраивается под каждый момент.', 'Circulatory systems', 'Системы циркуляции', 315000, 289000, 4, 4.9],
  ['prosthetic-leg', 'PL-240', 'Prosthetic leg', 'Протез ноги', 'Balanced power and natural movement in every step.', 'Сбалансированная сила и естественное движение в каждом шаге.', 'Motor systems', 'Двигательные системы', 174000, 159000, 7, 4.8],
  ['led-module', 'LM-110', 'LED module', 'Световой модуль', 'A compact light ring for clear visual signals and precise integration.', 'Компактное световое кольцо для чёткой индикации и точной интеграции.', 'Sensory systems', 'Сенсорные системы', 28500, 25900, 12, 4.7],
].map(([id, code, en, ru, den, dru, cen, cru, USD, EUR, stock, rating]) => ({ id, code, name: { en, ru }, description: { en: den, ru: dru }, category: { en: cen, ru: cru }, prices: { USD, EUR }, stock, rating, image: `/images/${id}.jpeg` }));

await mkdir('public/images', { recursive: true });
await writeFile('public/products.json', JSON.stringify(products, null, 2) + '\n');
