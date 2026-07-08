# Command Deck

Command Deck is a lightweight, web-based command palette and shortcut manager built with JavaScript, HTML, and CSS. It provides a fast way to store, organize, and trigger commands or snippets from a single, keyboard-friendly interface.

## Table of Contents

- [Features](#features)
- [Demo / Screenshots](#demo--screenshots)
- [Getting Started](#getting-started)
- [Development](#development)
- [Usage](#usage)
- [Configuration & Data](#configuration--data)
- [Contributing](#contributing)
- [Roadmap](#roadmap)
- [License](#license)
- [Contact](#contact)

## Features

- Easy-to-use command palette UI
- Search and filter commands instantly
- Categorize and tag commands for quick access
- Keyboard-first navigation and shortcuts
- Lightweight: no heavy dependencies (vanilla JS + HTML + CSS)
- Persistence using browser localStorage (optional)

## Demo / Screenshots

Add screenshots or a short GIF here once you have a UI to show. Example:

![UI screenshot](./assets/screenshot.png)

## Getting Started

These instructions assume the project is a static web app (HTML/CSS/JS). Adjust as needed if your repo includes a build step or a backend.

1. Clone the repo

   git clone https://github.com/Abhinaybethi/Command-Deck.git
   cd Command-Deck

2. Open the app

- Option A (quick): Open `index.html` in your browser.
- Option B (local server): Serve the project with a simple static server so features like fetch work correctly:

  - With Python 3:

    python -m http.server 8000

  - With npm (http-server):

    npx http-server -c-1

Then open http://localhost:8000 in your browser.

## Development

If this repository uses npm (contains a `package.json`), standard steps are:

1. Install dependencies

   npm install

2. Start a dev server (if provided)

   npm start

If there is a build step, run `npm run build` and serve the `dist/` or `build/` output.

## Usage

- Press the keyboard shortcut (e.g. `Ctrl/Cmd+K` or `Ctrl/Cmd+Shift+P`) to open the command palette.
- Type to search commands, use the arrow keys to navigate, and Enter to run.
- Add new commands via the UI or by editing the commands data file (see below).

## Configuration & Data

This project is intentionally flexible. Common approaches to storing commands:

- In-memory JavaScript array (e.g., `src/commands.js`) — good for prototypes
- JSON file (`commands.json`) loaded by the app — good for a small static dataset
- localStorage — persists user changes in the browser

Add a `commands.example.json` file with the structure you expect and document how to add commands.

## Contributing

Contributions are welcome! Suggested workflow:

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Make your changes and commit with descriptive messages
4. Open a pull request describing the change

Please include tests or manual test instructions for bigger changes.

## Roadmap

- Import/export command lists
- Sync commands across devices (optional backend)
- Shareable command packs
- Command history and analytics

## License

No license file is included yet. If you want this project to be open source, consider adding an open-source license such as MIT. To add an MIT license quickly, create a `LICENSE` file with the standard MIT text.

## Contact

Created by @Abhinaybethi — https://github.com/Abhinaybethi


---

If you'd like, I can:
- Customize this README with project-specific instructions if you tell me where commands are defined in the codebase (file paths),
- Add example command JSON or a screenshot placeholder, or
- Add a LICENSE and CODE_OF_CONDUCT file.
