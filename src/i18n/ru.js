const ru = {
  brand: {
    sub: "Проверка и оформление текста",
  },
  nav: {
    home: "Проверка",
    tariffs: "Тарифы",
    team: "Команда",
  },
  theme: {
    toLight: "Светлая тема",
    toDark: "Тёмная тема",
  },
  lang: {
    label: "Язык",
  },
  editor: {
    title: "Текст",
    download: "Скачать",
    clear: "Очистить",
    placeholder: "Напишите или вставьте текст здесь...",
    aria: "Проверяемый текст",
  },
  stats: {
    words: "Слова",
    unique: "{count} разных",
    chars: "Символы",
    charsNoSpace: "{count} без пробелов",
    sentences: "Предложения",
    paragraphs: "{count} абзацев",
    reading: "Чтение",
    speaking: "Речь: {value}",
    avgWord: "Ср. слово",
    avgWordHint: "в символах",
  },
  time: {
    zero: "0 мин",
    lessMinute: "меньше 1 мин",
    minutes: "{count} мин",
  },
  toolbar: {
    upper: "ВЕРХНИЙ",
    lower: "нижний",
    sentence: "Как в предложении",
    title: "Заголовок",
    trim: "Очистить",
    copy: "Копировать",
    copied: "Скопировано",
  },
  save: {
    button: "Сохранить версию",
  },
  issues: {
    title: "Проверка",
    clean: "Проблем не найдено. Текст чистый.",
    fix: "Исправить",
    spaces: {
      title: "Лишние пробелы",
      detail: "В {count} местах два или больше пробелов.",
    },
    punct: {
      title: "Пробел перед знаком препинания",
      detail: "В {count} местах пробел перед точкой или запятой.",
    },
    repeat: {
      title: "Повтор слова",
      detail: "{words}",
    },
    filler: {
      title: "Слова-паразиты",
      detail: "{words}",
    },
    banned: {
      title: "Неточные слова",
      detail: "{words}",
    },
    long: {
      title: "Длинные предложения",
      detail: "{count} предложений длиннее 25 слов.",
    },
    alphabet: {
      title: "Смешанный алфавит",
      detail: "В тексте вместе используются латиница и кириллица.",
    },
  },
  words: {
    title: "Повторяющиеся слова",
    empty: "Повторяющихся слов нет.",
  },
  history: {
    title: "История",
    clearAll: "Очистить всё",
    empty: "Сохранённых текстов пока нет.",
    delete: "Удалить",
    untitled: "Текст без названия",
    meta: "{words} слов \u00b7 {date}",
  },
  footer: {
    team: "Wordkontrol \u00b7 Команда Музаффара",
    storage: "Данные хранятся в браузере",
  },
  tariffs: {
    title: "Тарифы",
    subtitle: "Выберите тариф, который подходит вашей команде.",
    monthly: "Месяц",
    yearly: "Год",
    yearlyNote: "При оплате за год 2 месяца бесплатно",
    popular: "Популярный",
    perMonth: "/мес",
    perYear: "/год",
    choose: "Выбрать",
    current: "Ваш тариф",
    currentPlan: "Текущий тариф: {name}",
    usageTitle: "Использование дневного лимита",
    usageValue: "{used} / {limit} слов",
    wordLimit: "Дневной лимит слов",
    historySize: "Версий в истории",
    teamMembers: "Участники команды",
    issuesCheck: "Проверка ошибок",
    currency: "сум",
    unlimited: "Безлимит",
  },
  plans: {
    free: {
      name: "Бесплатный",
      desc: "Чтобы попробовать",
      features: [
        "500 слов в день",
        "3 версии в истории",
        "Базовая проверка",
        "1 пользователь",
      ],
    },
    standard: {
      name: "Стандарт",
      desc: "Для авторов",
      features: [
        "10 000 слов в день",
        "20 версий в истории",
        "Все проверки",
        "3 пользователя",
      ],
    },
    pro: {
      name: "Профессиональный",
      desc: "Для активных авторов",
      features: [
        "50 000 слов в день",
        "100 версий в истории",
        "Все проверки",
        "10 пользователей",
      ],
    },
    team: {
      name: "Команда",
      desc: "Для команд и организаций",
      features: [
        "200 000 слов в день",
        "Безлимитная история",
        "Все проверки",
        "Безлимит пользователей",
      ],
    },
  },
  team: {
    badge: "Team Lead",
    name: "Музаффар",
    role: "Руководитель команды WordKontrol",
    lead:
      "Как руководитель проекта WordKontrol, я координирую работу команды, распределяю задачи и отвечаю за качество результата.",
    labels: {
      name: "Имя",
      position: "Должность",
      project: "Проект",
    },
    position: "Team Lead",
    project: "WordKontrol",
    responsibilitiesTitle: "Обязанности",
    responsibilities: [
      "Планировать и вести работу команды",
      "Распределять задачи и проверять их выполнение",
      "Следить за качеством кода и порядком в проекте",
      "Выстраивать эффективное сотрудничество в команде",
    ],
    skillsTitle: "Навыки",
    skills: ["Управление командой", "Git & GitHub", "Веб-разработка", "Решение задач"],
    footer: "WordKontrol \u00b7 GitHub-команда",
  },
  notFound: {
    title: "Страница не найдена",
    text: "Страницы, которую вы ищете, нет.",
    back: "На главную",
  },
};

export default ru;
