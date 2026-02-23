# Tilapilon Cafe - UI Design System — Zitan Resto

A complete reference of everyThis document outlines the core styling, components, and design guidelines for the Tilapilon Cafe Food Ordering App.
Copy and adapt for other projects.

---

## Table of Contents

1. [Color Palette](#1-color-palette)
2. [Typography](#2-typography)
3. [Spacing & Layout](#3-spacing--layout)
4. [Border Radius & Elevation](#4-border-radius--elevation)
5. [Components](#5-components)
6. [Responsive Breakpoints](#6-responsive-breakpoints)
7. [Animations & Transitions](#7-animations--transitions)
8. [State Styles](#8-state-styles)
9. [Icons](#9-icons)
10. [Page Layouts](#10-page-layouts)

---

## 1. Color Palette

### CSS Variables

```css
:root {
  --primary: #5D4037;
  --primary-dark: #3E2723;
  --primary-light: #8D6E63;
  --bg: #C9C1AF;
  --surface: #E8E2D6;
  --text: #1F1B24;
  --text-secondary: #6B6575;
  --border: #E4E0EC;
  --success: #43A047;
  --error: #E53935;
  --shadow-sm: 0 2px 4px rgba(0,0,0,0.05);
  --shadow: 0 4px 12px rgba(0,0,0,0.1);
  --shadow-lg: 0 8px 24px rgba(0,0,0,0.15);
  --radius-sm: 8px;
  --radius: 12px;
  --radius-lg: 16px;
  --radius-xl: 24px;
}
```

### Status Colors

| Status     | Text Color | Background   |
|------------|-----------|--------------|
| New        | `#1565C0` | `#E3F2FD`   |
| Preparing  | `#E65100` | `#FFF3E0`   |
| Ready      | `#3E2723` | `#E8E2D6`   |
| Delivered  | `#757575` | `#F5F5F5`   |

### Alert/Special Backgrounds

| Context          | Background | Border    |
|-----------------|-----------|-----------|
| Allergy warning | `#FFF8E1` | `#FFD54F` |
| GCash info      | `#E8F5E9` | `#66BB6A` |
| Error/danger    | `#FFEBEE` | `#E53935` |
| Warning         | `#FFF3E0` | `#EF6C00` |

### Header Gradient

```css
background: linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%);
```

---

## 2. Typography

### Font Stack

```css
font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
```

No custom fonts. System fonts only.

### Scale

| Size       | Rem       | Usage                                    |
|------------|-----------|------------------------------------------|
| XS         | 0.6875rem | Tiny labels, metadata                    |
| SM         | 0.75rem   | Timestamps, notes, small labels          |
| SM-MD      | 0.8125rem | Secondary text, descriptions             |
| MD         | 0.875rem  | Body text, filter buttons                |
| MD-LG      | 0.9375rem | Default body, item names                 |
| Base       | 1rem      | Buttons, primary content                 |
| LG         | 1.0625rem | Prices, emphasized text                  |
| XL         | 1.125rem  | Section headers                          |
| 2XL        | 1.25rem   | Large headers                            |
| 3XL        | 1.5rem    | Page title (h1)                          |
| 4XL        | 2rem+     | Hero stat values                         |

### Weights

| Weight | Usage                                          |
|--------|------------------------------------------------|
| 400    | Body text, descriptions                        |
| 500    | Labels, secondary headings                     |
| 600    | Buttons, tab labels, card titles, section heads|
| 700    | Main headings, prices, order numbers           |
| 800    | Large stat values                              |

### Line Heights

| Value | Usage                  |
|-------|------------------------|
| 1.2   | Headlines              |
| 1.4   | Compact text blocks    |
| 1.5   | Standard body text     |
| 1.6   | Body base              |

---

## 3. Spacing & Layout

### Spacing Scale

| Value     | Pixels | Usage                          |
|-----------|--------|--------------------------------|
| 0.25rem   | 4px    | Tight spacing                  |
| 0.375rem  | 6px    | Icon gaps                      |
| 0.5rem    | 8px    | Small gaps                     |
| 0.625rem  | 10px   | Badge padding                  |
| 0.75rem   | 12px   | Card padding, section gaps     |
| 0.875rem  | 14px   | Input padding                  |
| 1rem      | 16px   | Standard padding/margin        |
| 1.25rem   | 20px   | Large spacing, modal headers   |
| 1.5rem    | 24px   | Section margins, modal body    |
| 2rem      | 32px   | Large section gaps             |
| 3rem      | 48px   | Empty state spacing            |

### Container Padding

| Breakpoint | Side Padding |
|-----------|-------------|
| Mobile    | `1rem`      |
| Tablet    | `1.5rem`–`2rem` |
| Desktop   | Centered, `max-width: 1000px`–`1200px` |

### Common Component Padding

| Component     | Padding                  |
|--------------|--------------------------|
| Header       | `1.5rem 1rem` (mobile)   |
| Card         | `1rem`                   |
| Modal header | `1.25rem`                |
| Modal body   | `1.25rem`–`1.5rem`       |
| Button       | `0.875rem 1.5rem`        |
| Input        | `0.875rem 1rem`          |

---

## 4. Border Radius & Elevation

### Radius Scale

| Token        | Value | Usage                    |
|-------------|-------|--------------------------|
| `--radius-sm` | 8px   | Buttons, inputs          |
| `--radius`    | 12px  | Cards, containers        |
| `--radius-lg` | 16px  | Large cards, modal body  |
| `--radius-xl` | 24px  | Modal top corners        |
| Pill         | 50px  | Tags, badges, filters    |
| Circle       | 50%   | Round buttons, dots      |

### Shadows

```css
--shadow-sm: 0 2px 4px rgba(0,0,0,0.05);   /* cards, hover */
--shadow:    0 4px 12px rgba(0,0,0,0.1);    /* modals, elevated cards */
--shadow-lg: 0 8px 24px rgba(0,0,0,0.15);   /* important modals */
```

---

## 5. Components

### Primary Button

```css
.btn-primary {
  background: var(--primary);
  color: white;
  border: none;
  border-radius: var(--radius);
  padding: 0.875rem 1.5rem;
  font-size: 1rem;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  transition: all 0.2s ease;
}
.btn-primary:hover {
  background: var(--primary-dark);
  transform: translateY(-1px);
  box-shadow: var(--shadow-sm);
}
.btn-primary:active { transform: translateY(0); }
.btn-primary:disabled {
  background: #ccc;
  cursor: not-allowed;
  transform: none;
}
```

**Full-width variant**: Add `width: 100%; padding: 1rem; font-size: 1.0625rem; border-radius: var(--radius-lg);`

### Secondary Button

```css
.btn-secondary {
  background: var(--surface);
  color: var(--primary);
  border: 2px solid var(--primary);
  border-radius: var(--radius);
  padding: 0.875rem 1.5rem;
  font-size: 1rem;
  font-weight: 600;
}
.btn-secondary:hover { background: #FFF3E0; }
```

### Danger Button

```css
.btn-danger {
  background: #FFEBEE;
  color: var(--error);
  border: none;
  border-radius: var(--radius);
  padding: 0.875rem 1.5rem;
  font-size: 1rem;
  font-weight: 600;
}
.btn-danger:hover { background: #FFCDD2; }
```

### Text Button

```css
.btn-text {
  background: none;
  border: none;
  color: var(--primary);
  font-size: 0.9375rem;
  font-weight: 500;
  cursor: pointer;
  padding: 0.5rem;
}
.btn-text:hover { text-decoration: underline; }
```

### Circular Add/Remove Buttons

```css
/* Add */
.btn-add {
  background: var(--primary);
  color: white;
  border: none;
  border-radius: 50%;
  width: 36px;
  height: 36px;
  font-size: 1.25rem;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: var(--shadow-sm);
}
.btn-add:hover { background: var(--primary-dark); transform: scale(1.05); }
.btn-add:active { transform: scale(0.95); }

/* Remove */
.btn-remove {
  background: #F5F5F5;
  color: var(--text-secondary);
  border: 2px solid var(--border);
  border-radius: 50%;
  width: 36px;
  height: 36px;
  font-size: 1.25rem;
  display: flex;
  align-items: center;
  justify-content: center;
}
.btn-remove:hover {
  background: #FFEBEE;
  border-color: var(--error);
  color: var(--error);
}
```

### Quantity Buttons

```css
/* Small (in cards) */
.qty-btn {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: none;
  background: var(--surface);
  font-size: 1.125rem;
  box-shadow: var(--shadow-sm);
}
.qty-btn:hover { background: var(--primary); color: white; }

/* Large (in modals) */
.btn-qty {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  border: 2px solid var(--border);
  background: var(--surface);
  font-size: 1.5rem;
}
.btn-qty:hover { border-color: var(--primary); color: var(--primary); }
```

### Close Button

```css
.btn-close {
  background: #F5F5F5;
  border: none;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  font-size: 1.5rem;
  cursor: pointer;
  color: var(--text-secondary);
}
.btn-close:hover { background: #EEE; color: var(--text); }
```

### Back Button

```css
.btn-back {
  background: #F5F5F5;
  border: none;
  border-radius: var(--radius-sm);
  padding: 0.625rem 1rem;
  font-size: 0.9375rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--text);
}
.btn-back:hover { background: #EEEEEE; }
```

### Toggle/Select Buttons (Option Groups)

```css
.toggle-option {
  border: 2px solid var(--border);
  border-radius: var(--radius);
  background: var(--surface);
  padding: 0.75rem 1rem;
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.2s;
  flex: 1;
}
.toggle-option:hover { border-color: var(--primary-light); }
.toggle-option.active {
  border-color: var(--primary);
  background: var(--surface);
  color: var(--primary);
  box-shadow: 0 2px 8px rgba(93, 64, 55, 0.15);
}
```

### Filter/Tab Buttons (Pill)

```css
.filter-btn {
  border: 1.5px solid var(--border);
  border-radius: 50px;
  background: var(--surface);
  padding: 0.5rem 1rem;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
}
.filter-btn:hover { border-color: var(--primary-light); }
.filter-btn.active {
  background: var(--primary);
  color: white;
  border-color: var(--primary);
}
```

### Logout Button (Glass)

```css
.btn-logout {
  background: rgba(255,255,255,0.15);
  backdrop-filter: blur(8px);
  border: 1px solid rgba(255,255,255,0.25);
  color: white;
  padding: 0.375rem 0.875rem;
  border-radius: 50px;
  font-size: 0.8125rem;
  font-weight: 600;
}
.btn-logout:hover { background: rgba(255,255,255,0.25); }
```

---

### Input & Textarea

```css
input, textarea {
  width: 100%;
  padding: 0.875rem 1rem;
  font-size: 1rem;
  border: 2px solid var(--border);
  border-radius: var(--radius);
  outline: none;
  font-family: inherit;
  transition: border-color 0.2s;
}
input:focus, textarea:focus {
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(93, 64, 55, 0.1);
}
input::placeholder { color: #BDBDBD; }
textarea { resize: vertical; min-height: 80px; }
```

### Search Bar (Glass Effect)

```css
.search-bar {
  display: flex;
  align-items: center;
  gap: 0.625rem;
  background: rgba(255,255,255,0.15);
  backdrop-filter: blur(8px);
  border: 1px solid rgba(255,255,255,0.2);
  border-radius: 50px;
  padding: 0.625rem 1rem;
  transition: all 0.2s;
}
.search-bar:focus-within {
  background: rgba(255,255,255,0.25);
  border-color: rgba(255,255,255,0.4);
}
.search-bar input {
  background: none;
  border: none;
  color: white;
  outline: none;
}
.search-bar input::placeholder { color: rgba(255,255,255,0.6); }
```

---

### Cards

#### Food/Item Card

```css
.food-card {
  background: var(--surface);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  display: flex;
  gap: 0.875rem;
  padding: 0.75rem;
  border: 1px solid var(--border);
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
}
.food-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow);
}
```

- **Mobile**: Horizontal layout (image left 96×96, info right)
- **Tablet+**: Vertical layout (image top 100% width, info below)

#### Food Card Image

```css
.food-image {
  width: 96px;
  height: 96px;
  border-radius: var(--radius);
  overflow: hidden;
  background: #eee;
  flex-shrink: 0;
}
/* Tablet+ */
@media (min-width: 480px) {
  .food-image { width: 100%; height: 150px; }
}
```

#### Cart Item Card

```css
.cart-item {
  background: var(--surface);
  border-radius: var(--radius-lg);
  padding: 1rem;
  display: flex;
  gap: 1rem;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border);
  cursor: pointer;
  transition: all 0.2s;
}
.cart-item:hover {
  box-shadow: var(--shadow);
  border-color: var(--primary-light);
}
```

#### Order Card (Staff/Admin)

```css
.order-card {
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 1rem;
  transition: box-shadow 0.2s, border-color 0.2s;
}
.order-card:hover {
  box-shadow: var(--shadow-sm);
  border-color: var(--primary-light);
}
```

#### Status Card (Centered)

```css
.status-card {
  background: var(--surface);
  border-radius: var(--radius-xl);
  padding: 2rem;
  text-align: center;
  margin-bottom: 2rem;
  box-shadow: var(--shadow);
  border: 1px solid var(--border);
}
```

#### Stat Card

```css
.stat-card {
  background: var(--surface);
  border-radius: var(--radius);
  padding: 1.25rem;
  text-align: center;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}
```

#### Controls Card (Sections with dividers)

```css
.controls-card {
  background: var(--surface);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border);
  overflow: hidden;
}
/* Rows separated by border */
.control-row + .control-row { border-top: 1px solid var(--border); }
```

---

### Modal

```css
/* Container */
.modal {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: flex;
  align-items: flex-end; /* bottom sheet on mobile */
  justify-content: center;
}

/* Overlay */
.modal-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0,0,0,0.5);
  animation: fadeIn 0.2s ease;
}

/* Content */
.modal-content {
  background: var(--surface);
  border-radius: var(--radius-xl) var(--radius-xl) 0 0;
  width: 100%;
  max-width: 500px;
  max-height: 80vh;
  overflow-y: auto;
  position: relative;
  z-index: 1;
  animation: slideUp 0.3s ease;
}

/* Tablet+ — centered dialog */
@media (min-width: 768px) {
  .modal { align-items: center; }
  .modal-content {
    border-radius: var(--radius-xl);
    max-height: 90vh;
  }
}

/* Sections */
.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.25rem;
  border-bottom: 1px solid var(--border);
}
.modal-body { padding: 1.5rem; }
.modal-footer {
  display: flex;
  gap: 0.75rem;
  padding: 1rem 1.25rem 1.5rem;
  border-top: 1px solid var(--border);
}
```

---

### Badges & Tags

#### Status Badge (Pill)

```css
.status-badge {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  border-radius: 50px;
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
.status-badge.new        { background: #E3F2FD; color: #1565C0; }
.status-badge.preparing  { background: #FFF3E0; color: #E65100; }
.status-badge.ready      { background: #E8E2D6; color: #3E2723; }
.status-badge.delivered  { background: #F5F5F5; color: #757575; }
```

#### Order Tags

```css
.order-tag {
  font-size: 0.6875rem;
  font-weight: 600;
  padding: 0.2rem 0.5rem;
  border-radius: 50px;
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
}
.tag-delivery { background: #E3F2FD; color: #1565C0; }
.tag-pickup   { background: #FFF3E0; color: #E65100; }
.tag-cash     { background: #E8E2D6; color: #3E2723; }
.tag-gcash    { background: #E8EAF6; color: #283593; }
```

#### Quantity Badge (Circle)

```css
.quantity-badge {
  background: var(--primary);
  color: white;
  min-width: 24px;
  height: 24px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8125rem;
  font-weight: 600;
}
```

#### Count Badge (Tab/Column)

```css
.badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--border);
  color: var(--text-secondary);
  font-size: 0.75rem;
  font-weight: 700;
  min-width: 1.5rem;
  height: 1.5rem;
  padding: 0 0.375rem;
  border-radius: 50px;
}
```

---

### Toggle Switch

```css
.toggle-switch {
  position: relative;
  display: inline-block;
  width: 56px;
  height: 30px;
  cursor: pointer;
}
.toggle-switch input { opacity: 0; width: 0; height: 0; }
.toggle-slider {
  position: absolute;
  inset: 0;
  background: #ccc;
  border-radius: 30px;
  transition: background 0.3s;
}
.toggle-slider::before {
  content: '';
  position: absolute;
  width: 24px;
  height: 24px;
  left: 3px;
  bottom: 3px;
  background: white;
  border-radius: 50%;
  box-shadow: var(--shadow-sm);
  transition: transform 0.3s;
}
input:checked + .toggle-slider { background: var(--success); }
input:checked + .toggle-slider::before { transform: translateX(26px); }
```

---

### Info Row (Key-Value)

```css
.info-row {
  display: flex;
  justify-content: space-between;
  padding: 0.625rem 0;
  font-size: 0.9375rem;
}
.info-row:not(:last-child) { border-bottom: 1px solid var(--border); }
.info-row span { color: var(--text-secondary); }
.info-row strong { color: var(--text); font-weight: 600; }
.info-row.total strong { color: var(--primary); font-size: 1.0625rem; }
```

---

### Progress Indicator

```css
.progress-track { position: relative; margin-bottom: 2rem; }

.progress-line {
  height: 4px;
  background: #E0E0E0;
  border-radius: 2px;
  position: relative;
  margin: 0 24px;
  top: 16px;
}
.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--primary), var(--primary-light));
  border-radius: 2px;
  transition: width 0.5s ease;
}
```

### Wizard Steps

```css
.wizard-dot {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #E0E0E0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8125rem;
  font-weight: 700;
  color: white;
  transition: all 0.3s;
}
.wizard-dot.active {
  background: var(--primary);
  box-shadow: 0 0 0 4px rgba(106, 27, 154, 0.2);
}
.wizard-dot.completed { background: var(--success); }

.wizard-line {
  flex: 1;
  height: 3px;
  background: #E0E0E0;
  margin: 15px 0.375rem 0;
  border-radius: 2px;
  transition: background 0.3s;
}
.wizard-line.completed { background: var(--success); }
```

---

### Status Dot (Live Indicator)

```css
.status-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}
.status-dot.open {
  background: var(--success);
  box-shadow: 0 0 6px var(--success);
}
.status-dot.closed {
  background: var(--error);
  box-shadow: 0 0 6px var(--error);
}
```

---

## 6. Responsive Breakpoints

```
Default (mobile-first)   — 320px+
@media (max-width: 374px) — Small phones
@media (min-width: 480px) — Tablets portrait
@media (min-width: 768px) — Tablets landscape
@media (min-width: 1024px) — Desktops
@media (min-width: 1280px) — Large desktops
```

### Grid Patterns

#### Menu Grid

```css
/* Mobile */  grid-template-columns: 1fr;
/* 480px+ */  grid-template-columns: repeat(2, 1fr);
/* 768px+ */  grid-template-columns: repeat(3, 1fr); gap: 1.25rem;
```

#### Stats Grid

```css
/* Mobile */  grid-template-columns: repeat(2, 1fr);
/* 480px+ */  grid-template-columns: repeat(4, 1fr);
```

#### Orders Grid

```css
/* Mobile */  flex-direction: column;
/* 480px+ */  grid-template-columns: repeat(2, 1fr);
/* 1024px+ */ grid-template-columns: repeat(3, 1fr);
```

#### Kitchen Board (3-column Kanban)

```css
/* Mobile */  grid-template-columns: 1fr; /* tabs switch columns */
/* 768px+ */  grid-template-columns: repeat(3, 1fr); /* all visible */
```

### Key Responsive Shifts

| Component    | Mobile                       | Tablet+                          |
|-------------|------------------------------|----------------------------------|
| Food card   | Horizontal (image left)      | Vertical (image top)             |
| Modal       | Bottom sheet (rounded top)   | Centered dialog (all rounded)    |
| Kitchen     | Tab-switched single column   | 3-column board                   |
| Header      | Stacked (column)             | Row (logo + search side by side) |
| Filters     | Horizontal scroll            | Wrap or fit                      |

---

## 7. Animations & Transitions

### Keyframes

```css
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to   { opacity: 1; transform: translateY(0); }
}

@keyframes slideUp {
  from { transform: translateY(100%); }
  to   { transform: translateY(0); }
}

@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50%      { transform: scale(1.1); }
}
```

### Usage

| Animation | Duration | Used On                      |
|-----------|----------|------------------------------|
| fadeIn    | 0.25–0.3s | Screen transitions, steps   |
| slideUp   | 0.3s     | Mobile modal entry           |
| pulse     | 2s ∞     | Status icon (preparing)      |

### Transition Speeds

| Speed   | Value      | Usage                          |
|---------|-----------|--------------------------------|
| Fast    | 0.2s ease | Buttons, hover states          |
| Medium  | 0.25s ease| Step transitions               |
| Slow    | 0.3s ease | Modals, toggles                |
| X-slow  | 0.5s ease | Progress bar fill              |

### Common Hover Effects

- **Lift**: `transform: translateY(-1px)` + shadow increase
- **Scale up**: `transform: scale(1.05)` (add buttons)
- **Scale down**: `transform: scale(0.95)` (active press)
- **Color shift**: Background/border color change

---

## 8. State Styles

### Buttons

| State    | Style                                            |
|----------|--------------------------------------------------|
| Default  | Base colors                                      |
| Hover    | Darker color, `translateY(-1px)`, shadow          |
| Active   | `translateY(0)`, reduced shadow                   |
| Disabled | `background: #ccc`, `cursor: not-allowed`, no transforms |

### Inputs

| State       | Style                                           |
|-------------|--------------------------------------------------|
| Default     | `border: 2px solid var(--border)`                |
| Focus       | `border-color: var(--primary)` + `box-shadow: 0 0 0 3px rgba(106,27,154,0.1)` |
| Placeholder | `color: #BDBDBD`                                 |

### Toggle Options

| State    | Style                                            |
|----------|--------------------------------------------------|
| Inactive | Light bg, border, muted text                     |
| Hover    | `border-color: var(--primary-light)`              |
| Active   | Primary border, light cream bg, primary text, shadow |

### Cards

| State   | Style                                            |
|---------|--------------------------------------------------|
| Default | Subtle border, small shadow                      |
| Hover   | `translateY(-2px)`, stronger shadow, primary border |

### Unavailable Items

```css
.unavailable { opacity: 0.5; }
```

---

## 9. Icons

**No icon library** — uses emoji and text characters only.

### Emoji Icons

| Context       | Icon |
|--------------|------|
| Menu         | 🍽️  |
| Cart         | 🛒  |
| Dine-in      | 🍽️  |
| Takeout      | 🥡  |
| Cash         | 💵  |
| GCash/Mobile | 📱  |
| Cutlery      | 🍴  |
| Warning      | ⚠️  |
| Order Received | 📋 |
| Preparing    | 🍳  |
| Ready        | ✅  |
| Delivered    | 🍽️  |

### Text Characters

| Purpose | Character |
|---------|-----------|
| Back    | ←         |
| Add     | +         |
| Remove  | −         |
| Close   | ×         |

---

## 10. Page Layouts

### Tenant Page (`/`)

```
┌──────────────────────────────────┐
│  Header (Gradient)               │  ← Sticky
│  Logo + Title  |  Search Bar     │
├──────────────────────────────────┤
│  Category Tabs (scrollable)      │  ← Sticky
│  All | 🍕 Mains | 🍜 Soups | …  │
├──────────────────────────────────┤
│                                  │
│  Menu Grid (1→2→3 cols)          │
│  ┌────────┐ ┌────────┐          │
│  │Food Card│ │Food Card│          │
│  └────────┘ └────────┘          │
│                                  │
├──────────────────────────────────┤
│  Cart Bar (fixed bottom)         │  ← z-index: 20
│  🛒 3 items  |  ₱125  |  View → │
└──────────────────────────────────┘
```

### Cart / Checkout (Wizard)

```
┌──────────────────────────────────┐
│  ← Back  |  Your Order           │  ← Sticky
├──────────────────────────────────┤
│  ① Review ② Order Type ③ Details ④ Payment  │  ← Sticky
├──────────────────────────────────┤
│  (max-width: 600px, centered)    │
│                                  │
│  Step 1: Cart items + total      │
│  Step 2: Dine-in 🍽️ or Takeout 🥡 │
│  Step 3: Respondent details      │
│    Dine-in: table + name + notes │
│    Takeout: name + phone + notes │
│    Both: allergen ack, cutlery*  │
│  Step 4: Payment + Place Order   │
│                                  │
│  [← Back]  [Next →]             │
└──────────────────────────────────┘
```

### Kitchen Dashboard (`/staff`)

```
┌──────────────────────────────────┐
│  Kitchen Dashboard  |  5 active  │  ← Sticky
├──────────────────────────────────┤
│  Mobile Tabs (phone only)        │  ← Sticky
│  [New 3] [Preparing 2] [Ready 1]│
├──────────────────────────────────┤
│  3-Column Board (tablet+)        │
│  ┌─────────┬──────────┬────────┐ │
│  │  NEW    │PREPARING │ READY  │ │
│  │ Orders  │ Orders   │ Orders │ │
│  │ [Card]  │ [Card]   │ [Card] │ │
│  │ [Card]  │ [Card]   │        │ │
│  └─────────┴──────────┴────────┘ │
└──────────────────────────────────┘
```

### Admin Dashboard (`/admin`)

```
┌──────────────────────────────────┐
│  The Zitan  |  ● Open  | Logout │  ← Sticky
├──────────────────────────────────┤
│  [Orders] [Menu] [Analytics] …  │  ← Sticky tabs
├──────────────────────────────────┤
│  (max-width: 800–1200px, center) │
│                                  │
│  ORDERS: Filters + Grid          │
│  MENU: Categories + Items List   │
│  ANALYTICS: Stats Grid + Charts  │
│  SETTINGS: Toggle Controls       │
│                                  │
└──────────────────────────────────┘
```

---

## Design Principles Summary

1. **System fonts only** — no external font dependencies
2. **CSS variables** — easy global theming
3. **Flexbox + Grid** — modern responsive layouts
4. **Mobile-first** — bottom sheets, single columns, sticky nav
5. **Emoji icons** — no icon library needed
6. **Pill badges** — color-coded status, instant recognition
7. **Gradient headers** — brand identity across all pages
8. **Glass effects** — search bar, logout button (backdrop-filter)
9. **Generous padding** — reduces cognitive load, touch-friendly
10. **Minimal animation** — only essential feedback (lifts, fades, slides)
