(function () {
  "use strict";

  const STORAGE_KEY = "gothic-todos-v1";

  const STRINGS = {
    placeholder: "Whatever you need to not forget…",
    emptyList: "Nothing. Shocking. Your list is as empty as the manor.",
    emptyAdd: "Type something. The void isn’t reading your mind.",
    deleteConfirm: "Banish this burden to the void?",
    clearConfirm: "Purge every finished task like it never haunted you?",
    allDoneQuip: "Congrats. The curse is… temporarily lifted.",
  };

  /** Up to 50 sarcastic Gothic-teen lines — used for idle thought + add reactions */
  const SARCASTIC_PHRASES = [
    "Great. Another thing to disappoint the ancestors.",
    "Sure, pile it on. The manor’s not depressing enough.",
    "Wow, a task. I’m literally shaking.",
    "Added. Don’t expect me to be happy about it.",
    "The crypt called. It wants its workload back.",
    "Cool. More canon fodder for my to-do list.",
    "If this was a movie, we’d skip this montage.",
    "Thrilling. I’m living my best undead life.",
    "Noted. Try not to make it weirder.",
    "The fog approves. I don’t.",
    "Another entry in the ledger of doom. Cute.",
    "Sure, I’ll remember. The universe won’t.",
    "That’s going straight to the guilt pile.",
    "I’m clapping. In my head. Barely.",
    "Historic. A todo. Groundbreaking.",
    "The ravens are rolling their eyes too.",
    "If I vanish, assume this list ate me.",
    "Gothic productivity. It’s a thing. Unfortunately.",
    "Added. Don’t expect confetti.",
    "The curse of responsibility strikes again.",
    "Bold of you to assume I’ll check this twice.",
    "My enthusiasm is… somewhere in the basement.",
    "Sure. I'll add it to the pile of regrets.",
    "The portrait gallery is judging you harder than me.",
    "Another task. The horror. Literal.",
    "I’m dead inside. The list is just catching up.",
    "Great. More content for my internal monologue.",
    "The storm outside agrees this is tedious.",
    "If this was a book, we’d skip this chapter.",
    "I’ll do it. Or I’ll think about it. Same thing.",
    "The candles flickered. Even they’re bored.",
    "Added. Try not to cry about it.",
    "Peak gothic: chores with atmosphere.",
    "My soul left, but the todo stayed.",
    "The ghosts are tired of this routine too.",
    "Sure. I’ll prioritize it after my existential dread.",
    "Thrilling. Another bullet for the manifesto of blah.",
    "The dungeon master of life rolled “admin.”",
    "I’m writing this down. That’s enough for today.",
    "The manor Wi-Fi is slow. My motivation is slower.",
    "If sarcasm was a candle, I’d burn this whole list.",
    "Great. Another thing to haunt me at 3 AM.",
    "The cobwebs say hi. They relate to your ambition.",
    "I added it. You’re welcome, I guess.",
    "The storm door slammed. Dramatic. Unlike me.",
    "Another task. The novel writes itself. Badly.",
    "I’m bored. You’re boring. This list is fine.",
    "The bell tolls. Probably for this deadline.",
    "Added. Wake me when the apocalypse is less petty.",
    "If I have to, I’ll do it. Famous last words.",
  ];

  function randomPhrase() {
    const i = Math.floor(Math.random() * SARCASTIC_PHRASES.length);
    return SARCASTIC_PHRASES[i];
  }

  /** @type {{ id: string, text: string, done: boolean }[]} */
  let todos = [];
  let hintTimeoutId = null;

  const el = {
    input: document.getElementById("task-input"),
    addBtn: document.getElementById("add-btn"),
    list: document.getElementById("list"),
    empty: document.getElementById("empty"),
    hint: document.getElementById("hint"),
    quip: document.getElementById("quip"),
    clearDone: document.getElementById("clear-done"),
    teenThought: document.getElementById("teen-thought"),
  };

  function newId() {
    if (typeof crypto !== "undefined" && crypto.randomUUID) {
      return crypto.randomUUID();
    }
    return String(Date.now()) + "-" + String(Math.random()).slice(2, 9);
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        todos = [];
        return;
      }
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        todos = [];
        return;
      }
      todos = parsed
        .filter(
          (t) =>
            t &&
            typeof t === "object" &&
            typeof t.id === "string" &&
            typeof t.text === "string" &&
            typeof t.done === "boolean"
        )
        .map((t) => ({
          id: t.id,
          text: t.text.slice(0, 500),
          done: !!t.done,
        }));
    } catch {
      todos = [];
    }
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    } catch {
      // ignore quota / private mode
    }
  }

  function setHint(text, durationMs) {
    var ms = durationMs == null ? 3200 : durationMs;
    el.hint.textContent = text || "";
    if (hintTimeoutId !== null) {
      window.clearTimeout(hintTimeoutId);
      hintTimeoutId = null;
    }
    if (text) {
      hintTimeoutId = window.setTimeout(function () {
        el.hint.textContent = "";
        hintTimeoutId = null;
      }, ms);
    }
  }

  function render() {
    el.list.innerHTML = "";
    const hasDone = todos.some(function (t) {
      return t.done;
    });

    if (todos.length === 0) {
      el.empty.hidden = false;
      el.empty.textContent = STRINGS.emptyList;
      el.quip.hidden = true;
      el.quip.textContent = "";
      el.clearDone.hidden = true;
    } else {
      el.empty.hidden = true;
      el.empty.textContent = "";

      const allDone =
        todos.length > 0 &&
        todos.every(function (t) {
          return t.done;
        });
      if (allDone) {
        el.quip.hidden = false;
        el.quip.textContent = STRINGS.allDoneQuip;
      } else {
        el.quip.hidden = true;
        el.quip.textContent = "";
      }

      el.clearDone.hidden = !hasDone;

      todos.forEach(function (task) {
        const li = document.createElement("li");
        if (task.done) li.classList.add("done");

        const cb = document.createElement("input");
        cb.type = "checkbox";
        cb.checked = task.done;
        cb.setAttribute("aria-label", "Mark complete");
        cb.addEventListener("change", function () {
          task.done = cb.checked;
          save();
          render();
        });

        const span = document.createElement("span");
        span.className = "task-text";
        span.textContent = task.text;

        const del = document.createElement("button");
        del.type = "button";
        del.className = "danger";
        del.textContent = "Unexist";
        del.setAttribute("aria-label", "Delete task");
        del.addEventListener("click", function () {
          if (!window.confirm(STRINGS.deleteConfirm)) return;
          todos = todos.filter(function (t) {
            return t.id !== task.id;
          });
          save();
          render();
        });

        li.appendChild(cb);
        li.appendChild(span);
        li.appendChild(del);
        el.list.appendChild(li);
      });
    }
  }

  function addTask() {
    const text = el.input.value.trim();
    if (!text) {
      setHint(STRINGS.emptyAdd);
      el.input.focus();
      return;
    }
    todos.push({ id: newId(), text: text, done: false });
    el.input.value = "";
    save();
    render();
    setHint(randomPhrase(), 5200);
    el.input.focus();
  }

  el.input.placeholder = STRINGS.placeholder;

  el.addBtn.addEventListener("click", addTask);
  el.input.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      e.preventDefault();
      addTask();
    }
  });

  el.clearDone.addEventListener("click", function () {
    if (!window.confirm(STRINGS.clearConfirm)) return;
    todos = todos.filter(function (t) {
      return !t.done;
    });
    save();
    render();
  });

  if (el.teenThought) {
    el.teenThought.textContent = randomPhrase();
  }

  load();
  render();
})();
