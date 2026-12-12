
const ru = {
  toHome: "На главную",
  demo: { title: "Быстрый вход для показа", student: "Войти как демо-ученик", admin: "Войти как администратор" },
  title: { login: "Вход в CodeQuest", register: "Регистрация" },
  lead: { login: "Продолжите с того места, где остановились.", register: "Прогресс, XP и серия сохранятся в вашем аккаунте." },
  tabs: "Вход или регистрация",
  tab: { login: "Вход", register: "Регистрация" },
  switchQuestion: { login: "Ещё нет аккаунта? ", register: "Уже есть аккаунт? " },
  switchAction: { login: "Зарегистрироваться", register: "Войти" },
  name: "Имя",
  namePlaceholder: "Как к вам обращаться",
  password: "Пароль",
  passwordHint: "От 8 символов",
  showPassword: "Показать пароль",
  hidePassword: "Скрыть пароль",
  loginWithEmail: "Войти с этим email",
  login: { idle: "Войти", loading: "Входим…", success: "Готово" },
  register: { idle: "Создать аккаунт", loading: "Создаём аккаунт…", success: "Аккаунт создан" },
  validation: {
    emailRequired: "Введите email",
    emailInvalid: "Проверьте email: нужен адрес вида name@mail.com",
    passwordRequired: "Введите пароль",
    nameRequired: "Введите имя",
    nameTooLong: "Имя — до 100 символов",
    passwordShort: "Пароль — от 8 символов",
    passwordLong: "Пароль слишком длинный: до 72 байт (примерно 36 букв кириллицы)",
  },
  aside: {
    note: { login: "С возвращением", register: "Первый урок — через минуту" },
    title: "Курс «JavaScript с нуля»: 4 модуля, 12 уроков, 6 мини-проектов",
    module: (n: number) => `модуль ${n}`,
    modules: ["Переменные и типы", "Условия", "Циклы", "Функции и массивы"],
    points: ["Короткие уроки и задания с автопроверкой", "Код запускается и проверяется тестами", "AI-наставник подсказывает, но не решает за вас"],
  },
};

export default ru;
