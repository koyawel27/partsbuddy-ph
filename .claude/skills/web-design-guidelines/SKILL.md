---
name: web-design-guidelines
description: Review UI code for Web Interface Guidelines compliance. Use when asked to "review my UI", "check accessibility", "audit design", "review UX", or "check my site against best practices".
metadata:
  author: vercel
  version: "1.0.0"
  argument-hint: <file-or-pattern>
---

# Web Interface Guidelines

Review files for compliance with Web Interface Guidelines.

## How It Works

1. Read the rules in [GUIDELINES.md](GUIDELINES.md) in this directory
2. Read the specified files (or prompt user for files/pattern)
3. Check against all rules in the guidelines
4. Output findings in the terse `file:line` format the guidelines specify

## Guidelines Source

`GUIDELINES.md` is a pinned copy of
https://github.com/vercel-labs/web-interface-guidelines/blob/434b7f9/command.md
(vendored locally instead of fetched at runtime, so the rules only change when
someone updates this file on purpose).

## Usage

When a user provides a file or pattern argument:
1. Read GUIDELINES.md
2. Read the specified files
3. Apply all rules from the guidelines
4. Output findings using the format specified in the guidelines

If no files specified, ask the user which files to review.
