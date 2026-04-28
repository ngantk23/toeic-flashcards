const LOCAL_TOEIC_CSV_URL = `${process.env.PUBLIC_URL || ''}/data/toeic_600_words.csv`;

const normalizeCell = (cell) => {
  if (!cell) {
    return '';
  }
  return cell.replace(/\r/g, '').trim();
};

const parseCSV = (rawText) => {
  const rows = [];
  let current = '';
  let row = [];
  let insideQuotes = false;

  for (let i = 0; i < rawText.length; i += 1) {
    const char = rawText[i];
    const nextChar = rawText[i + 1];

    if (char === '"') {
      if (insideQuotes && nextChar === '"') {
        current += '"';
        i += 1;
      } else {
        insideQuotes = !insideQuotes;
      }
      continue;
    }

    if (char === ',' && !insideQuotes) {
      row.push(current);
      current = '';
      continue;
    }

    if ((char === '\n' || char === '\r') && !insideQuotes) {
      if (char === '\r' && nextChar === '\n') {
        i += 1;
      }
      row.push(current);
      rows.push(row);
      row = [];
      current = '';
      continue;
    }

    current += char;
  }

  if (current || row.length) {
    row.push(current);
    rows.push(row);
  }

  return rows;
};

const toWord = (cells, indexByKey, index) => ({
  id: index + 1,
  word: normalizeCell(cells[indexByKey.english]),
  type: normalizeCell(cells[indexByKey.type]) || 'n/a',
  pronounce: normalizeCell(cells[indexByKey.pronounce]) || '-',
  meaning: normalizeCell(cells[indexByKey.vietnamese]) || '-',
  definition: normalizeCell(cells[indexByKey.explain]) || '-',
  example: normalizeCell(cells[indexByKey.example]) || '-',
  exampleVi: normalizeCell(cells[indexByKey.example_vietnamese]) || '-',
  topic: normalizeCell(cells[indexByKey.topic]) || 'General TOEIC',
  audioUrl: normalizeCell(cells[indexByKey.audio_url]),
});

const buildGroups = (words) => {
  const topicMap = {};

  words.forEach((word) => {
    const topic = word.topic || 'General TOEIC';
    if (!topicMap[topic]) {
      topicMap[topic] = [];
    }
    topicMap[topic].push(word);
  });

  return Object.keys(topicMap).map((topic, index) => ({
    id: index + 1,
    name: topic,
    size: topicMap[topic].length,
    words: topicMap[topic],
  }));
};

export const getFallbackWords = () => [
  {
    id: 1,
    word: 'abide by',
    type: 'v',
    pronounce: "/ə'baid/",
    meaning: 'tuan theo, chap hanh',
    definition: 'to accept and act according to a law, an agreement',
    example: "The two parties agreed to abide by the judge's decision.",
    exampleVi: 'Hai ben dong y tuan theo quyet dinh cua toa an.',
    topic: 'Contracts',
    audioUrl: '',
  },
  {
    id: 2,
    word: 'agreement',
    type: 'n',
    pronounce: "/ə'gri:mənt/",
    meaning: 'thoa thuan, hop dong',
    definition: 'an arrangement, a promise or a contract made with somebody',
    example: 'The agreement was signed this morning.',
    exampleVi: 'Thoa thuan da duoc ky vao sang nay.',
    topic: 'Contracts',
    audioUrl: '',
  },
  {
    id: 3,
    word: 'assurance',
    type: 'n',
    pronounce: "/ə'ʃuərəns/",
    meaning: 'su bao dam',
    definition: 'a statement that something will certainly happen',
    example: 'She gave us assurance that delivery would be on time.',
    exampleVi: 'Co ay cam doan viec giao hang se dung han.',
    topic: 'Contracts',
    audioUrl: '',
  },
];

export const loadToeicWords = async () => {
  const response = await fetch(LOCAL_TOEIC_CSV_URL);
  if (!response.ok) {
    throw new Error('Cannot fetch local TOEIC data source.');
  }

  const text = await response.text();
  const rows = parseCSV(text);
  if (!rows.length) {
    return [];
  }

  const header = rows[0].map((item) => normalizeCell(item.replace(/^\uFEFF/, '')));
  const indexByKey = {};
  header.forEach((key, index) => {
    indexByKey[key] = index;
  });

  const words = rows
    .slice(1)
    .filter((cells) => cells[indexByKey.english])
    .map((cells, index) => toWord(cells, indexByKey, index));

  return words;
};

export const buildFlashcardGroups = (words) => buildGroups(words);
