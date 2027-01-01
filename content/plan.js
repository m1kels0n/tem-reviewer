/* Daily study plan. Each task: [text, link]. About 3 hours a day. */
TEM.plan = (function () {
  var out = [], W = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  function day(n, t, tasks) { var d = new Date(2027, 0, n); out.push({ d: '2027-01-' + ('0' + n).slice(-2), label: W[d.getDay()] + ', Jan ' + n, t: t, tasks: tasks }); }
  function course(n, id, name, a, b, part, essay, drill) {
    day(n, 'TEM ' + id + ', part ' + part + ': ' + name, [
      ['Read lessons ' + a + ' to ' + b + ' and answer each recall check out loud (75 minutes).', '#/lesson/' + id + '-' + a],
      ['Write one essay by hand with the 30-minute timer, then use the scoring guide (45 minutes).', '#/q/' + essay],
      [part === 1 ? 'Read the other two model answers and mark the theories they use (20 minutes).' : 'Outline the other questions of this course in five lines each (30 minutes).', '#/examcourse/' + id],
      ['Flashcards for this course (15 minutes).', '#/cards/' + id],
      drill
    ]);
  }
  day(1, 'Set up your phone', [
    ['Add the app to your home screen and test it in airplane mode.', '#/settings'],
    ['Read the answer pattern for essays and say it from memory.', '#/exam'],
    ['Look at the order of Chapters 1 to 3.', '#/r/order'],
    ['Look at the course list so you know what is coming.', '#/courses']]);
  day(2, 'Chapters 1 to 3, day 1: order and Chapter 1', [
    ['Memorize the order of the three chapters (30 minutes).', '#/r/order'],
    ['Study Chapter 1 of the template (45 minutes).', '#/r/template'],
    ['Read Chapter 1 of the AI sample twice (40 minutes).', '#/r/ai1'],
    ['Write Chapter 1 of the one-hour version by hand while looking (40 minutes).', '#/r/hour'],
    ['Flashcards: theories to cite (15 minutes).', '#/cards/cite']]);
  course(3, '604', 'leadership', 1, 5, 1, 'q604-1', ['Say the order of Chapters 1 to 3 from memory (5 minutes).', '#/r/order']);
  course(4, '604', 'policy and governance', 6, 10, 2, 'q604-3', ['Recite Chapter 1 of the one-hour version using first letters (15 minutes).', '#/r/hour']);
  course(5, '606', 'systems and culture', 1, 5, 1, 'q606-1', ['Say the four steps for turning a topic into a title (5 minutes).', '#/r/topic']);
  course(6, '606', 'people, decisions, and plans', 6, 10, 2, 'q606-3', ['Recite Chapter 1 again (10 minutes).', '#/r/hour']);
  day(7, 'Chapters 1 to 3, day 2: Chapter 2', [
    ['Write Chapter 1 from memory, then check (30 minutes).', '#/r/hour'],
    ['Study Chapter 2 of the template (40 minutes).', '#/r/template'],
    ['Read Chapter 2 of the AI sample twice and redraw the diagram (50 minutes).', '#/r/ai2'],
    ['Write Chapter 2 of the one-hour version by hand while looking (35 minutes).', '#/r/hour'],
    ['Flashcards: theories to cite (15 minutes).', '#/cards/cite']]);
  course(8, '605', 'innovation and adoption', 1, 7, 1, 'q605-1', ['Recite the three theories and their jobs (5 minutes).', '#/r/ai2']);
  course(9, '605', 'money, data, and evaluation', 8, 13, 2, 'q605-3', ['Recite Chapter 2 using first letters (15 minutes).', '#/r/hour']);
  course(10, '607', 'data and budgets', 1, 5, 1, 'q607-2', ['Draw the conceptual framework from memory (5 minutes).', '#/r/ai2']);
  course(11, '607', 'KPIs, risks, and funding', 6, 10, 2, 'q607-3', ['Recite Chapters 1 and 2 (15 minutes).', '#/r/hour']);
  day(12, 'Chapters 1 to 3, day 3: Chapter 3', [
    ['Write Chapters 1 and 2 from memory, then check (40 minutes).', '#/r/hour'],
    ['Study Chapter 3 of the template (40 minutes).', '#/r/template'],
    ['Read Chapter 3 of the AI sample twice (50 minutes).', '#/r/ai3'],
    ['Write Chapter 3 of the one-hour version by hand while looking (30 minutes).', '#/r/hour'],
    ['Read the other design versions (20 minutes).', '#/r/swap']]);
  course(13, '609', 'design of learning spaces', 1, 7, 1, 'q609-2', ['Recite Chapter 3 using first letters (10 minutes).', '#/r/hour']);
  course(14, '609', 'policies, costs, and research', 8, 13, 2, 'q609-3', ['Recite all three chapters (15 minutes).', '#/r/hour']);
  course(15, '601', 'history, philosophy, and law', 1, 7, 1, 'q601-1', ['Outline practice topic 1 in 10 minutes.', '#/r/practice']);
  course(16, '601', 'challenges and trends', 8, 14, 2, 'q601-2', ['Outline practice topic 2 in 10 minutes.', '#/r/practice']);
  course(17, '602', 'paradigms and quantitative designs', 1, 7, 1, 'q602-2', ['Outline practice topic 7 in 10 minutes.', '#/r/practice']);
  course(18, '602', 'qualitative, mixed, and ethics', 8, 13, 2, 'q602-1', ['Outline practice topic 5 in 10 minutes.', '#/r/practice']);
  course(19, '603', 'alignment and data', 1, 5, 1, 'q603-1', ['Outline practice topic 9 in 10 minutes.', '#/r/practice']);
  course(20, '603', 'coding, integration, and discussion', 6, 10, 2, 'q603-2', ['Outline practice topic 10 in 10 minutes.', '#/r/practice']);
  day(21, 'Chapters 1 to 3, day 4: full practice', [
    ['Write the whole one-hour version by hand, closed notes, with a timer (60 minutes).', '#/r/hour'],
    ['Check it with the final checklist (15 minutes).', '#/r/check'],
    ['Learn the add-on blocks for a 2-hour exam (45 minutes).', '#/r/addons'],
    ['Practice changing the AI sample to another topic (30 minutes).', '#/r/adapt'],
    ['Flashcards: theories to cite (15 minutes).', '#/cards/cite']]);
  day(22, 'Mock exam 1: TEM 601, 604, 605, 606', [
    ['Make a mock exam with one question for each of these four courses. Write by hand (2 hours).', '#/mock'],
    ['Check each answer with the scoring guide and rate yourself (40 minutes).', '#/mock'],
    ['Review the lessons you missed (20 minutes).', '#/saved']]);
  day(23, 'Chapters 1 to 3 with a new AI topic', [
    ['Choose an AI practice topic that you have not outlined. Write Chapters 1 to 3 by hand (75 minutes).', '#/r/practice'],
    ['Check it with the final checklist (15 minutes).', '#/r/check'],
    ['Learn the add-on blocks for a 3-hour exam (45 minutes).', '#/r/addons'],
    ['Review questions you rated weak (45 minutes).', '#/saved']]);
  day(24, 'Mock exam 2: TEM 602, 603, 607, 609', [
    ['Make a mock exam with one question for each of these four courses. Write by hand (2 hours).', '#/mock'],
    ['Check each answer with the scoring guide and rate yourself (40 minutes).', '#/mock'],
    ['Review the lessons you missed (20 minutes).', '#/saved']]);
  day(25, 'Chapters 1 to 3 with a topic that is not AI', [
    ['Choose a practice topic from 7 to 12. Write Chapters 1 to 3 by hand (2 hours).', '#/r/practice'],
    ['Check it with the final checklist (15 minutes).', '#/r/check'],
    ['Flashcards: everything (30 minutes).', '#/cards/all']]);
  day(26, 'Mock exam 3: all courses', [
    ['Make a mock exam with one question for each course. Choose 20 minutes each (2 hours and 40 minutes, with a break).', '#/mock'],
    ['Check your answers and list the theories you forgot (40 minutes).', '#/cite']]);
  day(27, 'Weak topics only', [
    ['Review saved lessons and weak questions (90 minutes).', '#/saved'],
    ['Read the model answers for the top question of each course (60 minutes).', '#/exam'],
    ['Write the one-hour version one last time (60 minutes).', '#/r/hour']]);
  day(28, 'Light review and rest', [
    ['Read the one-line summary of each course (20 minutes).', '#/courses'],
    ['Recite the order of Chapters 1 to 3 and the three theories (15 minutes).', '#/r/order'],
    ['Look through the theories to cite (30 minutes).', '#/cite'],
    ['Prepare your pens, ID, permit, water, and travel plan. Sleep early.']]);
  day(29, 'Exam day', [
    ['Eat well and arrive early. Do not study new topics today.'],
    ['Read all questions first. Divide your time. Start with the one you know best.'],
    ['Write a five-line outline before each essay: define, cite, explain, example, apply, conclude.'],
    ['For Chapters 1 to 3, write the order of parts on scratch paper first.'],
    ['Keep the last five minutes to check names, years, and sample numbers.']]);
  return out;
})();
