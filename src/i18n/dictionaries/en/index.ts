import type { Dictionary } from "../ru";
import achievements from "./achievements";
import admin from "./admin";
import auth from "./auth";
import common from "./common";
import course from "./course";
import dashboard from "./dashboard";
import landing from "./landing";
import lesson from "./lesson";
import pages from "./pages";
import shell from "./shell";

const dictionary: Dictionary = { ...common, auth, dashboard, course, achievements, admin, lesson, landing, ...pages, ...shell };

export default dictionary;
