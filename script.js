"use strict";

/* =========================================
   1. Get HTML elements
========================================= */

const promptInput = document.getElementById("promptInput");

const checkButton = document.getElementById("checkButton");
const sampleButton = document.getElementById("sampleButton");
const clearButton = document.getElementById("clearButton");

const characterCount = document.getElementById("characterCount");
const errorMessage = document.getElementById("errorMessage");

const emptyState = document.getElementById("emptyState");
const resultsContent = document.getElementById("resultsContent");

const scoreValue = document.getElementById("scoreValue");
const ratingText = document.getElementById("ratingText");
const scoreDescription = document.getElementById("scoreDescription");
const componentCount = document.getElementById("componentCount");

const scoreCircle = document.getElementById("scoreCircle");

const progressBar = document.getElementById("progressBar");
const progressPercentage = document.getElementById("progressPercentage");
const progressTrack = document.getElementById("progressTrack");

const componentList = document.getElementById("componentList");
const suggestionList = document.getElementById("suggestionList");


/* =========================================
   2. Configuration
========================================= */

const MAX_CHARACTERS = 10000;
const MARKS_PER_COMPONENT = 20;

// Sample prompt containing all five components.
const samplePrompt = `Act as a professional computer science teacher.

Task: Explain the basics of HTML to college students.

Context: The students are beginners who have no prior web development experience.

Constraints:
- Use simple English.
- Keep the explanation beginner-friendly.
- Avoid unnecessary technical jargon.

Output Format:
Provide the explanation using headings, bullet points, and a simple HTML code example.`;

// Each component has a list of keywords.
// At least one matching keyword earns 20 marks.

const components = [
    {
        name: "Role",

        keywords: [
            "act as",
            "you are",
            "your role",
            "role:",
            "as a",
            "as an",
            "assume the role",
            "behave as",
            "serve as"
        ],

        suggestion:
            "Define the AI's role. For example: " +
            "'Act as a professional teacher.'"
    },

    {
        name: "Task",

        keywords: [
            "task:",
            "your task",
            "please explain",
            "explain",
            "write",
            "create",
            "generate",
            "summarize",
            "describe",
            "analyze",
            "compare",
            "develop",
            "design",
            "calculate",
            "translate",
            "provide",
            "prepare",
            "solve",
            "list",
            "evaluate"
        ],

        suggestion:
            "Clearly describe what the AI should do. For example: " +
            "'Explain the basics of HTML.'"
    },

    {
        name: "Context",

        keywords: [
            "context:",
            "background:",
            "the audience",
            "for beginners",
            "for college students",
            "target audience",
            "the students",
            "this is for",
            "the purpose",
            "the goal",
            "assume that",
            "who have",
            "with no prior",
            "in the context of",
            "the situation"
        ],

        suggestion:
            "Add background information or describe the audience. " +
            "For example: 'The students are beginners with no " +
            "prior programming experience.'"
    },

    {
        name: "Constraints",

        keywords: [
            "constraint",
            "constraints",
            "must",
            "must not",
            "do not",
            "don't",
            "avoid",
            "limit",
            "maximum",
            "minimum",
            "no more than",
            "at least",
            "within",
            "under",
            "only",
            "without",
            "keep it",
            "simple language",
            "beginner-friendly",
            "word limit"
        ],

        suggestion:
            "Add rules or limitations. For example: " +
            "'Use simple English and keep the answer under 200 words.'"
    },

    {
        name: "Output Format",

        keywords: [
            "output format",
            "format:",
            "response format",
            "present as",
            "provide as",
            "in bullet points",
            "bullet points",
            "numbered list",
            "table",
            "json",
            "markdown",
            "headings",
            "step-by-step",
            "step by step",
            "paragraphs",
            "code block",
            "report format",
            "use a list",
            "format the answer"
        ],

        suggestion:
            "Specify how the answer should be presented. " +
            "For example: 'Use headings, bullet points, and a table.'"
    }
];


/* =========================================
   3. Keyword detection
========================================= */

/**
 * Checks whether a prompt contains any keyword
 * associated with a particular component.
 *
 * The function is case-insensitive.
 *
 * Whole-word and phrase matching prevents
 * accidental partial matches.
 */

function detectComponent(prompt, keywords) {

    const normalizedPrompt = prompt.toLowerCase();

    return keywords.some(function (keyword) {

        const normalizedKeyword = keyword.toLowerCase();

        // Escape special characters before using
        // a keyword inside a regular expression.
        const escapedKeyword = normalizedKeyword.replace(
            /[.*+?^${}()|[\]\\]/g,
            "\\$&"
        );

        // Match a whole word or phrase.
        const pattern = new RegExp(
            "(^|[^a-z0-9])" +
            escapedKeyword +
            "(?=$|[^a-z0-9])",
            "i"
        );

        return pattern.test(normalizedPrompt);
    });
}


/* =========================================
   4. Score rating
========================================= */

/**
 * Returns the rating for the given score.
 */

function getRating(score) {

    if (score === 100) {
        return {
            title: "Excellent",
            description: "Your prompt includes all five components."
        };
    }

    if (score === 80) {
        return {
            title: "Very Good",
            description: "Your prompt is well structured."
        };
    }

    if (score === 60) {
        return {
            title: "Good",
            description: "Your prompt has a good foundation."
        };
    }

    if (score === 40) {
        return {
            title: "Average",
            description: "Your prompt needs a few improvements."
        };
    }

    return {
        title: "Needs Improvement",
        description: "Add more details to strengthen your prompt."
    };
}


/* =========================================
   5. Error handling
========================================= */

function showError(message) {

    errorMessage.textContent = message;
    errorMessage.hidden = false;
}

function hideError() {

    errorMessage.textContent = "";
    errorMessage.hidden = true;
}


/* =========================================
   6. Character counter
========================================= */

function updateCharacterCount() {

    const length = promptInput.value.length;

    characterCount.textContent =
        length.toLocaleString() + " / " +
        MAX_CHARACTERS.toLocaleString() +
        " characters";
}

// Update the character count when the user types.
promptInput.addEventListener("input", function () {

    updateCharacterCount();
    hideError();
});

updateCharacterCount();


/* =========================================
   7. Display component results
========================================= */

/**
 * Creates a component result row using DOM elements.
 * This avoids treating user input as HTML.
 */

function createComponentRow(component, detected, index) {

    const row = document.createElement("div");

    row.className = detected
        ? "component-item detected"
        : "component-item missing";

    row.style.animationDelay = (index * 0.06) + "s";

    const name = document.createElement("span");

    name.className = "component-name";
    name.textContent = component.name;

    const status = document.createElement("span");

    status.className = "component-status";

    const icon = document.createElement("span");

    icon.className = "status-icon";
    icon.textContent = detected ? "✓" : "✕";

    const statusText = document.createElement("span");

    statusText.textContent = detected ? "Detected" : "Missing";

    status.appendChild(icon);
    status.appendChild(statusText);

    row.appendChild(name);
    row.appendChild(status);

    return row;
}


/* =========================================
   8. Display improvement suggestions
========================================= */

function createSuggestion(suggestion, index) {

    const item = document.createElement("div");

    item.className = "suggestion-item";
    item.style.animationDelay = (index * 0.06) + "s";

    const bullet = document.createElement("span");

    bullet.className = "suggestion-bullet";
    bullet.textContent = "!";

    const text = document.createElement("p");

    text.textContent = suggestion;

    item.appendChild(bullet);
    item.appendChild(text);

    return item;
}


/* =========================================
   9. Update score and progress bar
========================================= */

function updateScore(score, detectedCount) {

    // Update the numeric score.
    scoreValue.textContent = score;

    // Update rating and description.
    const rating = getRating(score);

    ratingText.textContent = rating.title;
    scoreDescription.textContent = rating.description;

    // Update detected component count.
    componentCount.textContent =
        detectedCount + " of 5 components detected";

    // Update the animated progress bar.
    progressPercentage.textContent = score + "%";

    progressTrack.setAttribute("aria-valuenow", score);

    progressBar.style.width = score + "%";

    // Update the circular score indicator.
    const degrees = (score / 100) * 360;

    scoreCircle.style.background =
        `conic-gradient(
            var(--primary) ${degrees}deg,
            #e8e9f3 ${degrees}deg
        )`;
}


/* =========================================
   10. Main prompt analysis function
========================================= */

function checkPrompt() {

    const prompt = promptInput.value.trim();

    // Validate empty input.
    if (prompt.length === 0) {

        showError(
            "Please enter a prompt before checking its quality."
        );

        promptInput.focus();

        return;
    }

    // Validate maximum input length.
    if (prompt.length > MAX_CHARACTERS) {

        showError(
            "Your prompt is too long. Please use no more than " +
            MAX_CHARACTERS.toLocaleString() +
            " characters."
        );

        return;
    }

    hideError();

    // Clear the previous results.
    componentList.replaceChildren();
    suggestionList.replaceChildren();

    // Start the score at zero.
    let score = 0;

    // Count detected components.
    let detectedCount = 0;

    // Check each component.
    components.forEach(function (component, index) {

        const detected = detectComponent(
            prompt,
            component.keywords
        );

        // Award marks for detected components.
        if (detected) {

            score += MARKS_PER_COMPONENT;
            detectedCount++;
        }

        // Display the component status.
        const componentRow = createComponentRow(
            component,
            detected,
            index
        );

        componentList.appendChild(componentRow);

        // Display suggestions for missing components.
        if (!detected) {

            const suggestion = createSuggestion(
                component.suggestion,
                index
            );

            suggestionList.appendChild(suggestion);
        }

    });

    // Display a success message if all components are found.
    if (detectedCount === components.length) {

        const successMessage = document.createElement("div");

        successMessage.className = "all-complete";

        successMessage.textContent =
            "Excellent! Your prompt includes all five " +
            "components. Keep creating clear and effective prompts.";

        suggestionList.appendChild(successMessage);
    }

    // Update the score, rating, and progress bar.
    updateScore(score, detectedCount);

    // Show the results section.
    emptyState.hidden = true;
    resultsContent.hidden = false;
}


/* =========================================
   11. Load sample prompt
========================================= */

function loadSamplePrompt() {

    promptInput.value = samplePrompt;

    updateCharacterCount();
    hideError();

    // Automatically analyze the sample.
    checkPrompt();

    promptInput.focus();
}


/* =========================================
   12. Clear the application
========================================= */

function clearApplication() {

    // Clear the prompt input.
    promptInput.value = "";

    updateCharacterCount();
    hideError();

    // Reset the score and rating.
    scoreValue.textContent = "0";

    ratingText.textContent = "Needs Improvement";

    scoreDescription.textContent =
        "Add more details to strengthen your prompt.";

    componentCount.textContent =
        "0 of 5 components detected";

    // Reset the progress bar.
    progressPercentage.textContent = "0%";

    progressBar.style.width = "0%";

    progressTrack.setAttribute("aria-valuenow", "0");

    // Reset the circular score indicator.
    scoreCircle.style.background =
        "conic-gradient(var(--primary) 0deg, #e8e9f3 0deg)";

    // Remove all previous analysis results.
    componentList.replaceChildren();
    suggestionList.replaceChildren();

    // Restore the initial state.
    resultsContent.hidden = true;
    emptyState.hidden = false;

    promptInput.focus();
}


/* =========================================
   13. Connect button actions
========================================= */

checkButton.addEventListener("click", checkPrompt);

sampleButton.addEventListener("click", loadSamplePrompt);

clearButton.addEventListener("click", clearApplication);


/* =========================================
   14. Keyboard support
========================================= */

// Ctrl + Enter or Cmd + Enter checks the prompt.

promptInput.addEventListener("keydown", function (event) {

    if (
        event.key === "Enter" &&
        (event.ctrlKey || event.metaKey)
    ) {

        event.preventDefault();

        checkPrompt();
    }
});