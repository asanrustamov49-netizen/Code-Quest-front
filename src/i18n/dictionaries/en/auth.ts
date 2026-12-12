import type ru from "../ru/auth";

const en = {
  toHome: "Home",
  demo: { title: "Quick sign-in for the demo", student: "Sign in as demo student", admin: "Sign in as administrator" },
  title: { login: "Sign in to CodeQuest", register: "Create an account" },
  lead: { login: "Pick up where you left off.", register: "Your progress, XP and streak are saved to your account." },
  tabs: "Sign in or sign up",
  tab: { login: "Sign in", register: "Sign up" },
  switchQuestion: { login: "No account yet? ", register: "Already have an account? " },
  switchAction: { login: "Sign up", register: "Sign in" },
  name: "Name",
  namePlaceholder: "What should we call you",
  password: "Password",
  passwordHint: "At least 8 characters",
  showPassword: "Show password",
  hidePassword: "Hide password",
  loginWithEmail: "Sign in with this email",
  login: { idle: "Sign in", loading: "Signing in…", success: "Done" },
  register: { idle: "Create account", loading: "Creating account…", success: "Account created" },
  validation: {
    emailRequired: "Enter your email",
    emailInvalid: "Check your email: it should look like name@mail.com",
    passwordRequired: "Enter your password",
    nameRequired: "Enter your name",
    nameTooLong: "Name must be 100 characters or fewer",
    passwordShort: "Password must be at least 8 characters",
    passwordLong: "Password is too long: up to 72 bytes",
  },
  aside: {
    note: { login: "Welcome back", register: "Your first lesson is a minute away" },
    title: "“JavaScript from scratch”: 4 modules, 12 lessons, 6 mini projects",
    module: (n: number) => `module ${n}`,
    modules: ["Variables and types", "Conditions", "Loops", "Functions and arrays"],
    points: ["Short lessons and auto-checked tasks", "Your code runs and is checked by tests", "The AI mentor gives hints but never solves it for you"],
  },
} satisfies typeof ru;

export default en;
