import React, { PureComponent } from 'react';
import Typography from '@material-ui/core/Typography';
import Button from '@material-ui/core/Button';
import Card from '@material-ui/core/Card';
import CardContent from '@material-ui/core/CardContent';
import LinearProgress from '@material-ui/core/LinearProgress';
import MenuItem from '@material-ui/core/MenuItem';
import TextField from '@material-ui/core/TextField';
import Switch from '@material-ui/core/Switch';
import FormControlLabel from '@material-ui/core/FormControlLabel';

import { buildFlashcardGroups, getFallbackWords, loadToeicWords } from '../../commons/toeicData';
import { buildN5Groups, getFallbackN5Words, loadN5Words } from '../../commons/n5Data';

const shuffleList = (items) => {
  const result = items.slice();
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = result[i];
    result[i] = result[j];
    result[j] = temp;
  }
  return result;
};

class FlashcardTrainer extends PureComponent {
  constructor(props) {
    super(props);
    this.state = {
      loading: true,
      error: '',
      groups: [],
      selectedGroupId: 1,
      cards: [],
      cardIndex: 0,
      showAnswer: false,
      shuffleMode: false,
      mode: 'study',
      quizQuestions: [],
      quizIndex: 0,
      quizAnswers: {},
      quizSubmitted: false,
      quizResults: [],
      quizMeta: {
        type: 'topic',
        label: '',
      },
    };
  }

  componentDidMount() {
    this.initialize();
  }

  componentDidUpdate(prevProps) {
    if (prevProps.dataset !== this.props.dataset) {
      this.setState({ loading: true }, () => this.initialize());
    }
  }

  isN5 = () => this.props.dataset === 'n5';

  initialize = async () => {
    const useN5 = this.isN5();
    try {
      const words = useN5 ? await loadN5Words() : await loadToeicWords();
      this.setupWords(words);
    } catch (e) {
      this.setupWords(
        useN5 ? getFallbackN5Words() : getFallbackWords(),
        useN5
          ? 'Unable to load local N5 vocabulary. Using sample entries.'
          : 'Unable to load local TOEIC vocabulary. Using sample words.'
      );
    }
  };

  setupWords = (words, error = '') => {
    const groups = this.isN5() ? buildN5Groups(words) : buildFlashcardGroups(words);
    const firstGroup = groups[0] || { id: 1, words: [] };
    this.setState({
      loading: false,
      error,
      groups,
      selectedGroupId: firstGroup.id,
      cards: firstGroup.words,
      cardIndex: 0,
      showAnswer: false,
    });
  };

  getCurrentGroup = () => {
    const { groups, selectedGroupId } = this.state;
    return groups.find((group) => group.id === selectedGroupId) || { words: [] };
  };

  getCurrentCard = () => {
    const { cards, cardIndex } = this.state;
    return cards[cardIndex] || null;
  };

  handleSelectGroup = (event) => {
    const nextGroupId = Number(event.target.value);
    const selectedGroup = this.state.groups.find((group) => group.id === nextGroupId);
    const baseCards = selectedGroup ? selectedGroup.words : [];
    const cards = this.state.shuffleMode ? shuffleList(baseCards) : baseCards;

    this.setState({
      selectedGroupId: nextGroupId,
      cards,
      cardIndex: 0,
      showAnswer: false,
      mode: 'study',
      quizQuestions: [],
      quizIndex: 0,
      quizAnswers: {},
      quizSubmitted: false,
      quizResults: [],
      quizMeta: {
        type: 'topic',
        label: '',
      },
    });
  };

  handleNext = () => {
    this.setState((prevState) => ({
      cardIndex: (prevState.cardIndex + 1) % Math.max(prevState.cards.length, 1),
      showAnswer: false,
    }));
  };

  handlePrev = () => {
    this.setState((prevState) => ({
      cardIndex: (prevState.cardIndex - 1 + Math.max(prevState.cards.length, 1)) % Math.max(prevState.cards.length, 1),
      showAnswer: false,
    }));
  };

  toggleShowAnswer = () => {
    this.setState((prevState) => ({ showAnswer: !prevState.showAnswer }));
  };

  toggleShuffleMode = () => {
    this.setState((prevState) => {
      const currentGroup = prevState.groups.find((group) => group.id === prevState.selectedGroupId) || { words: [] };
      const cards = prevState.shuffleMode ? currentGroup.words : shuffleList(currentGroup.words);
      return {
        shuffleMode: !prevState.shuffleMode,
        cards,
        cardIndex: 0,
        showAnswer: false,
        mode: 'study',
        quizQuestions: [],
        quizIndex: 0,
        quizAnswers: {},
        quizSubmitted: false,
        quizResults: [],
        quizMeta: {
          type: 'topic',
          label: '',
        },
      };
    });
  };

  buildQuizQuestions = (questionWords) => questionWords.map((word) => {
    const distractors = shuffleList(
      questionWords
        .filter((item) => item.id !== word.id)
        .map((item) => item.meaning)
    ).slice(0, 3);

    const options = shuffleList([word.meaning].concat(distractors))
      .map((label, index) => ({
        key: ['A', 'B', 'C', 'D'][index],
        label,
        correct: label === word.meaning,
      }));

    return {
      wordId: word.id,
      word: word.word,
      type: word.type,
      pronounce: word.pronounce,
      options,
    };
  });

  startQuiz = () => {
    const currentGroup = this.getCurrentGroup();
    const questionWords = currentGroup.words || [];
    const quizQuestions = this.buildQuizQuestions(questionWords);
    this.setState({
      mode: 'quiz',
      quizQuestions,
      quizIndex: 0,
      quizAnswers: {},
      quizSubmitted: false,
      quizResults: [],
      quizMeta: {
        type: 'topic',
        label: currentGroup.name || 'Selected topic',
      },
      showAnswer: false,
    });
  };

  startMixedQuiz = () => {
    const allWords = this.state.groups.reduce((accumulator, group) => accumulator.concat(group.words), []);
    const mixedWords = shuffleList(allWords).slice(0, 50);
    const quizQuestions = this.buildQuizQuestions(mixedWords);
    this.setState({
      mode: 'quiz',
      quizQuestions,
      quizIndex: 0,
      quizAnswers: {},
      quizSubmitted: false,
      quizResults: [],
      quizMeta: {
        type: 'mixed',
        label: 'Mixed 50 words',
      },
      showAnswer: false,
    });
  };

  exitQuiz = () => {
    this.setState({
      mode: 'study',
      quizQuestions: [],
      quizIndex: 0,
      quizAnswers: {},
      quizSubmitted: false,
      quizResults: [],
      quizMeta: {
        type: 'topic',
        label: '',
      },
    });
  };

  selectQuizAnswer = (questionIndex, optionKey) => {
    this.setState((prevState) => ({
      quizAnswers: {
        ...prevState.quizAnswers,
        [questionIndex]: optionKey,
      },
    }));
  };

  nextQuizQuestion = () => {
    this.setState((prevState) => ({
      quizIndex: Math.min(prevState.quizIndex + 1, Math.max(prevState.quizQuestions.length - 1, 0)),
    }));
  };

  prevQuizQuestion = () => {
    this.setState((prevState) => ({
      quizIndex: Math.max(prevState.quizIndex - 1, 0),
    }));
  };

  submitQuiz = () => {
    this.setState((prevState) => {
      const quizResults = prevState.quizQuestions.map((question, index) => {
        const selectedKey = prevState.quizAnswers[index] || null;
        const selectedOption = question.options.find((option) => option.key === selectedKey) || null;
        const correctOption = question.options.find((option) => option.correct) || null;
        const isCorrect = !!(selectedOption && correctOption && selectedOption.key === correctOption.key);
        return {
          index,
          word: question.word,
          selectedKey,
          selectedLabel: selectedOption ? selectedOption.label : 'No answer',
          correctKey: correctOption ? correctOption.key : '-',
          correctLabel: correctOption ? correctOption.label : '-',
          isCorrect,
          isUnanswered: !selectedOption,
        };
      });

      return {
        quizSubmitted: true,
        quizResults,
        mode: 'quizResult',
      };
    });
  };

  render() {
    const {
      loading,
      error,
      groups,
      selectedGroupId,
      cards,
      cardIndex,
      showAnswer,
      shuffleMode,
      mode,
      quizQuestions,
      quizIndex,
      quizAnswers,
      quizSubmitted,
      quizResults,
      quizMeta,
    } = this.state;

    const isJa = this.isN5();

    if (loading) {
      return (
        <Typography variant="title">
          {isJa ? 'Loading JLPT N5 vocabulary...' : 'Loading TOEIC vocabulary...'}
        </Typography>
      );
    }

    const currentCard = this.getCurrentCard();
    const currentGroup = this.getCurrentGroup();
    const quizCurrentQuestion = quizQuestions[quizIndex];
    const quizTotal = quizQuestions.length;
    const answeredCount = Object.keys(quizAnswers).length;
    const quizScore = quizResults.filter((result) => result.isCorrect).length;
    const quizSelectedOption = quizCurrentQuestion ? quizAnswers[quizIndex] : null;

    if (!currentCard) {
      return <Typography variant="subheading">No flashcard data available.</Typography>;
    }

    return (
      <div className="flashcard-app">
        <div className="flashcard-toolbar">
          <TextField
            select
            label={isJa ? 'Lesson group' : 'Topic'}
            value={selectedGroupId}
            onChange={this.handleSelectGroup}
            className="flashcard-group-select"
          >
            {groups.map((group) => (
              <MenuItem key={group.id} value={group.id}>
                {`${group.name} (${group.size} cards)`}
              </MenuItem>
            ))}
          </TextField>

          <FormControlLabel
            control={<Switch checked={shuffleMode} onChange={this.toggleShuffleMode} />}
            label="Shuffle cards"
          />
          {mode === 'study' ? (
            <div className="flashcard-actions">
              <Button variant="contained" color="primary" onClick={this.startQuiz}>
                {isJa ? 'Start lesson test' : 'Start topic test'}
              </Button>
              <Button variant="contained" color="secondary" onClick={this.startMixedQuiz}>
                Start mixed test (50)
              </Button>
            </div>
          ) : mode === 'quiz' ? (
            <Button variant="contained" onClick={this.exitQuiz}>
              Back to flashcards
            </Button>
          ) : (
            <Button
              variant="contained"
              color="primary"
              onClick={quizMeta.type === 'mixed' ? this.startMixedQuiz : this.startQuiz}
            >
              {quizMeta.type === 'mixed'
                ? 'Retake mixed test (50)'
                : (isJa ? 'Retake lesson test' : 'Retake topic test')}
            </Button>
          )}
        </div>

        {mode === 'study' ? (
          <Typography variant="body1" className="flashcard-meta">
            {`${isJa ? 'Lesson' : 'Topic'}: ${currentCard.topic} | Card ${cardIndex + 1}/${cards.length}`}
          </Typography>
        ) : mode === 'quiz' ? (
          <Typography variant="body1" className="flashcard-meta">
            {`${quizMeta.type === 'mixed' ? 'Mixed test (50 words)' : `${isJa ? 'Lesson test' : 'Topic test'}: ${quizMeta.label}`} | Question ${quizIndex + 1}/${quizTotal} | Answered ${answeredCount}/${quizTotal}`}
          </Typography>
        ) : (
          <Typography variant="body1" className="flashcard-meta">
            {`${quizMeta.type === 'mixed' ? 'Mixed test result' : `${isJa ? 'Lesson test result' : 'Topic test result'}: ${quizMeta.label}`} | Score: ${quizScore}/${quizTotal}`}
          </Typography>
        )}
        <LinearProgress
          variant="determinate"
          value={
            mode === 'study'
              ? (cards.length ? ((cardIndex + 1) / cards.length) * 100 : 0)
              : mode === 'quiz'
                ? (quizTotal ? ((quizIndex + 1) / quizTotal) * 100 : 0)
                : 100
          }
          className="flashcard-progress"
        />

        {error ? <Typography className="flashcard-error">{error}</Typography> : null}

        {mode === 'study' ? (
          <div>
            <Card className="flashcard-card" onClick={this.toggleShowAnswer}>
              <CardContent>
                <Typography variant="title" className="flashcard-word">
                  {currentCard.word}
                </Typography>
                <Typography variant="subheading" className="flashcard-pronounce">
                  {`${currentCard.pronounce} (${currentCard.type})`}
                </Typography>

                {showAnswer ? (
                  <div className="flashcard-answer">
                    <Typography variant="subheading">{`Meaning: ${currentCard.meaning}`}</Typography>
                    {isJa ? (
                      <div>
                        <Typography variant="body1">{`Reading: ${currentCard.pronounce}`}</Typography>
                        {currentCard.tags ? (
                          <Typography variant="caption">{`Tags: ${currentCard.tags}`}</Typography>
                        ) : null}
                      </div>
                    ) : (
                      <div>
                        <Typography variant="body1">{`Definition: ${currentCard.definition}`}</Typography>
                        {currentCard.example ? (
                          <Typography variant="body1">{`Example: ${currentCard.example}`}</Typography>
                        ) : null}
                        {currentCard.exampleVi ? (
                          <Typography variant="body1">{`Vietnamese example: ${currentCard.exampleVi}`}</Typography>
                        ) : null}
                      </div>
                    )}
                  </div>
                ) : (
                  <Typography variant="body1" className="flashcard-hint">
                    Tap the card to flip and reveal the answer.
                  </Typography>
                )}
              </CardContent>
            </Card>

            <div className="flashcard-actions">
              <Button variant="contained" onClick={this.handlePrev}>
                Prev
              </Button>
              <Button variant="contained" color="primary" onClick={this.toggleShowAnswer}>
                {showAnswer ? 'Hide answer' : 'Show answer'}
              </Button>
              <Button variant="contained" onClick={this.handleNext}>
                Next
              </Button>
            </div>
          </div>
        ) : mode === 'quiz' ? (
          <div>
            {quizCurrentQuestion ? (
              <Card className="flashcard-card">
                <CardContent>
                  <Typography variant="title" className="flashcard-word">
                    {quizCurrentQuestion.word}
                  </Typography>
                  <Typography variant="subheading" className="flashcard-pronounce">
                    {`${quizCurrentQuestion.pronounce} (${quizCurrentQuestion.type})`}
                  </Typography>
                  <Typography variant="body1" className="flashcard-hint">
                    Choose the correct meaning:
                  </Typography>
                  <div className="flashcard-answer">
                    {quizCurrentQuestion.options.map((option) => (
                      <Button
                        key={option.key}
                        variant={quizSelectedOption === option.key ? 'contained' : 'outlined'}
                        color={quizSelectedOption === option.key ? 'primary' : 'default'}
                        onClick={() => this.selectQuizAnswer(quizIndex, option.key)}
                      >
                        {`${option.key}. ${option.label}`}
                      </Button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ) : null}

            <div className="flashcard-actions">
              <Button variant="contained" onClick={this.prevQuizQuestion} disabled={quizIndex === 0}>
                Prev question
              </Button>
              <Button variant="contained" onClick={this.nextQuizQuestion} disabled={quizIndex === Math.max(quizTotal - 1, 0)}>
                Next question
              </Button>
              <Button
                variant="contained"
                color="secondary"
                onClick={this.submitQuiz}
                disabled={quizSubmitted}
              >
                Submit test
              </Button>
            </div>
          </div>
        ) : (
          <div>
            <Card className="flashcard-card">
              <CardContent>
                <Typography variant="title" className="flashcard-word">
                  Test review
                </Typography>
                <Typography variant="body1" className="flashcard-hint">
                  {`Your score: ${quizScore}/${quizTotal}`}
                </Typography>
                <div className="flashcard-answer">
                  {quizResults.map((result) => (
                    <div
                      key={`result-${result.index}`}
                      className={`quiz-result-item ${result.isUnanswered ? 'quiz-result-item-unanswered' : ''} ${!result.isUnanswered && !result.isCorrect ? 'quiz-result-item-wrong' : ''} ${result.isCorrect ? 'quiz-result-item-correct' : ''}`}
                    >
                      <Typography variant="body1" className="quiz-result-word">
                        {`${result.index + 1}. ${result.word}`}
                      </Typography>
                      <Typography variant="caption" className="quiz-result-detail">
                        {`Your answer: ${result.selectedKey || '-'} (${result.selectedLabel})`}
                      </Typography>
                      <Typography variant="caption" className="quiz-result-detail">
                        {`Correct: ${result.correctKey} (${result.correctLabel})`}
                      </Typography>
                      <Typography
                        variant="caption"
                        className={`quiz-result-status ${result.isUnanswered ? 'quiz-result-status-unanswered' : ''} ${!result.isUnanswered && !result.isCorrect ? 'quiz-result-status-wrong' : ''} ${result.isCorrect ? 'quiz-result-status-correct' : ''}`}
                      >
                        {result.isUnanswered ? 'Not answered' : (result.isCorrect ? 'Correct' : 'Incorrect')}
                      </Typography>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        <Typography variant="caption" className="flashcard-loop-note">
          {mode === 'study'
            ? `Loop mode is always on: after ${currentGroup.name || 'this group'}, cards restart from the beginning.`
            : mode === 'quiz'
              ? (quizMeta.type === 'mixed'
                ? 'Mixed test contains 50 random words from all vocabulary with A/B/C/D choices.'
                : (isJa
                  ? 'Lesson test includes all words in the selected lesson group with A/B/C/D choices.'
                  : 'Topic test includes all words in the selected topic with A/B/C/D choices.'))
              : 'Review shows your selected answer and the correct answer for each question.'}
        </Typography>
      </div>
    );
  }
}

FlashcardTrainer.defaultProps = {
  dataset: 'toeic',
};

export default FlashcardTrainer;
