import { Arcade } from "@/arcade/ui";
import { createRoot } from "react-dom/client";
const host = {
  player: "local",
  day: () => new Date().toISOString().slice(0, 10),
  load(k) {
    try {
      return localStorage.getItem(k);
    } catch {
      this.volatile = true;
      return null;
    }
  },
  save(k, v) {
    try {
      localStorage.setItem(k, v);
    } catch {
      this.volatile = true;
    }
  },
  submit() {},
  exit() {
    location.assign("/play");
  },
  read() {
    location.assign("/learn");
  },
};
createRoot(document.querySelector("#arcade")).render(
  <Arcade host={host} initial={location.pathname.split("/")[2]} />,
);
