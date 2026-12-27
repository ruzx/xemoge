# Teacher guide

Site: https://ruzx.github.io/xemoge/. All links below are added after this address.

## Cheat sheet for the student

`#min` shows the minimum to remember, one card per topic. To change it, edit `js/pages/min.js`.

## Open a topic

`#topic/carbon` opens carbon and silicon: 8 numbered variants and a short training.

Topic names: `atom`, `bond`, `classes`, `ions`, `redox`, `halogens`, `sulfur`, `nitrogen`, `carbon`, `alkali`, `metals`, `quality`, `calc`, `life`. Use `full` for a complete exam.

## Make a homework link

Open `#teacher`, tick a topic, choose a variant number, press "Скопировать". You can also type the link yourself.

| Link | Homework |
|---|---|
| `#hw/1/carbon/1` | Carbon, variant 1, 14 tasks |
| `#hw/1/carbon/2` | Carbon, other tasks |
| `#hw/1/carbon+nitrogen/1` | Two topics together |
| `#hw/1/carbon/1/7-10` | Only tasks 7 to 10 |
| `#hw/1/carbon/1/21x3` | Three chains (task 21) |
| `#hw/1/full/1` | Full exam, 23 tasks |

Change `#hw` to `#key` to see the answers and solutions. A student who knows this can open them too.

## Are links stable?

Yes. A link always gives the same tasks in the same order. The first number (`1`) is the edition of the task bank. Before you change the bank, run `node tools/freeze.mjs`. Then old links keep their old tasks.

## Marks

Tasks 1 to 19 are checked by the site. Tasks 20 to 23 are compared with a model answer, and the student gives the marks. Please check these yourself, best on paper.

## Homework results

After the homework the student presses "Отправить результаты". On a phone this opens the usual share menu. On a computer the text is copied. You get the marks, the wrong answers and the written solutions of part 2. No setup is needed.

## Help while solving

Every task has one button, "Подсказка". It gives a tip and the rule first, then the start of this task, then the full solution. "Таблицы" opens the exam tables over the task. In a full exam variant there are no hints, only the tables.

The results show which tasks were done with a hint and where the solution was opened. In training, such tasks come back sooner.

## Automatic reports

They are off by default. Set them up in `#teacher`, section "Отчёты" (steps are in "Автоотчёт для родителей.md"). The student sees a clear question and must agree. The student can switch reports off in settings.

## Each year

Update the dates and the mark scale at the top of `js/pages/info.js`. The 2027 mark scale was not published on 27 December 2026, so the site shows the 2026 scale and says so.
