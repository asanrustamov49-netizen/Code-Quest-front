import type ru from "../ru/auth";

const ky = {
  toHome: "Башкы бетке",
  demo: { title: "Көрсөтүү үчүн тез кирүү", student: "Демо-окуучу катары кирүү", admin: "Администратор катары кирүү" },
  title: { login: "CodeQuestке кирүү", register: "Катталуу" },
  lead: { login: "Калган жериңизден улантыңыз.", register: "Прогресс, XP жана катар күндөр аккаунтуңузда сакталат." },
  tabs: "Кирүү же катталуу",
  tab: { login: "Кирүү", register: "Катталуу" },
  switchQuestion: { login: "Аккаунтуңуз жокпу? ", register: "Аккаунтуңуз барбы? " },
  switchAction: { login: "Катталуу", register: "Кирүү" },
  name: "Аты",
  namePlaceholder: "Сизге кантип кайрылалы",
  password: "Сырсөз",
  passwordHint: "Кеминде 8 белги",
  showPassword: "Сырсөздү көрсөтүү",
  hidePassword: "Сырсөздү жашыруу",
  loginWithEmail: "Ушул email менен кирүү",
  login: { idle: "Кирүү", loading: "Кирип жатабыз…", success: "Даяр" },
  register: { idle: "Аккаунт түзүү", loading: "Аккаунт түзүлүүдө…", success: "Аккаунт түзүлдү" },
  validation: {
    emailRequired: "Email жазыңыз",
    emailInvalid: "Email'ди текшериңиз: name@mail.com түрүндөгү дарек керек",
    passwordRequired: "Сырсөздү жазыңыз",
    nameRequired: "Атыңызды жазыңыз",
    nameTooLong: "Аты 100 белгиден ашпашы керек",
    passwordShort: "Сырсөз кеминде 8 белги болушу керек",
    passwordLong: "Сырсөз өтө узун: 72 байтка чейин (кириллица менен болжол менен 36 тамга)",
  },
  aside: {
    note: { login: "Кайра кош келиңиз", register: "Биринчи сабак — бир мүнөттөн кийин" },
    title: "«JavaScript нөлдөн» курсу: 4 модуль, 12 сабак, 6 мини-долбоор",
    module: (n: number) => `${n}-модуль`,
    modules: ["Өзгөрмөлөр жана типтер", "Шарттар", "Циклдер", "Функциялар жана массивдер"],
    points: ["Кыска сабактар жана автоматтык текшерүүсү бар тапшырмалар", "Код иштетилет жана тесттер менен текшерилет", "AI-устат жардам берет, бирок сиздин ордуңузга чечпейт"],
  },
} satisfies typeof ru;

export default ky;
