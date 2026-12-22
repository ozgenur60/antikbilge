# CLAUDE.md - AI Assistant Guide for antikbilge

This file provides guidance for AI assistants working with this repository.

## Repository Overview

**Repository:** ozgenur60/antikbilge
**Status:** New repository - initial setup phase
**Last Updated:** January 2026

## Project Structure

```
antikbilge/
├── CLAUDE.md          # AI assistant guidelines (this file)
└── .git/              # Git version control
```

> **Note:** This repository is in its initial state. Update this section as the project structure evolves.

## Development Guidelines

### Git Workflow

1. **Branch Naming Convention**
   - Feature branches: `feature/<description>`
   - Bug fixes: `fix/<description>`
   - Claude AI branches: `claude/<session-id>`

2. **Commit Messages**
   - Use clear, descriptive commit messages
   - Start with a verb (Add, Fix, Update, Remove, Refactor)
   - Keep the first line under 72 characters
   - Example: `Add initial project structure`

3. **Pull Requests**
   - Provide a clear description of changes
   - Reference related issues when applicable
   - Ensure all tests pass before merging

### Code Style

> **Note:** Update this section with specific style guides as the project adopts a tech stack.

General principles:
- Write clean, readable code
- Use meaningful variable and function names
- Keep functions focused and concise
- Add comments for complex logic only
- Avoid over-engineering

### Testing

> **Note:** Add testing requirements and commands as they are established.

## Commands Reference

> **Note:** Document common development commands here as the project grows.

```bash
# Example commands to document:
# npm install     - Install dependencies
# npm run build   - Build the project
# npm test        - Run tests
# npm run lint    - Check code style
```

## AI Assistant Instructions

### Antik Bilge Editorial Voice

- Start articles with a concrete, documented event, an artwork detail, a character's predicament, or the subject's central tension. Do not repeat the H1 as a question followed by a dictionary answer in the opening paragraph.
- Answer the search intent within the first few paragraphs through connected prose. SEO wording must follow the narrative, never dictate a mechanical introduction.
- Reference the scene-led openings of Kaplumbağa Terbiyecisi, Arnolfini and Âdem’in Yaratılışı, and the concrete historical framing of Hürrem Sultan and Şehzade Mustafa. Do not imitate generic openings such as “Tarih boyunca bazı…” or “Dünya edebiyatında bazı eserler…”.
- Keep a warm, lucid and informative Turkish voice. Build curiosity from the subject itself, without invented dialogue, imagined emotions, sensational claims or a succession of empty rhetorical questions.
- Explain evidence and uncertainty where relevant. Integrate these explanations into the narrative instead of repeatedly interrupting it with instructions about how the reader must interpret history.
- Each paragraph must add a fact, connection or supported interpretation. Remove repeated definitions, repeated conclusions, redundant chronology and abstract closing sentences that merely restate the section.
- Read and edit the entire article before publication, including transitions, FAQ consistency and the ending. Checking sources and correcting an introduction alone does not complete editorial review.
- Every article, travel guides included, has 4–6 sources in the Kaynakça and 6–7 questions in the FAQ. Keep the strongest sources (official pages first) and count both before showing the article.
- Preserve the CCM19 configuration, historical accuracy, source attribution and the distinction between evidence and interpretation when editing prose.

### Author (Özge Akbaba)

- Every article is credited to Özge Akbaba with one small author box before "Bunları da Okuyun" (round 40px photo + "Yazar Özge Akbaba"), and Article JSON-LD `author` linked to `https://antikbilge.com/ozge-akbaba#person`. Larin asked for it to stay small: no byline under the title, no bio in the box, and no "all articles" list or link anywhere.
- After publishing a new article, run `node scripts/apply-author.js`. It adds the author box and schema to new articles. Running it again changes nothing.

### Article Dates (dateModified)

- Change an article's `dateModified` only when its body text or images really change. Do not change it for title or meta description edits, source list or FAQ formatting, author box, site-wide style changes, or adding a single linking sentence.
- Never bump dates in bulk. When a date does change, update the Article JSON-LD `dateModified`, the `article:modified_time` meta and the sitemap `<lastmod>` together; `scripts/check-sitemap-coverage.js` checks that they match.

### When Working on This Repository

1. **Before Making Changes**
   - Read relevant files before modifying them
   - Understand the existing code structure
   - Check for existing patterns and conventions

2. **Making Changes**
   - Keep changes minimal and focused
   - Don't add unnecessary features or refactoring
   - Follow existing code patterns
   - Avoid introducing security vulnerabilities

3. **After Making Changes**
   - Test changes when possible
   - Write clear commit messages
   - Update documentation if needed

### Things to Avoid

- Don't create unnecessary files or documentation
- Don't add features beyond what was requested
- Don't refactor code that wasn't asked to be changed
- Don't commit sensitive information (API keys, passwords, etc.)
- Don't use force push without explicit permission

## Architecture Notes

> **Note:** Document key architectural decisions and patterns here as the project develops.

## Dependencies

> **Note:** List major dependencies and their purposes here.

## Environment Setup

> **Note:** Add environment setup instructions as they are established.

## Troubleshooting

> **Note:** Document common issues and solutions here.

---

*This CLAUDE.md file should be updated as the project evolves. Add new sections for frameworks, libraries, and conventions as they are adopted.*
