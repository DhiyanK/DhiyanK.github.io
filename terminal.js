"use strict";

const THEME_KEY = "theme";
const THEMES = Object.freeze({
    HACKER: "hacker",
    PROFESSIONAL: "professional",
    LEGACY_LIGHT: "light"
});

const NAV_TARGETS = Object.freeze(["home", "about", "projects", "certs", "contact"]);
const PAGE_MAP = Object.freeze({
    home: "index.html",
    about: "about.html",
    projects: "projects.html",
    certs: "certs.html",
    contact: "contact.html"
});

const COMMANDS = Object.freeze(["help", "ls", "cd", "whoami", "neofetch", "supernova", "blackhole", "gravity", "mass", "temp", "pet", "flip", "scan", "sleep", "lamp", "date", "clear"]);
const CD_ALIASES = Object.freeze(["~", "/", ".."]);
const MAX_COMMAND_LENGTH = 200;

document.addEventListener("DOMContentLoaded", () => {
    initializeThemeToggle();
    initializeFloatingNav();
    initializeRevealAnimations();
    initializeTerminal();
});

function initializeThemeToggle() {
    const button = document.getElementById("themeToggle");
    const storedTheme = getStoredTheme();
    const initialTheme = resolveInitialTheme(storedTheme);

    applyTheme(initialTheme, button);

    if (!button) {
        return;
    }

    button.addEventListener("click", () => {
        const isProfessional = document.body.classList.contains("professional-theme");
        const nextTheme = isProfessional ? THEMES.HACKER : THEMES.PROFESSIONAL;
        applyTheme(nextTheme, button);
        setStoredTheme(nextTheme);
    });
}

function initializeFloatingNav() {
    // Floating toggle navigation is disabled. Bottom navigation bar is always visible on mobile.
}

function initializeRevealAnimations() {
    const revealTargets = document.querySelectorAll("[data-reveal], .project-grid .card, .footer-links .social-button");
    if (revealTargets.length === 0) {
        return;
    }

    revealTargets.forEach((element) => {
        element.classList.add("reveal-ready");
    });

    if (!("IntersectionObserver" in window)) {
        revealTargets.forEach((element) => element.classList.add("is-visible"));
        return;
    }

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) {
                    return;
                }

                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
            });
        },
        {
            threshold: 0.15,
            rootMargin: "0px 0px -10% 0px"
        }
    );

    revealTargets.forEach((element) => observer.observe(element));
}

function resolveInitialTheme(rawTheme) {
    if (rawTheme === THEMES.PROFESSIONAL || rawTheme === THEMES.LEGACY_LIGHT) {
        return THEMES.PROFESSIONAL;
    }

    if (rawTheme === THEMES.HACKER) {
        return THEMES.HACKER;
    }

    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches) {
        return THEMES.PROFESSIONAL;
    }

    return THEMES.HACKER;
}

function applyTheme(theme, button) {
    const isProfessional = theme === THEMES.PROFESSIONAL;
    document.body.classList.toggle("professional-theme", isProfessional);
    document.body.classList.remove("light-theme");

    if (!button) {
        return;
    }

    button.textContent = isProfessional ? "Dark Mode" : "Light Mode";
    button.setAttribute(
        "aria-label",
        isProfessional ? "Switch to dark mode" : "Switch to light mode"
    );
    button.setAttribute("aria-pressed", String(isProfessional));
}

function getStoredTheme() {
    try {
        return localStorage.getItem(THEME_KEY);
    } catch (error) {
        return null;
    }
}

function setStoredTheme(theme) {
    try {
        localStorage.setItem(THEME_KEY, theme);
    } catch (error) {
        // Storage can fail in private contexts; no action required.
    }
}

function initializeTerminal() {
    const mainTerminal = document.querySelector("#identity") || document.querySelector("main .terminal-window");
    if (mainTerminal && !mainTerminal.querySelector(".interactive-terminal")) {
        cleanupLegacyCursors(mainTerminal);
        mountTerminalInstance(mainTerminal);
    }

    const modal = document.getElementById("terminal-modal");
    const modalMount = document.getElementById("terminal-modal-mount");
    if (modal && modalMount && !modalMount.querySelector(".interactive-terminal")) {
        const modalUI = mountTerminalInstance(modalMount);
        const openModal = () => {
            modal.classList.add("is-open");
            modal.setAttribute("aria-hidden", "false");
            window.setTimeout(() => modalUI.input.focus(), 40);
        };
        const closeModal = () => {
            modal.classList.remove("is-open");
            modal.setAttribute("aria-hidden", "true");
        };

        document.addEventListener("open-terminal-modal", openModal);
        document.querySelectorAll("[data-open-terminal]").forEach((btn) => {
            btn.addEventListener("click", (e) => {
                e.preventDefault();
                openModal();
            });
        });
        modal.querySelector("[data-close-terminal]")?.addEventListener("click", closeModal);
        modal.addEventListener("click", (e) => {
            if (e.target === modal) closeModal();
        });
        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape" && modal.classList.contains("is-open")) {
                closeModal();
            } else if (e.key === "`" && !e.target.closest("input, textarea")) {
                e.preventDefault();
                if (modal.classList.contains("is-open")) closeModal();
                else openModal();
            }
        });
    }
}

function mountTerminalInstance(hostElement) {
    const terminalUI = buildTerminalUI();
    hostElement.appendChild(terminalUI.container);

    const currentPage = getCurrentPage();
    const history = [];
    let historyIndex = -1;

    hostElement.addEventListener("click", (event) => {
        if (event.target.closest(".term-chip, .modal-close-btn")) {
            return;
        }
        if (window.getSelection().toString() === "") {
            terminalUI.input.focus();
        }
    });

    terminalUI.quickBar.addEventListener("click", (event) => {
        const chip = event.target.closest(".term-chip");
        if (!chip) return;
        const cmd = chip.dataset.cmd || "";
        if (!cmd) return;
        terminalUI.input.value = cmd;
        handleEnter();
        terminalUI.input.focus();
    });

    terminalUI.input.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            handleEnter();
            return;
        }

        if (event.key === "Tab") {
            event.preventDefault();
            handleAutocomplete(terminalUI.input, terminalUI.historyContainer);
            return;
        }

        if (event.key === "ArrowUp") {
            event.preventDefault();
            if (history.length === 0) {
                return;
            }
            if (historyIndex < history.length - 1) {
                historyIndex += 1;
            }
            terminalUI.input.value = history[historyIndex];
            placeCursorAtEnd(terminalUI.input);
            return;
        }

        if (event.key === "ArrowDown") {
            event.preventDefault();
            if (historyIndex <= 0) {
                historyIndex = -1;
                terminalUI.input.value = "";
                return;
            }

            historyIndex -= 1;
            terminalUI.input.value = history[historyIndex] || "";
            placeCursorAtEnd(terminalUI.input);
        }
    });

    function handleEnter() {
        const rawInput = terminalUI.input.value;
        const commandText = rawInput.trim();
        terminalUI.input.value = "";

        if (commandText === "") {
            return;
        }

        appendCommandEcho(terminalUI.historyContainer, commandText);
        history.unshift(commandText);
        if (history.length > 100) {
            history.pop();
        }
        historyIndex = -1;

        if (commandText.length > MAX_COMMAND_LENGTH) {
            appendOutput(
                terminalUI.historyContainer,
                ["Input too long. Keep commands below 200 characters."],
                true
            );
            return;
        }

        if (/[^\x20-\x7E]/.test(commandText)) {
            appendOutput(
                terminalUI.historyContainer,
                ["Unsupported control characters detected in input."],
                true
            );
            return;
        }

        const args = commandText.split(/\s+/).filter(Boolean);
        const command = (args[0] || "").toLowerCase();

        switch (command) {
            case "help":
                appendOutput(terminalUI.historyContainer, [
                    "Available commands:",
                    "  help                    Show command list",
                    "  neofetch                Display developer profile & stack",
                    "  supernova               Detonate a 10^44 J supernova shockwave",
                    "  blackhole               Jump to the gravitationally lensed singularity",
                    "  gravity <0.2-2.5>       Bend gravitational lensing & dust pull",
                    "  mass <0.5-2.0>          Scale stellar & event-horizon mass",
                    "  temp <cyber|plasma|ember> Shift universe blackbody spectrum",
                    "  flip / pet / sleep      Command the roaming 3D Cyber-Cat",
                    "  scan / lamp             Run perimeter pulse or toggle holo-lamp",
                    "  ls / cd <dir>           Navigate pages (home/about/projects/certs/contact)",
                    "  whoami / date / clear   System utilities",
                    "Tips: Press ` anytime for overlay shell, TAB for autocomplete."
                ]);
                break;
            case "supernova":
                if (!document.getElementById("cyber-world")) {
                    appendOutput(terminalUI.historyContainer, ["[INFO] Cosmic engine runs on /home — run 'cd home' to detonate!"]);
                    break;
                }
                document.dispatchEvent(new CustomEvent("cyber-command", { detail: { action: "supernova" } }));
                appendOutput(terminalUI.historyContainer, ["[✦ SUPERNOVA] Core collapse triggered — 10^44 J shockwave expanding."]);
                break;
            case "blackhole":
                if (!document.getElementById("cyber-world")) {
                    appendOutput(terminalUI.historyContainer, ["[INFO] Cosmic engine runs on /home — run 'cd home' to enter singularity!"]);
                    break;
                }
                document.dispatchEvent(new CustomEvent("cyber-command", { detail: { action: "blackhole" } }));
                appendOutput(terminalUI.historyContainer, ["[◉ SINGULARITY] Event horizon engaged — gravitational lensing active."]);
                break;
            case "gravity": {
                const g = parseFloat(args[1]);
                if (Number.isNaN(g) || g < 0.2 || g > 2.5) {
                    appendOutput(terminalUI.historyContainer, ["Usage: gravity <0.2 - 2.5> (e.g. gravity 2.2)"], true);
                } else {
                    document.dispatchEvent(new CustomEvent("cyber-command", { detail: { action: "gravity", value: g } }));
                    appendOutput(terminalUI.historyContainer, [`[+] Gravitational constant tuned to ${g.toFixed(2)} G.`]);
                }
                break;
            }
            case "mass": {
                const m = parseFloat(args[1]);
                if (Number.isNaN(m) || m < 0.5 || m > 2.0) {
                    appendOutput(terminalUI.historyContainer, ["Usage: mass <0.5 - 2.0> (e.g. mass 1.6)"], true);
                } else {
                    document.dispatchEvent(new CustomEvent("cyber-command", { detail: { action: "mass", value: m } }));
                    appendOutput(terminalUI.historyContainer, [`[+] Stellar mass scaled to ${m.toFixed(2)} M☉.`]);
                }
                break;
            }
            case "temp": {
                const mode = (args[1] || "").toLowerCase();
                if (!["cyber", "plasma", "ember"].includes(mode)) {
                    appendOutput(terminalUI.historyContainer, ["Usage: temp <cyber | plasma | ember>"], true);
                } else {
                    document.dispatchEvent(new CustomEvent("cyber-command", { detail: { action: "temp", value: mode } }));
                    appendOutput(terminalUI.historyContainer, [`[+] Shifted cosmic emission spectrum to '${mode}'.`]);
                }
                break;
            }
            case "neofetch":
                appendOutput(terminalUI.historyContainer, [
                    "root@dhiyan-stealth",
                    "-------------------",
                    "Role      : Security Engineer & MSc Data Science Student",
                    "Current   : MSc Data Science @ CUSAT, Kochi, India",
                    "Completed : BCA Honours in Cybersecurity (LPU, 2023-2026)",
                    "Focus     : Post-Quantum Crypto · API Security · ML · FastAPI · C",
                    "3D World  : Hologram Stealth + Roaming Cyber-Cat (Three.js r170)",
                    "Status    : Open to opportunities & collaborations"
                ]);
                break;
            case "pet":
                if (!document.getElementById("cyber-world")) {
                    appendOutput(terminalUI.historyContainer, ["[INFO] 3D Cyber-Cat lives on /home — run 'cd home' to interact!"]);
                    break;
                }
                document.dispatchEvent(new CustomEvent("cyber-command", { detail: { action: "pet" } }));
                appendOutput(terminalUI.historyContainer, ["[CYBER-CAT] Purring at 60fps... visor glow nominal."]);
                break;
            case "flip":
                if (!document.getElementById("cyber-world")) {
                    appendOutput(terminalUI.historyContainer, ["[INFO] 3D Cyber-Cat lives on /home — run 'cd home' to interact!"]);
                    break;
                }
                document.dispatchEvent(new CustomEvent("cyber-command", { detail: { action: "flip" } }));
                appendOutput(terminalUI.historyContainer, ["[CYBER-CAT] Executed 360° zero-gravity holo-backflip!"]);
                break;
            case "scan":
                document.dispatchEvent(new CustomEvent("cyber-command", { detail: { action: "scan" } }));
                appendOutput(terminalUI.historyContainer, [
                    "[*] Running holographic perimeter scan...",
                    "[+] TLS 1.3 / Strict CSP / Hardened FastAPI verified.",
                    "[+] 0 critical vulnerabilities found."
                ]);
                break;
            case "sleep":
                if (!document.getElementById("cyber-world")) {
                    appendOutput(terminalUI.historyContainer, ["[INFO] 3D Cyber-Cat lives on /home — run 'cd home' to interact!"]);
                    break;
                }
                document.dispatchEvent(new CustomEvent("cyber-command", { detail: { action: "sleep" } }));
                appendOutput(terminalUI.historyContainer, ["[CYBER-CAT] Entering low-power sleep mode... zzz"]);
                break;
            case "lamp":
                if (!document.getElementById("cyber-world")) {
                    appendOutput(terminalUI.historyContainer, ["[INFO] 3D Holo-Desk lives on /home — run 'cd home' to toggle the lamp!"]);
                    break;
                }
                document.dispatchEvent(new CustomEvent("cyber-command", { detail: { action: "lamp" } }));
                appendOutput(terminalUI.historyContainer, ["[+] Cycled 3D holographic desk lamp mode."]);
                break;
            case "ls":
                appendOutput(terminalUI.historyContainer, [
                    "home/  about/  projects/  certs/  contact/",
                    "Use: cd <dir>"
                ]);
                break;
            case "whoami":
                appendOutput(terminalUI.historyContainer, ["root (Administrator Access)"]);
                break;
            case "date":
                appendOutput(terminalUI.historyContainer, [new Date().toString()]);
                break;
            case "clear":
                terminalUI.historyContainer.textContent = "";
                break;
            case "cd":
                handleCd(args[1] || "");
                break;
            default:
                appendOutput(
                    terminalUI.historyContainer,
                    [`bash: ${command}: command not found. Type 'help'.`],
                    true
                );
                break;
        }
    }

    function handleCd(rawTarget) {
        const normalized = normalizeTarget(rawTarget);

        if (normalized === "" || normalized === "~" || normalized === "/" || normalized === "..") {
            if (currentPage === "home") {
                appendOutput(terminalUI.historyContainer, ["Already at /home"]);
                return;
            }
            appendOutput(terminalUI.historyContainer, ["Navigating to /home..."]);
            document.body.classList.add("fade-out");
            window.setTimeout(() => window.location.assign(PAGE_MAP.home), 280);
            return;
        }

        if (!NAV_TARGETS.includes(normalized)) {
            appendOutput(terminalUI.historyContainer, [`cd: ${rawTarget}: No such directory`], true);
            return;
        }

        if (normalized === currentPage) {
            appendOutput(terminalUI.historyContainer, [`Already at /${normalized}`]);
            return;
        }

        appendOutput(terminalUI.historyContainer, [`Navigating to /${normalized}...`]);
        document.body.classList.add("fade-out");
        window.setTimeout(() => window.location.assign(PAGE_MAP[normalized]), 280);
    }

    return terminalUI;
}

function cleanupLegacyCursors(mainTerminal) {
    const cursorElements = mainTerminal.querySelectorAll(".cursor");
    cursorElements.forEach((element) => {
        const parent = element.closest("p");
        if (!parent) {
            element.remove();
            return;
        }

        if (parent.textContent.trim() === "") {
            parent.remove();
            return;
        }

        element.remove();
    });
}

function buildTerminalUI() {
    const container = document.createElement("div");
    container.className = "interactive-terminal";

    const historyContainer = document.createElement("div");
    historyContainer.id = "terminal-history";
    historyContainer.setAttribute("aria-live", "polite");

    const commandLine = document.createElement("div");
    commandLine.className = "command-line";

    const prompt = document.createElement("span");
    prompt.className = "prompt";

    const input = document.createElement("input");
    input.type = "text";
    input.id = "terminal-input";
    input.autocomplete = "off";
    input.spellcheck = false;
    input.placeholder = "Type 'help'. Press TAB for autocomplete.";
    input.maxLength = MAX_COMMAND_LENGTH;

    const cursor = document.createElement("span");
    cursor.className = "cursor active-cursor";

    const has3D = Boolean(document.getElementById("cyber-world"));
    const quickBar = document.createElement("div");
    quickBar.className = "term-quick-bar";
    quickBar.setAttribute("aria-label", "Quick terminal commands");
    const chips = has3D
        ? ["neofetch", "supernova", "blackhole", "temp ember", "temp cyber", "flip", "pet", "help"]
        : ["neofetch", "ls", "cd home", "cd about", "cd projects", "cd certs", "cd contact", "help"];
    chips.forEach((cmd) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "term-chip";
        btn.dataset.cmd = cmd;
        btn.textContent = cmd;
        quickBar.appendChild(btn);
    });

    const helper = document.createElement("div");
    helper.className = "helper-text";
    helper.textContent = has3D
        ? "[Hint: Try 'supernova', 'blackhole', 'gravity 2.2', 'temp ember', 'flip', or press ` for overlay]"
        : "[Hint: Type commands or click chips — try 'neofetch', 'ls', or 'cd home']";

    commandLine.appendChild(prompt);
    commandLine.appendChild(input);
    commandLine.appendChild(cursor);

    container.appendChild(historyContainer);
    container.appendChild(commandLine);
    container.appendChild(quickBar);
    container.appendChild(helper);

    return {
        container,
        historyContainer,
        input,
        quickBar
    };
}

function handleAutocomplete(input, historyContainer) {
    const value = input.value;
    const caret = input.selectionStart ?? value.length;
    const leftOfCaret = value.slice(0, caret);
    const rightOfCaret = value.slice(caret);

    if (/\s/.test(rightOfCaret)) {
        return;
    }

    const cdMatch = leftOfCaret.match(/^(\s*cd\s+)([^\s]*)$/i);
    if (cdMatch) {
        const prefix = cdMatch[1];
        const partial = cdMatch[2].toLowerCase();
        const candidates = [...NAV_TARGETS, ...CD_ALIASES].filter((item) => item.startsWith(partial));
        applyCompletion(input, historyContainer, prefix, partial, candidates);
        return;
    }

    const commandMatch = leftOfCaret.match(/^(\s*)([^\s]*)$/);
    if (!commandMatch) {
        return;
    }

    const prefix = commandMatch[1];
    const partial = commandMatch[2].toLowerCase();
    const candidates = COMMANDS.filter((item) => item.startsWith(partial));
    applyCompletion(input, historyContainer, prefix, partial, candidates);
}

function applyCompletion(input, historyContainer, prefix, partial, candidates) {
    if (candidates.length === 0) {
        return;
    }

    if (candidates.length === 1) {
        input.value = `${prefix}${candidates[0]} `;
        placeCursorAtEnd(input);
        return;
    }

    const prefixMatch = commonPrefix(candidates);
    if (prefixMatch.length > partial.length) {
        input.value = `${prefix}${prefixMatch}`;
        placeCursorAtEnd(input);
        return;
    }

    appendOutput(historyContainer, [`Suggestions: ${candidates.join("  ")}`]);
}

function appendCommandEcho(historyContainer, commandText) {
    const line = document.createElement("p");
    const prompt = document.createElement("span");
    prompt.className = "prompt";

    const command = document.createElement("span");
    command.className = "cmd";
    command.textContent = commandText;

    line.appendChild(prompt);
    line.appendChild(command);
    historyContainer.appendChild(line);
}

function appendOutput(historyContainer, lines, isError = false) {
    const wrapper = document.createElement("div");
    wrapper.className = isError ? "cmd-output cmd-output-error" : "cmd-output";

    lines.forEach((lineText) => {
        const row = document.createElement("div");
        row.textContent = lineText;
        wrapper.appendChild(row);
    });

    historyContainer.appendChild(wrapper);
    wrapper.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function getCurrentPage() {
    const path = window.location.pathname || "";
    const file = path.split("/").pop() || PAGE_MAP.home;
    const cleanFile = file.split("?")[0].split("#")[0].toLowerCase();

    if (cleanFile === PAGE_MAP.home) {
        return "home";
    }

    const page = cleanFile.replace(".html", "");
    return NAV_TARGETS.includes(page) ? page : "home";
}

function normalizeTarget(target) {
    return String(target || "")
        .trim()
        .toLowerCase()
        .replace(/^\.?\//, "")
        .replace(/\/+$/, "");
}

function commonPrefix(values) {
    if (values.length === 0) {
        return "";
    }

    let prefix = values[0];
    for (let index = 1; index < values.length; index += 1) {
        while (!values[index].startsWith(prefix) && prefix.length > 0) {
            prefix = prefix.slice(0, -1);
        }
    }
    return prefix;
}

function placeCursorAtEnd(input) {
    const end = input.value.length;
    input.setSelectionRange(end, end);
}