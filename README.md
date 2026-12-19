# r1e9

Glass themes, fonts and a LeetCode layout for Codeforces. Unofficial.

![LeetCode layout with the code editor and a passed sample test, Catppuccin Mocha](screenshots/layout.png)

| Themes and quick menu (Gruvbox) | Light theme (Catppuccin Latte) |
| --- | --- |
| ![Quick menu on the problem list](screenshots/menu.png) | ![LeetCode layout in a light theme](screenshots/layout-light.png) |

## Install

**Chrome / Edge / Brave (121+)**
1. Open `chrome://extensions` and turn on **Developer mode**.
2. Click **Load unpacked** and pick the `extension` folder.

**Firefox (140+)**
1. Open `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on** and pick `extension/manifest.json`. Firefox removes it when it closes.

## Use

1. Open Codeforces and click **< >** in the menu bar.
2. Pick a theme. Fonts, glass and background are in **All settings**.
3. Turn on **LeetCode layout** and open a problem.
4. Write your code, then press **Run** to test it or **Submit** to send it (sign in first).

## Run code on your computer

1. Install Python 3.8+ and the compilers you use (such as `g++`), on PATH.
2. Start the runner and keep its window open:
   ```
   python3 server/r1e9_runner.py
   ```
   On Windows: `py server\r1e9_runner.py`
3. Press **Run** on a problem. For your own input, open the **Custom** tab first.

To use a second browser, restart the runner with `--pair`.

Your code is not sandboxed: run only code you trust, and not on a shared computer.
