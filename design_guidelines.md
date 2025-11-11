# Linkko Design Guidelines

## Design Approach

**Hybrid System Reference:** Combining Linear's modern typography and spatial design with Notion's approachable professionalism and Material Design's data visualization patterns. This creates a trustworthy B2B aesthetic that balances sophistication with usability.

**Core Principle:** Professional clarity with creative flair in the card editor. The platform dashboard prioritizes efficiency and data legibility, while the card creation/preview experience allows for more visual expression.

---

## Typography

**Font Stack:**
- **Primary:** Inter (via Google Fonts) - UI, body text, navigation
- **Display:** Cal Sans or Bricolage Grotesque - Hero sections, card editor headings
- **Monospace:** JetBrains Mono - Analytics data, URLs, technical info

**Hierarchy:**
- Hero/Display: 3xl-5xl (48px-64px), font-bold
- Page Headings: 2xl-3xl (30px-36px), font-semibold
- Section Titles: xl (24px), font-semibold
- Card/Component Titles: lg (20px), font-medium
- Body: base (16px), font-normal
- Caption/Meta: sm (14px), font-normal text-gray-600

---

## Layout System

**Spacing Primitives:** Use Tailwind units of **2, 3, 4, 6, 8, 12, 16** for consistent rhythm
- Component padding: p-4 to p-8
- Section spacing: gap-6 to gap-12
- Container margins: mx-4 to mx-8
- Vertical rhythm: space-y-6 to space-y-12

**Grid Structure:**
- Dashboard layout: Sidebar (256px fixed) + Main content (flex-1 max-w-7xl)
- Card grid: 3 columns desktop (grid-cols-3), 2 tablet (md:grid-cols-2), 1 mobile
- Analytics widgets: 4-column metric cards (grid-cols-4), 2 on tablet
- Form layouts: 2-column desktop (grid-cols-2), single mobile

**Container Max-widths:**
- Dashboard content: max-w-7xl
- Forms: max-w-3xl
- Card editor: max-w-6xl with side panel
- Text content: max-w-prose

---

## Component Library

### Navigation & Layout
- **Sidebar:** Fixed left, dark background with brand gradient accent, icon + label navigation, collapsible groups for modules (Insights, Meu Linkko, Marketing, etc.)
- **Header:** Sticky top, workspace selector dropdown, language switcher, user profile menu, search bar (global)
- **Breadcrumbs:** Show navigation path with chevron separators
- **Mobile Nav:** Bottom sheet drawer with full navigation tree

### Core UI Elements
- **Buttons:** Rounded-lg, height h-10 to h-12, px-4 to px-6, clear visual hierarchy (primary solid, secondary outline, tertiary ghost)
- **Cards:** Rounded-xl, border with subtle shadow, p-6, hover lift effect (scale-[1.02])
- **Input Fields:** Rounded-lg, h-11, border with focus ring, floating labels for forms
- **Dropdowns:** Rounded-lg menu with subtle shadow, grouped sections with dividers
- **Modals/Dialogs:** Centered overlay, max-w-2xl, rounded-2xl, backdrop blur

### Data Display
- **Stats Cards:** Grid layout, large numbers (text-3xl font-bold), trend indicators with icons, percentage changes with colors
- **Analytics Charts:** Using Recharts - area charts for trends, bar charts for comparisons, donut charts for distributions
- **Tables:** Striped rows, sticky headers, sortable columns, row hover states, action menus
- **Lead Cards:** Compact card layout with avatar, name, email, AI score badge, status indicator, quick actions

### Digital Card Components
- **Template Selector:** Large preview tiles (grid-cols-3), category filters, search, featured badge
- **Card Editor:** Split view - left panel (controls), center (live preview at 375px mobile width), right panel (component library)
- **Live Preview:** Phone frame mockup, real-time updates, device rotation toggle
- **Component Panel:** Draggable blocks (contact info, social links, media, custom sections)

### Forms & Input
- **Multi-step Forms:** Progress indicator at top, section grouping, validation inline
- **Rich Text Editor:** Toolbar with formatting options, markdown support
- **File Upload:** Drag-drop zone, preview thumbnails, progress bars
- **Toggle/Switch:** iOS-style toggle for settings

---

## Animations

**Strategic Use Only:**
- Page transitions: Subtle fade-in (150ms)
- Modal appear: Scale from 95% to 100% (200ms)
- Card hover: Lift effect with shadow enhancement
- Button press: Scale 98% on active
- Notification toasts: Slide in from top-right
- **Avoid:** Excessive scroll animations, parallax effects, decorative motion

---

## Images

**Dashboard/Admin Areas:**
- Empty state illustrations (no photos, simple vector graphics)
- User avatars (circular, 40px to 64px)
- Company logos (contained in squares, max 120px)

**Marketing/Public Pages:**
- Hero section: Large professional image showing business professionals networking or using digital cards (1920x1080, overlay with gradient for text legibility)
- Feature showcases: Product screenshots with subtle device frames
- Testimonials: Professional headshots (circular, 80px)

**Card Editor:**
- Template previews: High-quality mockups of finished cards
- Background options: Abstract patterns, gradients, solid colors (no photos in templates by default)

---

## Key Screens Layout

### Dashboard (Insights)
- 4-column metric cards (Views, Leads, Conversion Rate, Active Cards)
- 2-column layout: Left (activity feed), Right (performance chart)
- Quick actions floating button bottom-right

### Meu Linkko (My Cards)
- Header with "Create New Card" button
- Grid of card previews (3 cols), each with edit/view/share actions
- Filter/sort toolbar
- Empty state: Large CTA to create first card

### Lead Management
- Filter sidebar (status, date range, score)
- Table view with columns: Name, Company, Score, Source Card, Date, Actions
- Bulk action toolbar appears on selection
- Lead detail modal with AI qualification insights

### Card Editor
- Three-panel layout: Controls (25%), Preview (50%), Components (25%)
- Top toolbar: Template selector, Save, Publish, Preview URL
- Live preview updates as user edits
- Responsive preview toggle (mobile/tablet/desktop views)

### Analytics
- Date range selector top-right
- KPI summary cards (4 across)
- Interactive charts: Timeline (area), Top Cards (bar), Geography (map/list), Device breakdown (donut)
- Exportable data tables below charts

---

## Multi-language Considerations

- Allow adequate space for text expansion (Spanish/Portuguese ~30% longer than English)
- Use flexible layouts, avoid fixed-width text containers
- Language switcher in top-right header (flag icons + dropdown)
- RTL support not required (PT/EN/ES all LTR)

---

## Accessibility

- Minimum touch target: 44x44px for all interactive elements
- Color contrast: WCAG AA minimum (4.5:1 for text)
- Keyboard navigation: Focus rings visible on all interactive elements
- Screen reader labels: aria-labels on icon-only buttons
- Form validation: Clear error messages below fields with icons