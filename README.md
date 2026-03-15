# Segregate Smart

Segregate Smart is an AngularJS mini project that helps users identify the correct way to dispose of common household waste items. The project is designed to solve a real social problem: poor waste segregation at home.

## Why this topic?

Improper waste separation affects sanitation workers, reduces recycling efficiency, and increases pollution. This website gives quick guidance without requiring login or signup.

## Features

- Search common household items and view disposal guidance
- Filter items by waste category
- Quick classification helper
- AI-powered smart assistant for uncommon disposal questions
- Weekly habit tracker using browser local storage
- Responsive design for desktop and mobile

## Technologies Used

- HTML5
- CSS3
- JavaScript
- AngularJS 1.8.3

## How to run

1. Open `index.html` in a browser.
2. Use the search and filter tools to explore disposal methods.
3. Check off habits in the planner to see progress saved locally.
4. To activate the AI helper after cloning from GitHub, create `config.local.js` from `config.example.js` and add your OpenRouter API key there.

## GitHub-safe setup

- `config.local.js` is ignored by Git, so your API key stays out of the repository.
- For a real public deployment, do not expose an API key in frontend code. Use a backend proxy instead.

## Project idea

This project demonstrates how a simple frontend-only website can provide social value. It avoids authentication and focuses directly on usability and awareness.
