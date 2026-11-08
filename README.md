# ATA Extended Lookup Tool

A modern, high-performance, and minimalist web-based lookup tool designed for aircraft maintenance technicians. This tool provides instant access to ATA (Air Transport Association) chapters and their subsystems.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![PWA](https://img.shields.io/badge/PWA-Supported-673ab7.svg)
![Stack](https://img.shields.io/badge/stack-HTML--JS--Tailwind-orange.svg)

## ✨ Features

- 🌓 **Industrial Theme**: Comes with a default ultra-dark industrial theme and a clean light mode toggle.
- 🔍 **Instant Search**: Blazing fast search across all chapters, subsystem codes, and descriptions.
- 📋 **Smart Copy**: Single-click to copy ATA codes and descriptions in professional format.
- ⚡ **Visual Feedback**: Blue flash animations on copy for clear confirmation.
- 📱 **Fully Responsive**: Optimized for both large hangar monitors and mobile devices.
- ⌨️ **Keyboard Shortcut**: Press `/` to focus search immediately.
- 📲 **PWA Support**: Install it on your phone or desktop for quick access and offline use.
- 📦 **Minimalist**: Self-contained logic—no installation or complex build process required.

## 🚀 How to Use

1. **Download**: Clone the repository or download the source files.
2. **Launch**: Serve the folder over HTTP (e.g. `python -m http.server`) and open `index.html`, or open the file directly.
   *Service worker/offline mode requires `http(s)` or `localhost`; opening the file directly disables the PWA features.*
3. **Install (Optional)**: Click "Add to Home Screen" or the install icon in your browser to use it as an app.
4. **Search**: Start typing names or codes (e.g., "32", "landing gear", "wheels").
5. **Copy**: Click on any item to copy it to your clipboard with visual confirmation.

## 🛠️ Built With

- **HTML5** & **Vanilla JavaScript** (ES6+)
- **Tailwind CSS** (precompiled, self-hosted)
- **Google Fonts** (Inter & JetBrains Mono)
- **Service Workers** for offline functionality

### Rebuilding the CSS

`tailwind.css` is committed so the app runs without a build step. If you add or
remove Tailwind utility classes in `index.html`, regenerate it with:

```bash
npx tailwindcss@3.4.17 -c tailwind.config.js -i tailwind.input.css -o tailwind.css --minify
```

## 📝 License

This project is open-source and available under the [MIT License](LICENSE).