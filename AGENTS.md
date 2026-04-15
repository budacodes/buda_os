# DevOS - Agent Guidelines

## 🧠 Project Overview

DevOS is a web-based operating system designed to demonstrate multi-framework expertise
(React, Vue, Angular) orchestrated by a Next.js shell.

---

## 🏗️ Architecture Principles

- The shell (Next.js) is the single source of truth
- Apps must be isolated and framework-agnostic
- Communication must happen via defined interfaces only

---

## 🧩 Microfrontend Rules

- Each app lives under /apps
- No direct imports between apps
- Shared logic must live in /packages

---

## 🖥️ Window System

- Windows are controlled exclusively by the system store
- No app should control window lifecycle directly

---

## 🧠 Dev Mode

- Every app must expose metadata:
  - framework
  - state management
  - data flow

---

## ⚙️ State Management

- Global state: Zustand
- Local state: framework-specific

---

## 🚫 Anti-patterns

- No tight coupling between apps
- No global mutable state outside store
- No direct DOM manipulation outside controlled components

---

## 🎯 Goal

The system must be understandable through interaction,
not by reading the source code.
