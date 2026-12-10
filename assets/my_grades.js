/* Personal grade data for grades.html (D2L, Fall 2026, before the final).
   This file is listed in .gitignore so personal grades are not published by default.
   Edit the numbers here; the page recomputes everything from them. */
window.MY_GRADES = {
  course: "INFO 555 Applied NLP · Fall 2026",
  updated: "2026-12-10",
  // letter cutoffs (course %): ASSUMED standard scale - check the syllabus and edit if different
  cutoffs: [["A", 90], ["B", 80], ["C", 70], ["D", 60], ["E", 0]],
  final: { name: "Final exam", weight: 15, points: 150 },
  categories: [
    { name: "Programming assignments", weight: 53, items: [
      ["P1 Text pre-processing", 70, 70],
      ["P2 Semantic textual similarity", 70, 70],
      ["P3 Text classification", 56, 70],
      ["P4 Sequence labeling", 110, 110],
      ["P4 Graduate task", 50, 50],
      ["P5 Pre-trained language models", 110, 110],
      ["P5 Graduate task", 50, 50] ] },
    { name: "Assignment quizzes", weight: 12, items: [
      ["Assignment 1", 20, 20],
      ["Assignment 2", 20, 20],
      ["Assignment 3", 18, 20],
      ["Assignment 4", 20, 20],
      ["Assignment 4 Graduate", 10, 10],
      ["Assignment 5", 14, 20],
      ["Assignment 5 Graduate", 8, 10] ] },
    { name: "Lecture quizzes", weight: 20, items: [
      ["1.2", 10, 10], ["1.3", 10, 10], ["2.1", 10, 10], ["2.2", 10, 10], ["2.4", 10, 10],
      ["3.1 Quiz 1", 10, 10], ["3.1 Quiz 2", 10, 10], ["3.2", 10, 10], ["4.1", 8, 10], ["4.2", 10, 10],
      ["4.3", 8, 10], ["4.5", 10, 10], ["4.6", 10, 10], ["5.1", 10, 10], ["5.2", 8, 10],
      ["5.3", 10, 10], ["6.1", 10, 10], ["6.2 Quiz 1", 10, 10], ["6.2 Quiz 2", 10, 10], ["6.3", 10, 10] ] }
  ]
};
