import { normalizeCell, parseCSV } from './csvParse';

const LOCAL_N5_CSV_URL = `${process.env.PUBLIC_URL || ''}/data/n5.csv`;

const deriveLessonFromTags = (tagsRaw) => {
  const tags = tagsRaw || '';
  const genki = tags.match(/Genki_Ln\.(\d+)/);
  if (genki) {
    return `Genki Lesson ${genki[1]}`;
  }
  const ij = tags.match(/Intermediate_Japanese_Ln\.(\d+)/);
  if (ij) {
    return `Intermediate Japanese L${ij[1]}`;
  }
  return 'JLPT N5 (general)';
};

const toWord = (cells, indexByKey, index) => {
  const expression = normalizeCell(cells[indexByKey.expression]);
  const reading = normalizeCell(cells[indexByKey.reading]);
  const meaning = normalizeCell(cells[indexByKey.meaning]);
  const tagStr = normalizeCell(cells[indexByKey.tags]);
  const topic = deriveLessonFromTags(tagStr);

  return {
    id: index + 1,
    word: expression,
    type: 'N5',
    pronounce: reading || '-',
    meaning: meaning || '-',
    definition: meaning || '-',
    example: '',
    exampleVi: reading ? `Reading: ${reading}` : '',
    topic,
    audioUrl: '',
    tags: tagStr,
  };
};

const buildGroupsByTopic = (words) => {
  const topicMap = {};

  words.forEach((word) => {
    const key = word.topic || 'JLPT N5 (general)';
    if (!topicMap[key]) {
      topicMap[key] = [];
    }
    topicMap[key].push(word);
  });

  return Object.keys(topicMap)
    .sort()
    .map((topic, idx) => ({
      id: idx + 1,
      name: topic,
      size: topicMap[topic].length,
      words: topicMap[topic],
    }));
};

export const getFallbackN5Words = () => [
  {
    id: 1,
    word: '会う',
    type: 'N5',
    pronounce: 'あう',
    meaning: 'to meet, to see',
    definition: 'to meet, to see',
    example: '',
    exampleVi: 'Reading: あう',
    topic: 'JLPT N5 (general)',
    tags: 'JLPT JLPT_N5',
  },
  {
    id: 2,
    word: '青',
    type: 'N5',
    pronounce: 'あお',
    meaning: 'blue',
    definition: 'blue',
    example: '',
    exampleVi: 'Reading: あお',
    topic: 'JLPT N5 (general)',
    tags: 'JLPT JLPT_N5',
  },
];

export const loadN5Words = async () => {
  const response = await fetch(LOCAL_N5_CSV_URL);
  if (!response.ok) {
    throw new Error('Cannot fetch local N5 vocabulary file.');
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

  const need = ['expression', 'reading', 'meaning', 'tags'];
  if (!need.every((k) => indexByKey[k] !== undefined)) {
    throw new Error('Unexpected N5 CSV columns.');
  }

  return rows
    .slice(1)
    .filter((cells) => normalizeCell(cells[indexByKey.expression]))
    .map((cells, index) => toWord(cells, indexByKey, index));
};

export const buildN5Groups = (words) => buildGroupsByTopic(words);
