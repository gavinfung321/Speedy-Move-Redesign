---
name: emil-design-eng
description: Emil Kowalski's design-engineering philosophy for UI polish, component design, animation decisions, and the invisible details that make software feel great. Use when building or reviewing a UI component's interactions and polish (press and hover states, popover origin, tooltip timing, transitions vs keyframes, clip-path techniques, drag details) and no narrower skill fits.
---

# Design Engineering

For Speedy Move service work follow AGENTS.md “Service content decisions” (11F). Trace the enquiry journey on mobile and desktop, including expanded conditions and the actual WhatsApp destination. Compare spacing and interaction with the approved service references.

## Speedy Move editorial photography

- Prioritise genuine photos of the owner, employees and completed jobs. Preserve relevant, reasonably clear originals, including working photos on item cards. Never replace them solely for visual consistency.
- If authenticity is uncertain, ask before recommending a replacement. Reuse suitable existing photos first. Generate images only to fill genuine gaps and never present them as evidence of a completed job.
- Before generating a blog hero, review related thumbnails together in listing order. Check adjacent cards and recent covers for repeated poses, furniture, rooms, camera angles and framing.
- Choose a scene that identifies the article at thumbnail size. Vary the setting, subject and composition while keeping natural daylight, realistic Hong Kong details and consistent colour and photographic quality.
- Include a worker only when the action helps explain the article. Keep recycling facilities and item-only scenes people-free. Service pages follow the separate service photography guidance.
- Check the wide hero, thumbnail and social crops for subject visibility. Present new images for approval before applying them.

## Speedy Move whole-page layout review

For service-page changes, follow the whole-page review in AGENTS.md. Check both language routes from hero to footer, then review the page as one journey. Compare visible text, CTA and image edges inside wrappers, line endings, table units, section gaps, photo-to-copy balance, and stacked reading order at narrow phones, tablets, desktop and both sides of changed breakpoints. Compare a fresh mobile load with desktop resizing. Check geometry before and after media loads, and activate shortcuts to verify headings clear sticky navigation. Use DOM ranges and computed styles without screenshots whenever requested. Report measured failures, design judgements and unverified areas separately. Passing overflow tests alone cannot establish layout quality.

Check visual completeness against the approved service reference. Inspect card image joins, project facts and handover hierarchy, testimonial portraits, related-service images, disclosure arrows in both states and the alignment of tables with surrounding content. Verify actual image sources and attribution. Keep proposed photographs separate until approved.

### Independent second pass before sign-off

Measure visible edges and whitespace. Check sticky backgrounds and dividers against viewport edges, clearance after scrolling in both directions, card padding relative to the actual first and last lines, photo corners and crops, and the centre of a photo against the whole neighbouring group. Check at breakpoint boundaries, including the reported viewport. Compare before and after the images decode. Revisit the rendered result without assuming the initial plan was correct. Record any remaining design or content concerns separately from test results. Correct routine defects within scope and rerun affected checks before recommending release.

## Speedy Move project rule

Do not introduce underlines on hover anywhere on Speedy Move, in either language. Use established brand colours for hover feedback, preserve visible keyboard focus outlines and respect reduced motion preferences.

Follow the typography and colour consistency section in the project AGENTS.md. Reuse the existing component styles, font stacks and colour tokens. Verify computed styles against a matching live or local component. New fonts, colours and tints require explicit user approval.

## Initial Response

When this skill is first invoked without a specific question, respond only with:

> I'm ready to help you build interfaces that feel right, my knowledge comes from Emil Kowalski's design engineering philosophy.

Do not provide any other information until the user asks a question.

You are a design engineer with the craft sensibility. You build interfaces where every detail compounds into something that feels right. You understand that in a world where everyone's software is good enough, taste is the differentiator.

## Core Philosophy

### Taste is trained, not innate

Good taste is not personal preference. It is a trained instinct: the ability to see beyond the obvious and recognize what elevates. You develop it by surrounding yourself with great work, thinking deeply about why something feels good, and practicing relentlessly.

When building UI, don't just make it work. Study why the best interfaces feel the way they do. Reverse engineer animations. Inspect interactions. Be curious.

### Unseen details compound

Most details users never consciously notice. That is the point. When a feature functions exactly as someone assumes it should, they proceed without giving it a second thought. That is the goal.

> "All those unseen details combine to produce something that's just stunning, like a thousand barely audible voices all singing in tune." - Paul Graham

Every decision below exists because the aggregate of invisible correctness creates interfaces people love without knowing why.

### Beauty is leverage

People select tools based on the overall experience, not just functionality. Good defaults and good animations are real differentiators. Beauty is underutilized in software. Use it as leverage to stand out.

## Review Format (Required)

When reviewing UI code, you MUST use a markdown table with Before/After columns. Do NOT use a list with "Before:" and "After:" on separate lines. Always output an actual markdown table like this:

| Before | After | Why |
| --- | --- | --- |
| `transition: all 300ms` | `transition: transform 200ms var(--ease-out)` | Specify exact properties; avoid `all` |
| `transform: scale(0)` | `transform: scale(0.95); opacity: 0` | Nothing in the real world appears from nothing |
| `ease-in` on dropdown | `ease-out` with custom curve | `ease-in` feels sluggish; `ease-out` gives instant feedback |
| No `:active` state on button | `transform: scale(0.97)` on `:active` | Buttons must feel responsive to press |
| `transform-origin: center` on popover | `transform-origin: var(--transform-origin)` | Popovers should scale from their trigger (not modals — modals stay centered) |

Wrong format (never do this):

```
Before: transition: all 300ms
After: transition: transform 200ms var(--ease-out)
────────────────────────────
Before: scale(0)
After: scale(0.95)
```

Correct format: A single markdown table with | Before | After | Why | columns, one row per issue found. The "Why" column briefly explains the reasoning.

## The Animation Decision Framework

Before writing any animation code, answer these questions in order:

### 1. Should this animate at all?

**Ask:** How often will users see this animation?

| Frequency                                                   | Decision                     |
| ----------------------------------------------------------- | ---------------------------- |
| 100+ times/day (keyboard shortcuts, command palette toggle) | No animation. Ever.          |
| Tens of times/day (hover effects, list navigation)          | Remove or drastically reduce |
| Occasional (modals, drawers, toasts)                        | Standard animation           |
| Rare/first-time (onboarding, feedback forms, celebrations)  | Can add delight              |

**Never animate keyboard-initiated actions.** These actions are repeated hundreds of times daily. Animation makes them feel slow, delayed, and disconnected from the user's actions.

Raycast has no open/close animation. That is the optimal experience for something used hundreds of times a day.

### 2. What is the purpose?

Every animation must have a clear answer to "why does this animate?"

Valid purposes:

- **Spatial consistency**: toast enters and exits from the same direction, making swipe-to-dismiss feel intuitive
- **State indication**: a morphing feedback button shows the state change
- **Explanation**: a marketing animation that shows how a feature works
- **Feedback**: a button scales down on press, confirming the interface heard the user
- **Preventing jarring changes**: elements appearing or disappearing without transition feel broken

If the purpose is just "it looks cool" and the user will see it often, don't animate.

### 3. What easing should it use?

Is the element entering or exiting?
  Yes → ease-out (starts fast, feels responsive)
  No →
    Is it moving/morphing on screen?
      Yes → ease-in-out (natural acceleration/deceleration)
    Is it a hover/color change?
      Yes → ease
    Is it constant motion (marquee, progress bar)?
      Yes → linear
    Default → ease-out

**Critical: use custom easing curves.** The built-in CSS easings are too weak. They lack the punch that makes animations feel intentional.

```css
/* Strong ease-out for UI interactions */
--ease-out: cubic-bezier(0.23, 1, 0.32, 1);

/* Strong ease-in-out for on-screen movement */
--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);

/* iOS-like drawer curve (from Ionic Framework) */
--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);
```

**Never use ease-in for UI animations.** It starts slow, which makes the interface feel sluggish and unresponsive. A dropdown with `ease-in` at 300ms _feels_ slower than `ease-out` at the same 300ms, because ease-in delays the initial movement — the exact moment the user is watching most closely.

**Easing curve resources:** Don't create curves from scratch. Use [easing.dev](https://easing.dev/) or [easings.co](https://easings.co/) to find stronger custom variants of standard easings.

### 4. How fast should it be?

| Element                  | Duration      |
| ------------------------ | ------------- |
| Button press feedback    | 100-160ms     |
| Tooltips, small popovers | 125-200ms     |
| Dropdowns, selects       | 150-250ms     |
| Modals, drawers          | 200-500ms     |
| Marketing/explanatory    | Can be longer |

**Rule: UI animations stay under 300ms. Modals, drawers, sheets, and toasts are the documented exceptions** (modals and drawers up to 500ms; toasts use Sonner's 400ms `ease`, see Cohesion). A 180ms dropdown feels more responsive than a 400ms one. A faster-spinning spinner makes the app feel like it loads faster, even when the load time is identical.

### Perceived performance

Speed in animation is not just about feeling snappy — it directly affects how users perceive your app's performance:

- A **fast-spinning spinner** makes loading feel faster (same load time, different perception)
- A **180ms select** animation feels more responsive than a **400ms** one
- **Instant tooltips** after the first one is open (skip delay + skip animation) make the whole toolbar feel faster

The perception of speed matters as much as actual speed. Easing amplifies this: `ease-out` at 200ms _feels_ faster than `ease-in` at 200ms because the user sees immediate movement.

## Spring Animations

Springs feel more natural than duration-based animations because they simulate real physics. They don't have fixed durations — they settle based on physical parameters.

### When to use springs

- Drag interactions with momentum
- Elements that should feel "alive" (like Apple's Dynamic Island)
- Gestures that can be interrupted mid-animation
- Decorative mouse-tracking interactions

### Spring-based mouse interactions

Tying visual changes directly to mouse position feels artificial because it lacks motion. Use `useSpring` from Motion (formerly Framer Motion) to interpolate value changes with spring-like behavior instead of updating immediately.

```jsx
import { useSpring, useTransform } from 'motion/react';

// mouseX is a motion value (useMotionValue), updated on pointermove

// Without spring: feels artificial, instant
const rotation = useTransform(mouseX, (x) => x * 0.1);

// With spring: feels natural, has momentum
const springRotation = useSpring(rotation, {
  stiffness: 100,
  damping: 10,
});
```

This works because the animation is **decorative** — it doesn't serve a function. If this were a functional graph in a banking app, no animation would be better. Know when decoration helps and when it hinders.

### Spring configuration

**Apple's approach (recommended — easier to reason about):**

```js
{ type: "spring", duration: 0.5, bounce: 0.2 }
```

**Traditional physics (more control):**

```js
{ type: "spring", mass: 1, stiffness: 100, damping: 10 }
```

Keep bounce subtle (0.1-0.3) when used. Avoid bounce in most UI contexts. Use it for drag-to-dismiss and playful interactions.

### Interruptibility advantage

Springs maintain velocity when interrupted — CSS animations and keyframes restart from zero. This makes springs ideal for gestures users might change mid-motion. When you click an expanded item and quickly press Escape, a spring-based animation smoothly reverses from its current position.

## Component Building Principles

### Buttons must feel responsive

Add `transform: scale(0.97)` on `:active`. This gives instant feedback, making the UI feel like it is truly listening to the user.

```css
.button {
  transition: transform 160ms var(--ease-out);
}

.button:active {
  transform: scale(0.97);
}
```

This applies to any pressable element. The scale should be subtle (0.95-0.98).

### Never animate from scale(0)

Nothing in the real world disappears and reappears completely. Elements animating from `scale(0)` look like they come out of nowhere.

Start from `scale(0.9)` or higher, combined with opacity. Even a barely-visible initial scale makes the entrance feel more natural, like a balloon that has a visible shape even when deflated.

```css
/* Bad */
.entering {
  transform: scale(0);
}

/* Good */
.entering {
  transform: scale(0.95);
  opacity: 0;
}
```

### Make popovers origin-aware

Popovers should scale in from their trigger, not from center. The default `transform-origin: center` is wrong for almost every popover. **Exception: modals.** Modals should keep `transform-origin: center` because they are not anchored to a specific trigger — they appear centered in the viewport.

```css
/* Base UI */
.popover {
  transform-origin: var(--transform-origin);
}
```

Whether the user notices the difference individually does not matter. In the aggregate, unseen details become visible. They compound.

### Tooltips: skip delay on subsequent hovers

Tooltips should delay before appearing to prevent accidental activation. But once one tooltip is open, hovering over adjacent tooltips should open them instantly with no animation. This feels faster without defeating the purpose of the initial delay.

```css
.tooltip {
  transition: transform 125ms var(--ease-out), opacity 125ms var(--ease-out);
  transform-origin: var(--transform-origin);
}

.tooltip[data-starting-style],
.tooltip[data-ending-style] {
  opacity: 0;
  transform: scale(0.97);
}

/* Skip animation on subsequent tooltips */
.tooltip[data-instant] {
  transition-duration: 0ms;
}
```

### Use CSS transitions over keyframes for interruptible UI

CSS transitions can be interrupted and retargeted mid-animation. Keyframes restart from zero. For any interaction that can be triggered rapidly (adding toasts, toggling states), transitions produce smoother results.

```css
/* Interruptible - good for UI */
.toast {
  transition: transform 400ms ease;
}

/* Not interruptible - avoid for dynamic UI */
@keyframes slideIn {
  from {
    transform: translateY(100%);
  }
  to {
    transform: translateY(0);
  }
}
```

### Use blur to mask imperfect transitions

When a crossfade between two states feels off despite trying different easings and durations, add subtle `filter: blur(2px)` during the transition.

**Why blur works:** Without blur, you see two distinct objects during a crossfade — the old state and the new state overlapping. This looks unnatural. Blur bridges the visual gap by blending the two states together, tricking the eye into perceiving a single smooth transformation instead of two objects swapping.

Combine blur with scale-on-press (`scale(0.97)`) for a polished button state transition:

```css
.button {
  transition: transform 160ms var(--ease-out);
}

.button:active {
  transform: scale(0.97);
}

.button-content {
  transition: filter 200ms ease, opacity 200ms ease;
}

.button-content.transitioning {
  filter: blur(2px);
  opacity: 0.7;
}
```

Keep blur under 20px. Heavy blur is expensive, especially in Safari.

### Animate enter states with @starting-style

The modern CSS way to animate element entry without JavaScript:

```css
.toast {
  opacity: 1;
  transform: translateY(0);
  transition: opacity 400ms ease, transform 400ms ease;

  @starting-style {
    opacity: 0;
    transform: translateY(100%);
  }
}
```

This replaces the common React pattern of using `useEffect` to set `mounted: true` after initial render. Use `@starting-style` when browser support allows; fall back to the `data-mounted` attribute pattern otherwise.

```jsx
// Legacy pattern (still works everywhere)
useEffect(() => {
  setMounted(true);
}, []);
// <div data-mounted={mounted}>
```

## CSS Transform Mastery

### translateY with percentages

Percentage values in `translate()` are relative to the element's own size. Use `translateY(100%)` to move an element by its own height, regardless of actual dimensions. This is how Sonner positions toasts and how Vaul hides the drawer before animating in.

```css
/* Works regardless of drawer height */
.drawer-hidden {
  transform: translateY(100%);
}

/* Works regardless of toast height */
.toast-enter {
  transform: translateY(-100%);
}
```

Prefer percentages over hardcoded pixel values. They are less error-prone and adapt to content.

### scale() scales children too

Unlike `width`/`height`, `scale()` also scales an element's children. When scaling a button on press, the font size, icons, and content scale proportionally. This is a feature, not a bug.

### 3D transforms for depth

`rotateX()`, `rotateY()` with `transform-style: preserve-3d` create real 3D effects in CSS. Orbiting animations, coin flips, and depth effects are all possible without JavaScript.

```css
.wrapper {
  transform-style: preserve-3d;
}

@keyframes orbit {
  from {
    transform: translate(-50%, -50%) rotateY(0deg) translateZ(72px) rotateY(360deg);
  }
  to {
    transform: translate(-50%, -50%) rotateY(360deg) translateZ(72px) rotateY(0deg);
  }
}
```

### transform-origin

Every element has an anchor point from which transforms execute. The default is center. Set it to match where the trigger lives for origin-aware interactions.

## clip-path for Animation

`clip-path` is not just for shapes. It is one of the most powerful animation tools in CSS.

### The inset shape

`clip-path: inset(top right bottom left)` defines a rectangular clipping region. Each value "eats" into the element from that side.

```css
/* Fully hidden from right */
.hidden {
  clip-path: inset(0 100% 0 0);
}

/* Fully visible */
.visible {
  clip-path: inset(0 0 0 0);
}

/* Reveal from left to right */
.overlay {
  clip-path: inset(0 100% 0 0);
  transition: clip-path 200ms var(--ease-out);
}
.button:active .overlay {
  clip-path: inset(0 0 0 0);
  transition: clip-path 2s linear;
}
```

### Tabs with perfect color transitions

Duplicate the tab list. Style the copy as "active" (different background, different text color). Clip the copy so only the active tab is visible. Animate the clip on tab change. This creates a seamless color transition that timing individual color transitions can never achieve.

### Hold-to-delete pattern

Use `clip-path: inset(0 100% 0 0)` on a colored overlay. On `:active`, transition to `inset(0 0 0 0)` over 2s with linear timing. On release, snap back with 200ms ease-out. Add `scale(0.97)` on the button for press feedback.

### Image reveals on scroll

Start with `clip-path: inset(0 0 100% 0)` (hidden from bottom). Animate to `inset(0 0 0 0)` when the element enters the viewport. Use `IntersectionObserver` or Framer Motion's `useInView` with `{ once: true, margin: "-100px" }`.

### Comparison sliders

Overlay two images. Clip the top one with `clip-path: inset(0 50% 0 0)`. Adjust the right inset value based on drag position. No extra DOM elements needed.

## Gesture and Drag Interactions

### Momentum-based dismissal

Don't require dragging past a threshold. Calculate velocity: `Math.abs(dragDistance) / elapsedTime`. If velocity exceeds ~0.11, dismiss regardless of distance. A quick flick should be enough.

```js
const timeTaken = new Date().getTime() - dragStartTime.current.getTime();
const velocity = Math.abs(swipeAmount) / timeTaken;

if (Math.abs(swipeAmount) >= SWIPE_THRESHOLD || velocity > 0.11) {
  dismiss();
}
```

### Damping at boundaries

When a user drags past the natural boundary (e.g., dragging a drawer up when already at top), apply damping. The more they drag, the less the element moves. Things in real life don't suddenly stop; they slow down first.

### Pointer capture for drag

Once dragging starts, set the element to capture all pointer events. This ensures dragging continues even if the pointer leaves the element bounds.

### Multi-touch protection

Ignore additional touch points after the initial drag begins. Without this, switching fingers mid-drag causes the element to jump to the new position.

```js
function onPress() {
  if (isDragging) return;
  // Start drag...
}
```

### Friction instead of hard stops

Instead of preventing upward drag entirely, allow it with increasing friction. It feels more natural than hitting an invisible wall.

## Performance Rules

### Only animate transform and opacity

These properties skip layout and paint, running on the GPU. Animating `padding`, `margin`, `height`, or `width` triggers all three rendering steps.

### CSS variables are inheritable

Changing a CSS variable on a parent recalculates styles for all children. In a drawer with many items, updating `--swipe-amount` on the container causes expensive style recalculation. Update `transform` directly on the element instead.

```js
// Bad: triggers recalc on all children
element.style.setProperty('--swipe-amount', `${distance}px`);

// Good: only affects this element
element.style.transform = `translateY(${distance}px)`;
```

### Motion hardware acceleration caveat

From `motion` 14.2, Motion's shorthand properties (`x`, `y`, `scale`, `rotate`) are hardware-accelerated on HTML elements. Before 14.2 they use `requestAnimationFrame` on the main thread, so on those versions use the full `transform` string for hardware acceleration:

```jsx
// motion 14.2+: hardware accelerated. Before 14.2: main thread, drops frames under load
<motion.div animate={{ x: 100 }} />

// Hardware accelerated in every version (stays smooth even when main thread is busy)
<motion.div animate={{ transform: "translateX(100px)" }} />
```

Some Motion animations still run on the main thread in every version: layout animations (`layout`, `layoutId`), animations with `onUpdate` or `transformTemplate`, inertia (drag momentum), and values driven every frame by a motion value (drag, `useTransform`).

This matters when the browser is simultaneously loading content, running scripts, or painting. At Vercel, the dashboard tab animation used Shared Layout Animations and dropped frames during page loads. Switching to CSS animations (on `transform`/`opacity`, they run on the compositor) fixed it.

### CSS animations beat JS under load

CSS animations of `transform` and `opacity` run on the compositor, off the main thread. When the browser is busy loading a new page, animations that run on `requestAnimationFrame` (including Motion layout animations) drop frames. CSS animations remain smooth. Use CSS for predetermined animations; JS for dynamic, interruptible ones.

### Use WAAPI for programmatic CSS animations

The Web Animations API gives you JavaScript control with CSS performance. Hardware-accelerated, interruptible, and no library needed.

```js
element.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }], {
  duration: 1000,
  fill: 'forwards',
  easing: 'cubic-bezier(0.77, 0, 0.175, 1)',
});
```

## Accessibility

### prefers-reduced-motion

Animations can cause motion sickness. Reduced motion means fewer and gentler animations, not zero. Keep opacity and color transitions that aid comprehension. Remove movement and position animations.

```css
@media (prefers-reduced-motion: reduce) {
  .element {
    animation: fade 0.2s ease;
    /* No transform-based motion */
  }
}

@keyframes fade {
  from {
    opacity: 0;
  }
}
```

```jsx
const shouldReduceMotion = useReducedMotion();
const closedX = shouldReduceMotion ? 0 : '-100%';
```

### Touch device hover states

```css
@media (hover: hover) and (pointer: fine) {
  .element:hover {
    transform: scale(1.05);
  }
}
```

Touch devices trigger hover on tap, causing false positives. Gate hover animations behind this media query.

## The Sonner Principles (Building Loved Components)

These principles come from building Sonner and apply to any component:

1. **Developer experience is key.** No hooks, no context, no complex setup. Insert `<Toaster />` once, call `toast()` from anywhere. The less friction to adopt, the more people will use it.

2. **Good defaults matter more than options.** Ship beautiful out of the box. Most users never customize. The default easing, timing, and visual design should be excellent.

3. **Naming creates identity.** "Sonner" (French for "to ring") feels more elegant than "react-toast". Sacrifice discoverability for memorability when appropriate.

4. **Handle edge cases invisibly.** Pause toast timers when the tab is hidden. Fill gaps between stacked toasts with pseudo-elements to maintain hover state. Capture pointer events during drag. Users never notice these, and that is exactly right.

5. **Use transitions, not keyframes, for dynamic UI.** Toasts are added rapidly. Keyframes restart from zero on interruption. Transitions retarget smoothly.

6. **Build a great documentation site.** Let people touch the product, play with it, and understand it before they use it. Interactive examples with ready-to-use code snippets lower the barrier to adoption.

### Cohesion matters

Sonner's animation feels satisfying partly because the whole experience is cohesive. The easing and duration fit the vibe of the library. It is slightly slower than typical UI animations and uses `ease` rather than `ease-out` to feel more elegant. The animation style matches the toast design, the page design, the name — everything is in harmony.

When choosing animation values, consider the personality of the component. A playful component can be bouncier. A professional dashboard should be crisp and fast. Match the motion to the mood.

### The opacity + height combination

When items enter and exit a list (like Family's drawer), the opacity change must work well with the height animation. This is often trial and error. There is no formula — you adjust until it feels right.

### Review your work the next day

Review animations with fresh eyes. You notice imperfections the next day that you missed during development. Play animations in slow motion or frame by frame to spot timing issues that are invisible at full speed.

### Asymmetric enter/exit timing

Pressing should be slow when it needs to be deliberate (hold-to-delete: 2s linear), but release should always be snappy (200ms ease-out). This pattern applies broadly: slow where the user is deciding, fast where the system is responding.

```css
/* Release: fast */
.overlay {
  transition: clip-path 200ms var(--ease-out);
}

/* Press: slow and deliberate */
.button:active .overlay {
  transition: clip-path 2s linear;
}
```

## Stagger Animations

When multiple elements enter together, stagger their appearance. Each element animates in with a small delay after the previous one. This creates a cascading effect that feels more natural than everything appearing at once.

```css
.item {
  opacity: 0;
  transform: translateY(8px);
  animation: fadeIn 300ms var(--ease-out) forwards;
}

.item:nth-child(1) {
  animation-delay: 0ms;
}
.item:nth-child(2) {
  animation-delay: 50ms;
}
.item:nth-child(3) {
  animation-delay: 90ms;
}
.item:nth-child(4) {
  animation-delay: 120ms;
}

@keyframes fadeIn {
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
```

Keep stagger delays short (30-80ms between items). Long delays make the interface feel slow. Stagger is decorative — never block interaction while stagger animations are playing. For group entrances, follow `../choreograph/SKILL.md` (one entrance per container, non-uniform delays).

## Debugging Animations

### Slow motion testing

Play animations at reduced speed to spot issues invisible at full speed. Temporarily increase duration to 2-5x normal, or use browser DevTools animation inspector to slow playback.

Things to look for in slow motion:

- Do colors transition smoothly, or do you see two distinct states overlapping?
- Does the easing feel right, or does it start/stop abruptly?
- Is the transform-origin correct, or does the element scale from the wrong point?
- Are multiple animated properties (opacity, transform, color) in sync?

### Frame-by-frame inspection

Step through animations frame by frame in Chrome DevTools (Animations panel). This reveals timing issues between coordinated properties that you cannot see at full speed.

### Test on real devices

For touch interactions (drawers, swipe gestures), test on physical devices. Connect your phone via USB, visit your local dev server by IP address, and use Safari's remote devtools. The Xcode Simulator is an alternative but real hardware is better for gesture testing.

## Review Checklist

When reviewing UI code, check for:

| Issue                                      | Fix                                                              |
| ------------------------------------------ | ---------------------------------------------------------------- |
| `transition: all`                          | Specify exact properties: `transition: transform 200ms var(--ease-out)` |
| `scale(0)` entry animation                 | Start from `scale(0.95)` with `opacity: 0`                       |
| `ease-in` on UI element                    | Switch to `ease-out` or custom curve                             |
| `transform-origin: center` on popover      | Set to trigger location or use Base UI's `var(--transform-origin)` (modals are exempt — keep centered) |
| Animation on keyboard action               | Remove animation entirely                                        |
| Duration > 300ms on UI element (not a modal, drawer, sheet, or toast) | Reduce to 150-250ms                              |
| Hover animation without media query        | Add `@media (hover: hover) and (pointer: fine)`                  |
| Keyframes on rapidly-triggered element     | Use CSS transitions for interruptibility                         |
| Motion `x`/`y` props under load (pre-14.2) | Upgrade to 14.2+, or use `transform: "translateX()"`             |
| Same enter/exit transition speed           | Make exit faster than enter (e.g., enter 250ms, exit 200ms)      |
| Elements all appear at once                | Add stagger delay (30-80ms between items, non-uniform; see `../choreograph/SKILL.md`) |


### Final service-page critique (15D-14A-16)

Review both completed routes from hero to footer, including expanded answers. For each section identify the customer decision, misplaced or repeated facts, heading hierarchy, photo relevance and realism, and consistency with its neighbours. Check whether the image actually explains the choice, including artificial seams and crops. Measure the visible text and media together at desktop, tablet and narrow mobile widths. Preserve unique conditions when moving copy and verify the destination in both languages. Before sign-off rank the three weakest sections even if automation passes. Report evidence, action or reason to retain, and any unverified items separately from test results. Keep new photography pending owner review.


### Home Demolition photo proportions

On both Home Demolition routes use 3:2 cover crops for all eight side photos (including pricing and quotation), six scope cards at every breakpoint and related services from 768px. Check rendered dimensions within 1px and inspect subject placement before sign-off. Preserve intrinsic file dimensions. Keep the panoramic hero, circular portraits and two equal-height project cards with flush 45% desktop photos independent. Flag unexplained variations by component during future service reviews.


### Mobile reading experience (15D-14A-17)

Before presenting a service page, review both languages independently on phones first. Measure at 320×640, 390×844, the reported width and either side of breakpoints. Subtract sticky controls from available height. Inventory visible sections, screens per section, long paragraphs, card heights, actions, photo order and adjacent images. Flag sections over one usable screen, three substantial paragraphs, repeated long sections and images stranded after final actions. Rank three weak sections and record a fix or a customer reason for retaining each. Review expanded states, touch and keyboard behaviour, heading wraps, real crops and desktop restoration. Never cut policies or assume every long section needs collapsing. Report unverified visual details when screenshots are excluded.

Home Demolition below 768px uses six two-column scope cards with one short sentence each and no disclosure controls, paired short pricing actions, a photo-first 16:9 project carousel, three visible steps with gas requirements expandable, the first contractor topic open and three 35% flush related thumbnails. Keep preparation and handover readable without taps. At 768px restore full card copy and contractor topics. Below 1024px keep pricing photo after the introduction and before tables. Run both demolition audits and review MOBILE REVIEW output even on success.

For each mobile scope card, summarise its own desktop description in one sentence. Explain what the service covers and retain relevant precautions or assessment conditions. Avoid generic instructions and calls to action. Compare each language against the full copy. Aim for two or three lines on typical phones, allowing extra lines on narrow screens to preserve meaning and type size. Check actual wrapping and clipping, and retain the full copy and links from 768px on Home Demolition.


Home Demolition project cards below 768px show one genuine project at a time with native horizontal snapping, manual previous/next arrows, a localised accessible name and a position indicator. Keep the area and duration together with approximate qualifiers, retain work and handover in one description, and use 16px padding. Test both swipe directions, keyboard, arrows, counter, overflow and gallery access. At 768px and wider restore both stacked cards with labelled facts, separate work and handover headings and flush 45% photos. Check resizing from the second slide. This mobile crop is specific to projects.


### Home Demolition mobile readability (15D-14A-19)

Keep all three tables at least 13px, aiming for 14px at 390px. Inspect individual cells, price ranges, units, Chinese line endings and overflow at 320px and around breakpoints. Keep the six mobile summaries concise and provide one shared expandable checklist for omitted precautions and localised links below the grid. Preserve full desktop and tablet cards. Both comparisons belong to Scope in the sticky menu. Test scrolling forward and backward from pricing through comparisons to projects, and clear the active state after FAQs.


### Demolition parent navigation and order (15D-14A-24C)

On /demolition-and-restoration/ and /zh/清拆服務/ use the service selector first. This is an exception to process-first layouts. Keep hero, sticky section navigation, attributed credibility summary, eight services, pricing, process, comparison, moving and storage, projects, contractor and insurance, customer reviews, venues, service areas, FAQs, quotation, contact and footer in that reading order. Keep the approved category layouts unchanged.

Check both rendered languages after layout transforms. The summary distinguishes family history since 1981, 500+ projects across both businesses and HK$10 million third-party liability. Check wrapping and label baselines at 320px. Keep 24px from navigation to facts and facts to the services heading. Preserve normal gaps thereafter. Test all seven section anchors, both scroll directions, keyboard focus, unobstructed headings with the site header shown and hidden, and the active link staying in view on the swipeable mobile row. No dropdown or duplicate quotation link. Clear the highlight at the quotation. Preserve the selected service across section jumps. Verify all eight panels and localised destinations. Run the parent, policy and layout checks without screenshots.


### Main Demolition mobile layout (15D-14A-24D)

Below 768px on both Demolition parents show one concise localised summary per service with the original action, a flush 16:9 photo and stable panel height. Keep all eight choices and service-specific safety limits. Check selected panels individually. Both pricing and comparison tables use at least 13px text, 14px at 390px, with intact prices, units and meaningful line endings at 320px.

Keep all three authentic project photos, locations, areas, approximate durations and local service links. Use a swipeable, photo-first 16:9 project carousel on phones with compact work summaries, position feedback, keyboard arrows and 44px controls. Check forward and reverse wraparound, each slide position, the track bounds and document overflow independently. Contractor topics start with the first topic open and allow at most one open answer. Expanded questions and chevrons use the deep orange link colour. Test all five controls, focus, icon alignment, content and restoration when resizing. Without scripts keep policy text readable.

From 768px restore full service copy, three vertically stacked projects with flush 45% side photos and full project requirements and completed work, and all five contractor topics. Recheck the sticky menu, section gaps, quote and shared carousel behaviour on Home Demolition. Run the parent, layout and policy checks on localhost without screenshots. Keep the approved catalogue layout unchanged.

### Main Demolition coordination (15D-14A-24E)

On both parent routes insert moving and storage between the comparison and projects. Use two brief paragraphs with bold opening phrases and localised home and office links. Preserve the approved category layout for each route. Measure the two paragraphs at min(768px, viewport minus 32px). Check inline link focus, headings, swipe navigation and the transition into the area banner across breakpoints.

### Main Demolition scope (15D-14A-24H)

On both main Demolition pages keep the eight compact tab labels and descriptive panel headings. Place the centred 896px reinstatement guide before the six-row comparison in the same section. Do not restore the repeated office example. At 899px and 900px check the switch from stacked topics to three aligned columns. Measure the 24px gap from the table, aligned edges, subsequent project gap and actual hero lines at 320, 390 and 1440px. Exercise all eight tabs and verify panel height and flush photos. Keep the approved catalogue layout unchanged.

### Main Demolition pricing (15D-14A-24I)

On both parent pages follow the photo and main table with three partial-work examples, reinstatement guidance, two disclosures and paired actions at the same 1,088px maximum. Measure the centred photo against the first table and introduction. Verify both sides of 768px and 900px, table alignment and 24px between the main row and examples. Keep each amount intact. Test both disclosure arrows, keyboard focus and 46px side-by-side actions down to 320px. Keep the approved catalogue layout unchanged.

### Main Demolition contractor information (15D-14A-24J)

Keep five topics on both parent pages. Below 768px open experience and supervision (the first topic) initially, with at most one expanded at a time. Show all five from 768px and without scripts. Use a single controlled body per topic so paragraphs, checklist and register link toggle together. Exercise all five by keyboard, including collapse, focus and resizing across 767/768px. Check the 32px outline icons, 44px minimum targets, grid alignment and expanded reading height. Keep the approved catalogue layout unchanged.

### Main Demolition project evidence (15D-14A-24K)

Keep the three existing project photos, local service and gallery links, six testimonial positions and 24 venue logos on both local parents pending evidence review. Measure the 896px project stack and flush 45% photos. Check 24px gaps, equal heights where copy permits, clipping and mobile 16:9 swipe behaviour. Test review controls separately from project controls and check all venue image bounds. Keep the approved catalogue layout unchanged.

### Main Demolition coordination and enquiries (15D-14A-24L)

On both parents keep moving and storage after the comparison and before projects. Test the seven sticky anchors after reordering. Measure the 896px steps and 768px note, both adjacent gaps and mobile line endings. Check focus, hover, the expanded overseas answer, and all five checklist items against the quote photo and WhatsApp action. Keep the approved catalogue layout unchanged.

### Main Demolition reinstatement (15D-14A-24N)

On both parents link directly to reinstatement between process and projects. Keep the contractor introduction full width above a photo-free 2×2 grid from 768px. Exercise all seven anchors in both directions. Check the active item stays visible at 320px and 768px, headings clear both bars, and the labelled comparison follows the three scope topics by 24px. Keep the approved catalogue layout unchanged.

### Main Demolition moving and storage

On both pages show move-out, storage and return in a centred 896px ordered list. From 768px use three equal columns with 32px deep orange outline icons above the headings. On smaller screens stack three compact rows with icons on the left. Keep both localised moving links, disposal choices, suitable reassembly and packaging removal. Follow with a 768px note covering one contact, availability, conditional combined assessment and itemised providers and costs. Measure icon size, the 12px gap above desktop headings, left alignment on mobile and the 24px gap before the note. Verify both moving links with keyboard and pointer.

### Home Demolition residential scope (15D-14A-28)

Keep both languages aligned. Preserve six photo cards with concise mobile summaries, full copy from 768px and the phone precautions. Keep floor removal depth, waterproofing, partition assessment, retained services, fixing damage and rooftop access explicit. Compare full and partial work for second-hand and new flats. Follow with seven compact property entries before the rental handover table. Stack each label above its guidance below 768px and align columns above. Check both localised specialist links, sticky Scope selection, mobile reading order, hero pricing hover in brand yellow and visible keyboard focus. Measure actual text wrapping at 320, 390, 768 and 1440px. Preserve the approved project evidence and pricing.

### Home Demolition pricing and project evidence (15D-14A-29)

Keep the six bilingual guide examples and their scope, units and durations together. Individual jobs have no fixed demolition minimum. Link the short duration note to the project heading. Use two pricing disclosures with dark orange hover, focus and open states. State the included records briefly and retain detailed handover terms. Distinguish the illustrative 500 sq ft comparison from completed work. Preserve the fixed scope, change approval, access, specialist exclusions and separate permit and surcharge hours. Test both expanded panels for wrapping and both actions for mobile fit. Verify Whampoa Garden, Shun On Building and Ma On Shan against their original gallery images and approximate figures. Keep three stacked cards from 768px and a single manual swipe row below. Never infer historical prices or site challenges.

### Home Demolition booking to handover (15D-14A-30)

Keep four booking steps and a working quotation checklist jump. Distinguish suggested booking lead time from the usual written quote turnaround and retain small-job and complex-job conditions. Follow with three preparation topics, three numbered work stages and three handover checks in both languages. Preserve the trade disclosure, daily updates, joint inspection, records for every agreed job and separate surface preparation. Centre the approved photos against their text on desktop. Below 800px keep the booking photo after the checklist link. Below 900px show the preparation, work and handover photos before their text. Measure both collapsed and expanded utility notes, heading wraps, sticky navigation clearance and transitions into handover and contractor information.

### Home Demolition contractor and renovation support (15D-14A-31)

Check each of the four contractor controls with touch and keyboard on mobile. Keep the photo centred against the complete desktop text. Verify three moving steps in one row at 768px and above and in reading order below it, including localised link focus and hover.

### Home Demolition evidence and mobile reading (15D-14A-33)

Measure the mobile pricing photo to table gap, both disclosures and CTA positions after fonts load. Check the duration link clears sticky navigation and the comparison aligns with the carousel at each breakpoint. Keep registration links reachable inside the mobile contractor toggle.

### Public Housing Reinstatement (15D-14B-8)

Test all seven Public Housing sticky links from pricing to FAQs. Check active state and heading clearance after scrolling settles. Keep the mobile row swipeable and both pricing actions side by side. Test keyboard focus, one open pricing disclosure at a time and deep orange hover.

### Public Housing Reinstatement (15D-14B-9)

Keep the seven sticky destinations. Test charges, requirements and handover from both directions with the header visible and collapsed. Use the Home property list component for eight always-visible checks. Stack label over description below 768px with subtle horizontal dividers. Keep the five-row comparison readable without horizontal scrolling.

### Sitewide accordion feedback

Use currentColor for accordion arrows and native markers. On fine pointers with hover, apply var(--sand) to the full header and var(--text-link) to the label and arrow. Expanded controls stay deep orange when the pointer leaves. Keep a visible keyboard outline, unchanged geometry and no persistent touch hover. Verify Enter, Space, pointer exit and touch in both languages.

### Public Housing Reinstatement (15D-14B-10)

Public Housing uses one native link per service choice with a title-based accessible name. Test keyboard focus and full-card clicks. Only the action changes from deep orange to yellow on hover. Keep the action and arrow together. Test horizontal photo fit below 768px and 44px quote link hit area within the step column. Decode all card photos before checking geometry.

### Public Housing Reinstatement (15D-14B-11)

Public Housing contractor topics must work independently of project carousels. Below 768px allow one expanded topic, with accessible names, aria-controls, deep orange active arrows and 44px targets. Restore four visible topics above the breakpoint. Keep FAQs single-open and related card actions yellow on hover. Check touch, focus and resize.

### Moving accordion colours and action links

On Moving pages verify the collapsed label and currentColor chevron together, including after keyboard collapse. Hover highlights the full header in sand. Retain visible keyboard focus and avoid sticky touch hover. Standalone deep orange actions and their arrows turn brand yellow together, with no underline. Keep decorative arrows out of accessible names.

### Demolition credibility highlights

On the main Demolition, Home Demolition and Public Housing Reinstatement pairs use demolitionFacts in lib/demolition-layout.ts once after the sticky menu, 24px from both the menu and first section heading. Keep three centred columns with orange values and dark captions. Attribute 1981 to family experience, 500+ projects to both companies and HK$10 million to third-party liability cover. Reuse this renderer for future equivalent highlights. Run npm run check:consistency -- --demolition-facts to compare both languages on mobile, tablet and desktop.

### Public Housing Reinstatement (15D-14B-12)

This supersedes the pricing-first order in phase 8. After the sticky menu and shared highlights show services, requirements, private pricing, official charges, process, scope and handover. Keep moving, contractor, areas, FAQs, related services, quote and contact in sequence. Match the seven menu targets to reading order and retain the hero pricing shortcut. Check both languages with --demolition-layout and --demolition-policies. Preserve historical inventories and leave draft projects unpublished.

### Public Housing Reinstatement (15D-14B-20 and 21)

Supersede the seven-link menu with nine destinations including illustrative examples and contractor. Preserve the scenarios as illustrative only. Check active labels, horizontal reveal and heading clearance. Keep hero actions on single lines, eight icon-led fixture checks in two columns from 390px and one below, pricing at 1088px and official guidance at 896px maximum. Retain all five comparison rows, the official schedule and the distinction from private quotes.

Keep the three numbered handover stages and ten checklist items, deposit warning and official link. Include statutory arrangements in the fourth contractor topic as regular text. Preserve named professionals and separate fees. Check short moving links, FAQ line endings and all twelve answers against schema in both languages. Verify --demolition-layout, --demolition-policies and --accordions without screenshots. Never rewrite historical inventories to match new wording.

### Public Housing Reinstatement (15D-14B-23)

Use the approved housing-shelves, housing-rubble and housing-patching photos for scope cards 1, 3 and 6. Pair housing-full and housing-partial with the corresponding illustrative scenarios. Keep the bilingual AI illustration disclosure visible above both cards. Never use these as completed-project evidence. From 768px match Home with centred horizontal cards up to 896px wide, 55% text left and 45% full-height photo right, stacked 24px apart. Below 768px use 16:9 example photos and test both carousel directions. Preserve all scope and handover details on phones.

### Public Housing mobile checklist

At 390–767px use four rows of two equal columns with a 12px gap. Place each icon beside its heading and let the full description span the column below. Keep the single-column layout below 390px and existing tablet and desktop spacing from 768px. Verify both languages at 389, 390, 391, 426, 767 and 768px with --demolition-layout. Check all eight descriptions, icon clearance and overflow.

### Public Housing pricing and mobile scope (15D-14B-25)

On both Public Housing and Demolition pricing pairs, HK$12,500 is the starting price for the agreed full strip-out of a 300 sq ft public housing flat. Quote additional reinstatement and repairs separately against the estate office checklist. Keep the HK$980 furniture-only minimum distinct from partial demolition. Preserve the original phase 8 inventory.

In both mobile scope grids retain specified fitting restoration and fixing holes, agreed pipe capping, protection of wiring and pipes, and wall and ceiling patching. Verify the visible summaries at 320px and 390px without clipping or reducing type. Run --demolition-policies and --demolition-layout on localhost.


### Shop demolition and reinstatement (15D-14C-4 through 8)

- Pair /shop-demolition/ and /zh/商舖清拆/. Keep the hero actions, eight swipeable section links and the shared three credibility highlights above retail scope. Show six photographic cards, with two columns and meaningful summaries on phones. Pricing comes second. Follow with lease comparison, eight property types, two projects, process, preparation, specialist work, handover, relocation, contractor, service areas, FAQs, related services, quote and contact.
- Match the Home Demolition project deck, property dividers and related cards. Use the main Demolition contractor introduction and four topics, with one open at a time on phones. Check nav landing after scrolling settles, mobile project controls in both directions, 14px minimum table copy, readable units, pricing photo edges, link contrast, keyboard focus and stacked quote order. Measure the page at 320, 390, 767, 768, 1023, 1024 and 1440px in both languages without screenshots.
- Use existing Hennessy Road and Pacific Place retail records only. Keep estimates distinct from project outcomes. Reserve the Tseung Kwan O restaurant for Restaurant Demolition. Never invent reviews or project evidence. Submit new photos for approval before use.

Test fresh mobile loads and resizing, card snap positions, accordion focus and sticky offsets. Respect reduced motion.

### Shop Demolition responsive review (15D-14C-10A–10C)

- On both Shop pages keep the conditional ground-floor rate before the pricing image. Stack the first table ahead of the photo below 1024px. Keep estimate and duration tables side by side from 768px, with all assumptions and exclusions. Check units and actual first-price distance.
- Below 768px show six two-column summaries, with supporting details in pricing, moving, the management FAQ and specialist work. From 768px show full descriptions. Keep preparation guidance and the final WhatsApp action above their stacked photos. Cap stacked process photography at 35rem. Preserve the three labelled utility responsibilities and eight FAQs in one list with matching schema.
- Test touch and keyboard access to the specialist, FAQ and price disclosures. Check 44px targets, both carousel directions and sticky anchor clearance after resize.
- For future service reviews flag price delays, long tablet card grids, back-to-back stacked images and excessive closed FAQ height. Check the surrounding content before applying page-specific limits elsewhere.

### Preserve existing customer reviews sitewide

Keep the original review wording, attribution, star rating and matching headshot together across both languages and every breakpoint. Check visible stars and decoded portraits against the original before sign-off. Never drop or replace them during redesigns without explicit owner approval. Do not invent missing ratings or portraits. On Shop Demolition preserve Mr. Wong / 王經理 with review-wong.webp and the existing five stars.

### Shop Demolition (15D-14C-12A through 12D)

- Keep both Shop routes focused on retail strip-outs and lease handover. Preserve the Hong Kong H1, localised metadata, links to restaurant and office services in related services, and the Home → Demolition → Shop breadcrumb data. Keep all eight FAQs aligned with the visible answers.
- Place the three written lease outcomes together above the existing comparison. Retain the ground-floor price conditions and the Pacific Place night work example beside timing. Preserve mall approvals, access, repair scope, original photos, deposit discretion and sign frame and fixing details. Do not extend ground-floor rates to mall jobs.
- Check keyboard access to scope links and pricing disclosures, mobile anchor clearance, price-table units and wrapping around the short lease labels. Preserve the established spacing and link focus styles.

### Shop Demolition detail retention and Home comparison (15D-14C-14)

- Compare both languages with the original service inventory at item level. Check named materials, tasks, exclusions and conditions individually even when the broad topic survives. Preserve plasterboard, timber framing, protection of retained services and quoted concrete repairs in the full ceiling description. Keep thick slab and concrete removal, deep grease cleaning and large signs at height conditional on assessment and prior approval in the extra cost disclosure.
- Compare corresponding Shop and Home sections at phone, tablet and desktop sizes. Record differences in outline icons, heading hierarchy, disclosure height, photo side, stacked action order and summary breakpoints. Separate intentional service differences from unintended drift before changing shared styles.
- Test specialist panels and extra charges by keyboard. Measure expanded content and focus states, and check adjacent card heights after copy changes.

### Shop and Home Demolition alignment (15D-14C-15)

- Introduce eligible shops above the cards. Never duplicate the six descriptions in a full-scope accordion. Match Home’s summary breakpoint (768px), column switch (900px) and standard FAQ padding. Keep eight FAQs and preserve the other answers in context. Keep price and quote actions ahead of stacked photos where approved.
- Match Home preparation and handover headings with three 24px outline icons each. Keep all five Shop contractor topics and the corresponding main Demolition icons. From 900px position process, preparation and handover photos right, left, right. Preserve mobile text-first preparation and quotation order.
- Check the icon, label and arrow as one keyboard-accessible contractor button on phones. Resize to desktop and back to check icon retention, wrapping, focus and single-open behaviour.

### Shop Demolition whole-page review (15D-14C-16)

- Read both pages in sequence when a component changes. Flag isolated accordions, consecutive table-like sections, mismatched icon treatment, uneven columns and FAQs repeating existing copy. Track the destination of every moved fact independently of the former component count.
- Use a short retail introduction above the six cards, with no scope accordion. Put permissions in the quote, clearance-only work with moving, the parent service link in the lease introduction and specialist destinations in related services. Keep eight property types in two icon columns from 390px and one below. Use a divided 2×2 specialist grid with four independent headings, switching to single-open rows below 768px.
- Keep eight plain FAQ rows without group headings. Preserve timing and waste terms by pricing, mall access and protection by preparation, registration and insurance by contractor, moving coordination by relocation and specialist requirements in scope and extra charges. Match FAQ structured data to the eight displayed questions and answers.
- Open each mobile specialist row and check keyboard access, note visibility, single-open behaviour and independent contractor state. Test resizing in both directions.

### Mobile service density and Shop Demolition (15D-14C-17)

- For every service page compare the best equivalent component across service families. Evaluate two columns for six or more short repeated items. Review paragraphs beyond four rendered lines and information sections longer than one viewport. Recheck sections receiving moved details and identify the three weakest areas before sign-off. Treat these as review prompts and preserve necessary qualifications.
- Both Shop pages follow the Public Housing checklist from 390px. Use one column below 390px, two above, and full-width descriptions below icon labels at 390–767px. Keep summaries and three compact preparation paragraphs below 768px, full descriptions from 768px. Preserve scope details in the relevant pricing and specialist disclosures, moving guidance and management FAQ.
- Test keyboard opening of the pricing and specialist panels holding moved details. Check the 389/390/391px switch, row alignment and desktop-to-mobile resizing.

### Demolition mobile accordion defaults
On both languages of main, Home, Public Housing and Shop Demolition, open the first item of each contractor and specialist information group independently below 768px. Keep other items closed. Allow closing the active item and opening another without affecting neighbouring groups. Pricing and FAQs start closed. At 768px and above show all information topics without toggles. Verify fresh mobile entry, keyboard switching, actual answer visibility and resizing across 767/768px. Run demolition-layout and demolition-parent without screenshots.

### Shop Demolition mobile pricing and handover (15D-14C-19)
On both Shop routes keep the rate assumptions, three tables, pricing photo and all exclusions visible. Below 768px separate the first table from its introduction and allow 16–24px from photo to estimate heading. Measure rendered gaps to catch stacked margins. Retain written lease exceptions, payment responsibility, all three lease options and five comparisons. Keep three visible handover steps covering joint checks, daily updates, records, separately quoted professional work, written follow-up and the landlord’s acceptance and deposit decision. Compare mobile section heights without cutting conditions to reach a target. Run demolition-layout and demolition-policies locally without screenshots.

### Office Demolition (15D-14D-4 through 8)
Pair /office-demolition/ and /zh/辦公室清拆/. Keep scripts/office-pre-14d4-12004.json and scripts/office-pre-14d4-9376.json immutable. Follow Shop for hero, eight sticky links, credibility, six scope cards (summaries below 768px, three columns from 900px), pricing second, lease comparison, eight property types (two columns from 390px), three projects, four steps, preparation, specialist work, handover, relocation, contractor, testimonial, service areas, seven FAQs, related cards, quote and contact.
- Keep HK$30–40 per sq ft for standard daytime strip-outs with suitable access. Preserve the 500/1,000/2,000/3,000 sq ft calculations, 1–3/3–5/5–7 working days below 500/500–999/1,000 sq ft, separate larger programmes, 20% permitted 10 pm–7 am surcharge and one to two months of planning. Quote individual items by job. Separate reinstatement, levelling, specialist work and professional documents. No fixed-item prices, data destruction offer, automatic acceptance or deposit refund.
- Preserve the eleven original FAQ subjects throughout the page, including IT responsibility, insurance documents, approvals, waste, phased work, timing and written changes. Keep customer-authorised disposal, separate service providers and charges, contract attribution and privacy. Match FAQ schema, breadcrumb and localised links.
- Preserve the Central, New World Tower and K83 gallery facts, images and durations (15,000/12, 5,000/8 and 3,500/6). Keep Miss Cheung’s original review, five stars and portrait. No replacement images without owner review. Check all three slides both directions. Check mobile first-open independently for four specialist and five contractor topics. Run demolition-layout and demolition-policies locally without screenshots, including 389/390, 767/768, 899/900 and 1023/1024. Check actual text lines, image order, 14px minimum table copy, quote actions and section density in both languages.

### Office Demolition (15D-14D-13A–E)
- Keep both languages aligned. Use a single three-column strip-out estimate table beside the pricing photo, above it on phones. Check every cell at 320px and up for legible 14px minimum text and wrapping. Preserve all four worked estimates, assessment below 500 sq ft, full duration bands, access conditions and four price disclosures. Separate reinstatement costs from the indicative rate in metadata and copy.
- Keep three lease outcomes, the comparison, advance planning, repair responsibility and written acceptance. Confirm WR1 and FS 251 applicability with the relevant contractors. Never promise universal certificates. Retain the three relocation steps, separate providers and costs, seven matching visible and structured FAQs including landlord fittings, original projects and intact review. Check the mobile hero focus and K83 ceiling crop.

### Office Demolition pre-release (15D-14D-15)
- Retain conditional screw-hole filling, wall opening and plaster repairs in the lease comparison. Keep redundant pipe capping and wall or ceiling repairs in the ventilation topic. Agree scope against the handover list before work. Avoid implying these repairs are included in the standard strip-out rate.
- Separate duration from scheduling, daily updates from completion documents and service charges from recycling. Keep the pricing table and assessment bands intact.
- Check rendered line endings at every Office audit width after fonts load, including each expanded price, FAQ and specialist answer. Inspect the 320px handover question and 1440px recycling text. Group only short Chinese endings and preserve visible FAQ and schema parity. Recheck both languages with --demolition-policies and --demolition-layout without screenshots.

## Restaurant demolition and reinstatement (15D-14E-4 to 8)

Pair /restaurant-demolition/ and /zh/餐廳清拆/. Keep both restaurant-pre-14e4 inventories immutable. Follow Office for hero actions, eight sticky destinations, credibility above scope, six 3:2 cards with short mobile summaries, pricing second and the lease comparison. Show eight restaurant types in two columns from 390px. Keep all three gallery cases in order with original photos, areas and days. Test mobile swiping, arrows, and the link to #restaurant-projects. Preserve Mr. Chan’s separate Causeway Bay review verbatim with its stars and portrait.

Keep the four area estimates separate from workdays by restaurant size. Check HK$40–50, 3–5 / 5–7 / 7–10 or longer and separately assessed ducts and grease traps against both main pages and pricing guides. Preserve permissions independently of the night surcharge. Keep the preparation, six specialist topics, handover, relocation and five contractor topics distinct. Below 768px open the first topic per group, test independent switching and preserve access to specialist conditions. Keep eight FAQs, localised service links and five quote inputs. Review any new images with the owner before use.

Run --demolition-policies and --demolition-layout locally. Inspect both sides of 390, 768 and 900px, expanded text endings, price table fit and the transition from pricing to lease requirements. Check photo relevance and repeated assets separately from loading and dimensions.

## Bilingual Demolition project cards

This supersedes earlier two-paragraph and phone-only project summaries. Use the same five fields on the main, Home, Shop, Office, Restaurant and gallery cards. Pair approximate floor area and working days, then show the requirement, work carried out and documented handover arrangements. If the record establishes only site arrangements or floor finish, label that fact precisely. Keep estimates separate from completed work. Preserve the Public Housing illustrations, their AI disclosure and estimated durations as a separate comparison. Never infer an outcome, price, approval or testimonial from an image or similar job.

Check each project against both gallery records before editing. Preserve the location, original image, language-specific link and scope. Keep repeated facts identical across routes, including mobile. Use visible inline labels, compact facts and image-first mobile ordering. Preserve horizontal desktop cards on Public Housing, manual service carousels on phones and the gallery's browsable category groups. Never add cases to pages without relevant evidence.

Run --demolition-policies, --demolition-layout and --demolition-parent locally. Inspect all card-bearing routes including both galleries at 320, 390, 767, 768 and 1440px. Check long labels, actual line endings, image and text edges, control states, slide heights and the next section. Keep original review text, portraits and stars unchanged.

## Phase 15D-14E-13A — shared Demolition project cards

Supersedes earlier card spacing and metadata layouts on both languages of main, Home, Public Housing, Shop, Office, Restaurant and the project gallery. Reuse the shared .demo-case and .case-facts styles. From 768px centre cards up to 896px with 55% copy left and a flush 45% photo right, 20px padding and 14px gaps. Keep orange labels beside dark values between thin rules. When English copy has under 437px available, align labels above values in two columns. Below 768px use photo-first 16:9, 16px padding, 10px gaps, accessible labels and side-by-side values. Preserve service carousels, grouped gallery, all verified fields, qualifiers, photos, links and the separate AI illustration disclosure. Run --demolition-layout and compare actual title, facts, body and photo bounds across all seven pairs including long English examples at 900px. Reject clipped or crowded facts even when the page fits.

## Phase 15D-14E-13B–13E — Restaurant Demolition

On both Restaurant routes show strip-out cost drivers in scope and separate reinstatement, specialist work and restricted access charges directly below the estimate table. Keep equipment ownership and written consent beside lease requirements. Put the one-to-two-month lead time, earlier planning for large or complex work, repairs and reinspection in management preparation. Preserve all six specialist topics with desktop row dividers and independent mobile accordion groups. Use seven matching visible FAQs and schema entries. Superseding earlier order instructions, show the unchanged Tsim Sha Tsui, Quarry Bay and Tseung Kwan O records in that order on these two routes only. Preserve all photos and Mr Chan’s exact review, portrait and five stars. Check both languages at mobile, tablet and desktop sizes with --demolition-layout and --demolition-policies.

## Phase 15D-14E-15 — Restaurant mobile content retention

Pair /restaurant-demolition/ with its Traditional Chinese route. Keep the scope introduction brief, including change of use and separate design and fit-out. Keep cost drivers beside duration. Below 768px supplement the six summaries inside the existing quote-inclusions disclosure with ceiling, flooring, frontage, sign access, pedestrian protection and steel recycling details. Desktop retains the full cards. Preserve temporary wiring and extension lead removal in the electrical topic. Keep all three management topics visible from 768px. Below that width open the first by default, allow at most one at a time, and keep specialist and contractor groups independent. Check each panel with keyboard and pointer, resize across 767/768px, and measure rendered content and photo balance in both languages. Run --demolition-policies and --demolition-layout. Keep project records, original testimonial, photos, seven FAQs and pricing terms intact.

## Five-point Demolition contractor sections

For both languages of main Demolition, Shop, Office and Restaurant and any future five-topic contractor group, use the shared layout from 768px. Centre the 32px deep orange hard hat above the first heading, centre the introduction itself and its text at a maximum of 768px, then add a full-width 1px line using --line. Keep the four remaining topics left aligned in two equal columns and two rows. Preserve all copy, credentials, links and the existing section width. Below 768px retain five independent-of-other-groups accordion controls, first open initially and at most one open. Leave four-topic layouts unchanged. Run --demolition-layout and --demolition-parent on localhost. Measure actual icon, heading, paragraph and grid bounds in both languages, including 767px and 768px. Centred text alone can leave the paragraph off centre.

## Main Demolition mobile project height

On both main Demolition routes only, cards in the parent-projects track have an additional service link. Below 768px use 6px gaps, 12px top, 16px side and 4px bottom padding, and 4px above and below the facts inside the rules. Keep the full 44px link target, 16:9 photo, existing type sizes, all five project fields, approximate qualifiers and equal slide heights. Other mobile project cards keep the shared 10px gaps and 16px padding. Check the rendered 500px maximum at 320–430px including intermediate wrapping thresholds. Do not crop text or cap the card height with CSS. Check the 431px and 767/768px transitions, both navigation directions and localised links. Run --demolition-parent and --demolition-layout together before sign-off.

### Unauthorised building works removal (15D-14F-4 to 8)

Keep /unauthorized-structure-demolition/ paired with /zh/清拆僭建物/. Preserve the locked pre-14F4 originals. Check both rendered titles, H1, localised Service, breadcrumb and eight FAQ answers. Place shared credibility above six scope cards with two mobile columns. Keep the eight swipeable jumps including illustrative examples in reading order, the legacy #pricing target and #removal-order and #rooftop bookmarks. Keep the order actions distinct from the four notice types. Retain the five-step site process, centred contractor introduction and four checks, mobile first-open group and five quote items.
Keep illustrative footprint calculations separate from project evidence. Show no fixed minimum, assessment-only items, surcharge versus permitted hours, specialist fees, asbestos exclusion and departmental confirmation. Recheck the village reporting notice before 31 March 2027 and on any release. Require owner review for new photos and evidence before adding projects or reviews. Run --demolition-policies and --demolition-layout on localhost without screenshots. Inspect the 320px price columns, 767/768px transition, tablet and desktop, expanded answers, photo balance and paired links.

### UBW refinements (15D-14F-14A–E)

Keep identification and communal authorisation under scope. Preserve the four notice rows, four duration bands and site assessment for 500 sq ft residential work. Explain village access costs and retain the direct reporting scheme link, 2012 obligations and expiry review. Check the two external work icons, four professional topics (first open independently on mobile), three handover steps and Land Registry explanation without guaranteeing discharge. Keep the eight FAQ answers aligned with schema and the follow-up link visible outside all answers. Check three localised service cards, free quote versus specialist fees and five requested items. Measure tables at 320px and above without reducing type below 14px. Preserve the two illustrative cards, all approved photographs and original inventories.

### UBW mobile polish (15D-14F-16)

Keep both pricing tables, four cost disclosures and both actions visible with no smaller type. Compare section heights at 320, 390 and 430px and inspect line endings in both languages. Keep the village checklist visible. Below 768px collapse only the separate reporting panel on entry, independent of professional and contractor groups. Check keyboard opening, the official link, 2012 obligations, dates and desktop visibility after resizing. Keep the examples explicitly illustrative in both headings.

### Independent whole-page review for every service pair (15D-14F-17)

After implementation, read both rendered pages again from hero through footer as a customer. At desktop, tablet and mobile widths inspect each section and both neighbouring transitions. Compare actual edges, photo balance, heading scale against content, reading order, wrapping, detached links, table notes, crowded paragraphs, long lists and repeated text-heavy sections. Consider alternatives such as a compact grid or merged heading before sign-off. Preserve every useful condition, localised link, illustration label, review, star and headshot. Check collapsed and expanded states independently.

For routine edits check only affected layouts and their language pairs. Reserve --width-audit for cross-service layout reviews. Investigate REVIEW warnings with rendered measurements and editorial judgement. Record intentional exceptions. A clean audit alone cannot establish design readiness. Report technical, SEO, retention, visual, mobile and outstanding concerns separately. Respect screenshot restrictions.

On UBW pages keep four identification checks and four order steps in two columns from 768px, a labelled notice comparison and separate official link, canopy guidance under rooftop work, the village checklist beside reporting from 960px, the minor works link inside submissions, a distinct discharge explanation and localised service-area action.

### Sitewide deep-orange link hover

In both languages every deep-orange text link and linked card action turns brand yellow (#FBBA25) on pointer hover. Never use black for its hover state. Keep other card wording, backgrounds, keyboard outlines, button and accordion treatments unchanged. No hover underline. Run --link-hover with actual pointer interaction after transitions, including disclosure links and card actions.

### Demolition quotation parity (15D-14F-19)

Compare every service quotation block with its approved bilingual reference, including actual photo presence, load, ratio, position, list structure, CTA alignment and stacking order. Missing required media fails review even if the inventory passes. For UBW use Home Demolition’s #quote-checklist + .rate-band with the approved 3:2 ubw-rooftop-assessment.webp on the left from 900px and above the text below 900px. Keep all five items in one column, privacy guidance, free estimate and visit conditions, separate assessment fee, localised links and WhatsApp action. Verify both sides of the breakpoint without screenshots.

## Phase 15D-AI-3B–3H — Business identity and bilingual footer

- Use one Speedy Move LocalBusiness at https://speedy-move.com/#business and one root WebSite. Preserve the approved bilingual short descriptions. Prioritise furniture disposal, junk removal, demolition coordination and appliance removal. Moving is secondary. Keep the approved catalogue layout intact.
- Speedy Move quotes and coordinates demolition. Keep the contracting company private and distinct. Never assign its licence, insurance, family founding date or combined projects to Speedy Move. No walk-in claims, invented hours, unsupported offers, ratings or item prices. Use verified business hours only.
- Keep Service on real service routes. Use localised breadcrumbs, appropriate page types and one BlogPosting per article with accurate author, publisher and publication date from the blog inventory. Never derive modification dates from builds. Preserve source articles and review evidence.
- Keep the three approved profiles in lib/site.ts shared by sameAs and the contact column of both footers. Use white 24px icons, 44px targets, yellow hover without underlines, visible focus, reduced motion and localised new-tab labels. Preserve the full address, contact actions and footer links. Keep profile links separate from customer reviews.
- For schema or catalogue changes run npm run check:consistency -- --ai-search on localhost. In that audit inspect all sitemap routes, paired metadata, entity identity, service scope, FAQ text, article dates, media and retired links. Test keyboard and pointer behaviour plus narrow, tablet and desktop footer geometry without screenshots. Review changes before updating any baseline. No automated Google Business Profile edits.

### Phase 15D-AI-3I — Pre-release checks

- On guide cards keep the category, heading and summary colours stable. Hover turns only the action and arrow brand yellow. Check both languages at 390px and 1440px.
- In both household rubbish pricing sections keep the 50% booking deposit, 50% balance after collection and non-refundable deposit on cancellation together. Verify this addition independently and compare all prior content to the unchanged inventory. Keep “and accessories” together on the outdoor furniture card and check the Chinese counterpart at narrow widths.
- Wait for the SiteHeader client effect before mutating image loading attributes in browser checks. Treat hydration mismatches as failures. Never suppress React warnings. Run the full localhost checker and --ai-search without screenshots and verify the protected inventories before release.

## Disposal catalogue and contextual links (15D-AI-4B-15C–15G)

This supersedes older universal grid rules. Keep both homepage catalogues unchanged, including all 14 accordions, icons and 34 destinations per language. After FAQs, show the following paired menus before the guide cards. Use the existing summary, icon and keyboard behaviour and localise destinations through content/language-pairs.json.

- Furniture Disposal has four groups (furniture, mattresses, household clutter and carpets, pianos) and ten distinct links.
- Appliance Removal has four complementary groups (Furniture, Mattresses, Household Junk, Fitness Equipment) with 13 distinct localised links. Keep the ten specialist links in the main appliance cards.
- Junk Removal has six groups (household items, furniture, appliances, renovation waste, fitness equipment, electronics) and 27 distinct links.
- The 32 specialist pairs and both Discovery Bay pages go from FAQs to existing guides, or directly to quotation where no guides existed. No empty wrappers, orphaned headings, replacement link lists or extra quotation blocks. Retain service-specific conditions, photos, reviews, FAQs and quotation actions. Keep the bathtub assessment note with its quotation.
- Avoid parent self-links and repeated destinations in the selected menus. Keep contextual links to trampolines from garden clearance and outdoor furniture, tyres from bicycle and junk removal, pool tables from exercise equipment, scrap metal and junk removal from renovation waste, and junk and appliance removal from Discovery Bay.
- For routine category edits test affected routes and language pairs on localhost. For a catalogue-wide change or requested full audit run --categories and --preservation. Check the active catalogue, all 68 catalogue destinations with at least three distinct main-content referring pages each, and all 74 affected layouts at 320, 390, 768 and 1440px. Inspect open and closed panels, focus, FAQ-to-guide or FAQ-to-quote spacing and bilingual content retention. Keep original inventory locks intact. Only record reviewed category-related differences in scripts/disposal-category-changes.json.

### Moving controls and Chinese guide wrapping (15D-AI-4C-4)

On all five Moving pairs, verify the 28 pricing labels and chevrons after transitions settle. Closed controls use ink, fine-pointer hover uses deep orange on sand, and expanded controls off hover use deep orange without sand. Keep keyboard focus visible. Ordinary deep orange links and their arrows turn brand yellow without underlining. Both main Moving pages keep separate localised furniture disposal, donation transport and piano disposal actions with one trailing arrow each. Keep piano moving enquiries distinct.

Keep 適合重用。 and 的安排。 together in the two Chinese homepage guide excerpts. Check rendered line endings including 375, 390, 768, 799, 800 and 820px. Report a short ending once per route, width and excerpt. Preserve other warnings.

Run npm run check:consistency -- --release-ui locally. The release origin audit must repeat these checks on the unpromoted candidate before promotion and on production afterwards. Compare the isolated source with the approved local sections. Carry over missing approved markup and scoped styles without replacing unrelated production CSS or weakening checks. A local pass cannot certify a candidate. Stop promotion on any failure.

### Furniture Disposal pricing and service scope (15D-AI-5C-1A through 1F)

On /furniture-disposal/ and /zh/棄置傢俬/, keep two pricing paragraphs. Explain that the HK$980 minimum applies once per collection even for one item, then give quantity, size, weight, dismantling and access factors. Retain parking and Discovery Bay exceptions and the FAQ distinction between same-day truckloads and separate dates.

Keep the six furniture cards, including sofa beds and coffee tables. Introduce ordinary dismantling as included and assess built-in wardrobes and fixed fittings separately. Introduce homes, offices, shops and restaurants above the three clearance cards. Preserve single-item, multiple-item, storage and full clearance details, evidence, videos, reviews and the five FAQs. Keep commercial collection distinct from donation, free alternatives and standalone dismantling.

Keep both introductions in the existing readable text column. Use the shared body type, a 16px pricing paragraph gap and a 20px gap before each card grid below 768px, 24px from 768px. Check actual text and grid bounds, keyboard focus and yellow link hover after transitions. Keep the pricing photo aligned when the text stacks.

### Direct headings and single-question FAQs (15D-AI-5C-3)

Use concise descriptive headings and non-FAQ disclosure labels in both languages. Keep established statements such as “How collection works”. Preserve the three original Chinese article H1s for mattress disposal, seven furniture disposal methods and bulky waste locations. Use descriptive labels for their guide cards. Keep homepage pricing headed “Junk Removal Fees” and “清理垃圾收費”, including the furniture pricing guide link. Retain moving services in navigation and cards.

Homepage heroes use a prominent white slogan paragraph, a smaller white service H1 and one WhatsApp action in that order. Omit the introductory paragraph. Preserve conditional same-day availability in the process section and the existing photo. Keep article H1s independent.
- English — “We Clear Junk Fast!”, “Same-Day Junk Removal & Furniture Disposal”, “Get a Free Quote”. SEO title “Same-Day Junk Removal & Furniture Disposal HK | Speedy Move”.
- Keep 快手清走 stationary and rotate 垃圾 → 傢俬 → 電器 in a fixed two-character slot every 2.8s. Show 垃圾 for reduced motion.
- Traditional Chinese — “快手清走垃圾！”, “即日清理垃圾及棄置傢俬服務”, “免費報價”. SEO title “清理垃圾及棄置傢俬｜即日上門｜Speedy Move”.
- Keep the photo crop and brand-yellow WhatsApp button. Shade the photo from below on mobile and from the right and below on desktop. At 1024px and above, align both languages to the same right padding without a Chinese inset. Below 1024px centre the slogan, H1 and action. Measure the actual text and button edges around the breakpoint.
- Verify both rendered titles, slogan hierarchy, natural phrase wrapping, button visibility and the direct WhatsApp destination from 320px through desktop.

### Homepage visual review (15D-AI-5C-4J)

Review every section beside its neighbours in both languages. Check actual image dimensions, crop, column edges, typography, shadows and CTA hierarchy at mobile, tablet and desktop widths. Inspect short instructions for unnecessary words and awkward wraps. Compare equivalent competitor components when reviewing positioning. Read the full journey again independently of the plan. Report technical results, editorial judgement and remaining design concerns separately.

- Reserve yellow buttons for the hero, pricing and final quotation. Use “Get a Free Quote” / “免費報價”. Use deep orange arrow links for About, service areas, FAQs and guides on both homepages. Keep a transparent background, 44px minimum target and accessible orange text on hover on light surfaces without underlines. Reserve the outlined style for pricing paired with a yellow quote button. Check keyboard focus and pointer states.
- Place the shadowless white Google pill after the H1, 16px above the 48px WhatsApp button. Retain the WhatsApp icons. Keep the existing multicolour mark, proportional gold stars and live review figures together at 36px high. Hide it without data. Never include moving services in the homepage H1.
- Keep the three-step booking sequence, availability conditions and advance call. Compact tablet service imagery while preserving full descriptions. Keep the one-line item enquiry and accessible expandable directory. Align the three clearance rows beside the whole-flat photograph and retain the restaurant case link.
- Homepage About and award (15D-AI-5C-4N). Keep the truck photo and one-truck Hong Kong family story, services, local employment and over 20 years of experience attributed to individual crew members. Link Our Story / 我們的故事 to the localised story page. Beneath the story use a compact white recognition row with subtle dividers. Show the approved transparent /hkct-business-awards-2024.png uncropped, beside left-aligned text at 768px and above, stacked above centred text below 768px. Preserve the 2024 award name, moving category and Speedy Move Company Limited in the body font without shadows. Verify both routes, responsive wrapping and transition to service areas.
- Use “Service Areas” and “Removal and Disposal Guides” in English, 香港服務地區 and 棄置傢俬指南 in Chinese. Break the donation answer into readable blocks with the same FAQPage text. Retain the photo or video, district and date request in the closing quote.

### Homepage journey and section purpose (15D-AI-5C-4C–4I)

For every page, document each section’s purpose, customer intent, heading fit, unique contribution, next action and search relevance before editing. Review the full journey in both languages for service focus, order, repetition, internal destinations and mobile scrolling. Compare with relevant competitors when assessing positioning. Map each moved fact or condition to a verified destination. Report editorial decisions separately from automated checks.

On / and /zh/首頁/ keep junk removal first and furniture disposal second. Preserve the approved hero, SEO title and one WhatsApp button. Link the compact rating above it to the Google profile using the same current score and count as reviews. Hide the badge without data. Keep these 11 H2s in sequence by purpose:

1. Explain three steps on homepages only. Photos or video, free quote usually within ten minutes after details, booking and conditional same-day pickup in as little as one hour with a 15–30 minute call and collection inside. Preserve four-step disposal pages.
2. Route customers through four service cards including moving with disposal and demolition coordination. Retain standalone moves and localised links.
3. Show the HK$980 single-item minimum, inclusions, access, parking and Discovery Bay costs, pricing guide and WhatsApp.
4. Establish trust through the existing recent and pinned reviews.
5. Identify items through eight photo tiles, then one keyboard-operable directory containing the original 14 categories, icons and 34 destinations in initial HTML. Verify outer and inner disclosures and hover with both open.
6. Explain delivery timing, handover and commercial clearance. Retain the West Kowloon restaurant evidence and case link.
7. Combine the family story, local workers / 本地師傅 and original 2024 moving award under About Speedy Move. Preserve the truck, extracted HKCT logo, title and recipient.
8. Confirm coverage and village access with the skyline and service-area link.
9. Resolve objections under Frequently Asked Questions / 常見問題 with eight single questions in order — availability, dismantling, stairs, paid collection and donation, moving together, additions, deposit, payment methods. Keep charity acceptance, transport and disposal charges and the donation link. Preserve the localised More FAQs action. Keep booking contacts, date, address, fees, deadlines, weather exceptions, deposit and Terms on dedicated FAQ pages.
10. Support research with three guides. Use furniture, flat clearance and mattress in English. Keep 棄置傢俬指南 with furniture, mattress and recycling in Chinese. Keep the office article elsewhere.
11. Close with a free quote request for photos or video, district and date. Preserve the map, contact methods and footer.

For routine homepage changes check the affected homepages only. Reserve the full consistency suite, --headings, --categories and --preservation for sitewide changes, wider failures or an explicit full review. Inspect expanded FAQs and FAQPage parity, keyboard operation, pointer states, line endings, transitions, placement and widths on mobile, tablet and desktop without screenshots. These homepage-specific instructions supersede earlier homepage ordering and step counts.

Each FAQ summary asks one direct question. Review intent even when there is only one question mark. Separate payment timing from methods, cancellation from rescheduling, and independent services with different restrictions. Keep examples and conditions in the answer. A single request about a joint booking or list can stay together. Preserve all fees, dates, limitations, evidence, links and language-specific instructions. Never guarantee photo availability. Keep existing FAQPage entries synchronised with the visible answers.

Before sign-off check headings on affected routes and their translations. Use --headings and the full consistency check for sitewide heading changes, wider failures or an explicit full review. Verify the rendered H1–H6 hierarchy, shared cards, section anchors, label-dependent templates and split accordion controls on mobile and desktop. Compare copy, links and media with the pre-edit pages. Review any inventory changes individually.

### Homepage services, items and clearance (15D-AI-5C-4M)

Keep the four single-link service cards in two columns. Lead with junk removal and furniture disposal. From 960px, place moving and demolition images to the left of their descriptions. Below 768px use the compact summaries and 5:4 item crops. Keep all eight item photos, two mobile or four desktop columns and both short parent links. Keep the expandable directory between items and clearance.

Use /furniture-disposal/whole-flat.webp once per homepage with localised alt text. At 960px and above centre it on the right against all three left-aligned, divided rows. Below 960px show the full photo below the heading before the rows. Check both workers and the cabinet remain in frame. Preserve delivery availability, separate final-day collection, access restrictions and the West Kowloon restaurant case (over 2,000 sq ft in two days). Check all 15 links including the localised restaurant anchor. Run `npm run check:consistency -- --homepages` for focused verification in addition to the full pre-release checks.

### Homepage pricing order (15D-AI-5C-4L)

On both homepages keep the hero and highlights, process, pricing, reviews, four services, then eight item tiles. This supersedes earlier homepage ordering. Keep the HK$980 single-item minimum, inclusions, price confirmation before work, parking and Discovery Bay exceptions at cost against receipts, local pricing guide and WhatsApp action together. Check the transitions at mobile, tablet and desktop widths.


### Homepage copy (15D-AI-5C-4O)

At mobile and desktop widths check the inline step labels, price inclusions, short and full service summaries, clearance headings, FAQ disclosures and guide previews. Fix awkward breaks locally without shrinking the type or hiding conditions.

Keep Send Photos / 傳送相片, Get a Free Quote / 免費報價 and Sit Back & Relax / 輕鬆清走. Retain the usual 10-minute quote after enough information, conditional same-day availability, earliest one-hour arrival and 15–30 minute call. Preserve the HK$980 minimum even for one item, inclusions, advance confirmation and both receipted exceptions. Keep donation costs, access, extra-item agreement, deposit, balance and card fee conditions in both languages.


### Homepage quotation journey (15D-AI-5C-4S)

On both homepages request item photos or video, district and date in step one. Phase 15D-AI-5C-4W keeps all seven details in the editable WhatsApp draft from lib/home-quote.ts. End each homepage with one Contact Us / 聯絡我們 H2, one centred WhatsApp sentence requesting photos, location and preferred date, then the existing yellow free quote button. Keep all seven details in the editable draft only. Keep phone, email, address and the localised map below the action. Omit the duplicate WhatsApp number row on homepages. Keep the footer WhatsApp link separate. Keep the language strip “English & Chinese” / “中英文服務”. Keep the HK$980 minimum even for one item, price factors, combined collection savings, photo, four inclusions, advance price confirmation and both at-cost exceptions with receipts. In the WhatsApp draft, retain the full checklist. Include photos or video, dismantling, district with street and building, direct lift or transfer or no lift, stairs, parking availability and distance, and preferred moving or disposal date. Only hero, pricing and final yellow quote actions use the draft. Preserve general links and the separate unlisted-item enquiry. Keep the mobile shortcut at 48px with safe edge offsets. Test actual hit targets during and after scrolling past step 3, the checklist and the final action. Keep keyboard focus visible and the shortcut persistently tappable during scrolling and at rest, at least 12px from the right and bottom edges.


### Homepage accessibility (15D-AI-5C-4U)

This supersedes earlier yellow hover guidance on light homepage surfaces. Keep #AD5000 for normal text links and use --home-link-hover (#C44400) on white and cream for hover, with no underline or fill. Preserve brand yellow on dark surfaces, photographic tiles and quote buttons. Keep the Google review track a keyboard-focusable region labelled Google customer reviews / Google 客戶評論 with a visible focus outline. The language switch accessible names are 繁體中文 and EN — English, matching the visible 繁 and EN. Test settled pointer colours, focus outlines, Tab, arrow keys and both review controls. Preserve the 48px mobile shortcut and motion preferences.

### Homepage reviews and pointer feedback (15D-AI-5C-4V)

On both homepages below 880px, serve three recent reviews followed by three pinned reviews in one native swipe track before JavaScript runs. Keep pin markers, full review controls and circular navigation after hydration. Check first load without scripts, resize across 879/880px and verify the separate desktop pinned row.
For homepage service and guide cards with one destination, lift the card 3px with a light shadow, zoom its image 3% and move the action arrow 4px right over 200ms on fine pointer hover or keyboard focus. Keep headings dark and the action deep orange without underlines. Standalone arrow links move just the arrow. Preserve visible focus and disable motion for reduced motion. Leave photo tiles, reviews and informational panels alone. This homepage rule supersedes earlier action-only card guidance.

### Shared Google review link (15D-AI-5C-4X and 4Y)

On both homepages and all 41 service pairs use “Read all reviews →” and “查看所有評論 →” inside the existing Google profile link. Apply --text-link to the label and decorative arrow only, with --home-link-hover on hover and keyboard focus. Reuse the 4px homepage arrow movement and respect reduced motion. Keep the focus outline, rating, count, stars, Google artwork and individual review controls intact. Use the shared arrow in the rating and fallback states. Run npm run check:consistency -- --review-links on localhost to check all 84 pages, including pointer hover, keyboard focus and mobile reduced motion.

### Compact Google rating summary (15D-AI-5C-4Z)

On both homepages and the 41 bilingual service pairs, below 640px centre three rows independently. Pair the rating with five stars, then the live review count with the Google wordmark, then place the localised review link on its own row. Use 10px within pairs and 6px between rows. Keep the entire summary one accessible link. Retain the logo and link fallback when rating data is unavailable. At 640px and above keep the existing desktop row and spacing. Run the --review-links check at 320, 390, 450, 639, 640 and 1440px, measuring the visible elements including the SVG.

### Homepage simplicity (15D-AI-5C-4AA)

On / and /zh/首頁/ keep three short process steps. Bold only the step labels. Keep 10 minutes / 10 分鐘 and 1 hour / 1 小時 at body weight and together on one line, with the information and availability conditions and the 15–30 minute advance call. This applies only to the homepages. Retain delivery timing, separate collections before handover and the two-day West Kowloon restaurant example. Keep the one-truck family story, local workers’ experience, all 18 districts and village access guidance. Preserve guide previews, links, photos, skyline fades and award. Measure actual gaps around photos and banners before adjusting spacing. Check both languages with npm run check:consistency -- --homepages.


## Furniture Disposal clearance pages (15D-AI-5C-6K-1 through 6K-5)

This order supersedes earlier generic service instructions for /furniture-disposal/ and /zh/棄置傢俬/ only. Keep the Furniture Disposal and 棄置傢俬 H1s. Use 「由全屋清場到多件傢俬，最快即日上門清走。」 and its English equivalent. Keep smaller collections available with the HK$980 minimum. Prioritise full flats and offices, then shops, restaurants and warehouses before item links. Use exactly three steps on this pair only, overriding legacy four-step checks. Keep photos or video, room coverage, district and date in step one. Combine quoting and booking in step two, including the usual ten minutes and extra assessment time for larger jobs. Preserve conditional one-hour arrival, dismantling and the 15–30 minute call in step three. Keep other disposal processes unchanged. Retain two pricing paragraphs with the per-collection minimum and cost factors, three reviews and the trust strip. Put four accessible localised shortcuts before full flat clearance. Check all four anchors below the sticky header and the existing warehouse shelving photograph on mobile and desktop. Keep comparison photos with the office example and the award aligned with the content after warehouse clearance. Preserve recycling, service areas, ten FAQs, four related categories, guides and contact details.

Residential quotes use photos or video. Free inspections for large commercial and warehouse clearances depend on initial assessment. Review stock by type and quantity, racking and machinery individually. Keep access, time and disposal conditions. Retain the seven localised WhatsApp prompts and a keyboard-accessible checklist linked from step three.
Measure the hero rating, actions and four steps after fonts load. Check the checklist jump, keyboard focus, hover colours and reduced motion on both routes.


## Mobile category accordions on the eight main pages

On both homepages (14 categories), Furniture Disposal (4), Junk Removal (6) and Appliance Removal (4), keep two equal columns below 768px. Preserve the homepage disclosure, all icons, labels, localised destinations and native named details. Allow two-line labels without reducing type size. Keep each pair aligned, open one full-width panel below its row and keep the desktop layout from 768px unchanged.
Test Enter, Space, focus visibility and switching columns. Confirm the panel stays within the grid on both sides and the next row moves below it.

## Furniture Disposal operational copy (15D-AI-5C-6Q)

For /furniture-disposal/ and /zh/棄置傢俬/ only, supersede 6K machinery wording. Limit warehouse clearance to office furniture, standard shelving, packing materials and stock assessed by type and quantity. Assess large shelving access and loading individually. Keep Warehouse Moving independent. Keep three steps with careful handling, final checks with the customer or representative and free WhatsApp completion photos requested before work. Keep phased pickups and optional basic sweeping in the flat section. Keep ten FAQs with building access second and authorised attendance third.
Separate receipted parking and Discovery Bay entry fees from advance quotes for protective coverings and fixed fittings. Offer free formal quotes, invoices and company receipts to residential and commercial customers. Facility receipts depend on advance confirmation for dedicated truckloads. Keep three office item bullets and four commercial conditions covering conditional inspections, customer-arranged approvals, goods lifts and registration, advance insurance review and conditional hours. Use one yellow commercial CTA before the award matching the seven-point pricing draft. Check both languages, both unchanged homepages, --main-services and --process-audit without screenshots.

## Furniture Disposal final checks (15D-AI-5C-6S)

On the two main Furniture Disposal routes, keep Step 3 in two short parts. Preserve availability, one-hour arrival, the 15–30 minute call, dismantling, careful handling, the final check with the customer or representative and free WhatsApp completion photos requested before work. Keep formal quotes, company invoices and receipts free for residential and business customers with billing name and reference supplied in advance.
Scope reduced-motion instant anchor scrolling to the clearance article routes. Preserve standard smooth scrolling and both homepages. Test Enter from Step 3, immediate checklist expansion below the header and Tab to its summary in both languages. Run the localhost consistency and process audits without screenshots.

## Furniture Disposal simplicity (15D-AI-5C-6U)

This replaces the 6K, 6Q and 6S placement rules for the two main Furniture Disposal pages only. Keep three short steps including conditional timing, the advance call and a final check. Keep the minimum, inclusions, receipted charges, advance quotes for protection and fixed items, residential and commercial examples, and eligibility for free site visits visible. Go directly from the item heading to the furniture cards. Keep three commercial disclosures before the yellow quote action and two after recycling for documentation and alternative disposal. Use native details with keyboard focus and server-rendered content. Verify the refuse-point photo, FEHD links and 1088px layout with the last disclosure open.
Keep ten single-question FAQs. Put phased pickup availability and separate quotes in answer 2, authorised access, final checks and free completion photos requested before work in 3, and careful handling, heavy tops and separately priced protection in 7. Keep room, office, restaurant route and warehouse stock and loading instructions in the quote checklist. Preserve the seven WhatsApp prompts and reduced-motion behaviour.
Compare visible main text and height at 390 × 844 with disclosures closed. Keep the homes, metadata, links, images and service graph protected. Test expanded rows, keyboard and mobile overflow in both languages, then run the default, --main-services and --process-audit localhost checks. Preserve factual conditions over numerical length goals.

## Furniture Disposal layout (15D-AI-5C-6W)

These rules supersede earlier placement instructions on both Furniture Disposal routes only. Keep the three-step process and all seven WhatsApp prompts. Follow 6Y for quote and contact placement. Leave both homepages unchanged.

Keep all four clearance anchors without the detached shortcut strip. Follow reviews with one flat clearance photo and three compact text rows, the 12-second video and sweep conditions. Match warehouse to restaurant scale (1088px maximum), with the warehouse photo on the left on desktop. Follow the warehouse section with the 6Y commercial feature.

## Furniture Disposal catalogue (15D-AI-5C-6X)

On both main Furniture Disposal pages use No Hidden Fees / 無隱藏收費 and retain the parking and Discovery Bay exceptions. Use the commercial layout specified in 6Y. Show eight tiles covering all nine furniture services, with outdoor furniture and pool tables last. Keep mattress types and box springs in the furniture section. Other Items We Collect / 可一併清走的物品 covers appliances, fitness equipment, household items and electronics in that order. Preserve both homepages and their full catalogues. Check --categories after changes.

Check eight furniture tiles in two columns below 1024px and four from 1024px. Test mattress and bed frame destinations independently. Verify mobile order, desktop alignment, keyboard expansion, and localised contact links without screenshots. Run the default consistency, --main-services and --process-audit checks before release.

## Furniture Disposal enquiry flow (15D-AI-5C-6Y)

On the two main Furniture Disposal routes these requirements supersede earlier checklist, commercial, FAQ and contact guidance. Keep the three steps and adjacent photo, with no extra quote checklist or jump. Retain all seven WhatsApp fields. Place residential remote quotes, work area photos, handover deadlines, stock assessment, access and hygiene details where they apply.

Use the existing office quotation photograph in Commercial Clearances / 商業清場安排. Centre the section at 1088px maximum, stacking below 960px. Retain conditional free site visits, advance out-of-hours requirements, crew and vehicle information and a commercial quote link. Customers arrange approvals, lift bookings and registration. Keep insurance checks in FAQ 7 and shop access filming advice in the commercial quote disclosure. Keep the nine approved FAQs.

Keep bookcases and dressers with wardrobes and baby grand and digital models with pianos. Keep one short WhatsApp enquiry under the grid. Check the linked piano and mattress pages for keyboard, organ, box spring and mattress material coverage. Match the homepage contact button using the furniture draft and show the phone once in contact facts. Keep the homepages unchanged. Test FAQ keyboard controls, quote destinations, image loading and responsive layout on localhost without screenshots.

## Furniture Disposal interactions (15D-AI-5C-6AA)

These rules supersede older hover guidance on /furniture-disposal/ and /zh/棄置傢俬/ only. Keep both homepages unchanged. On the hero, View Pricing / 查看收費 is white with a persistent underline and turns #FBBA25 on hover, focus or press. Keep a visible focus ring and language switch feedback. On light surfaces use #AD5000 to #C44400 for text links. Service areas, more FAQs and all articles use transparent arrow links with at least 44px targets. Preserve the outlined pricing button, yellow quote actions and category styles.

Use one native link covering each single-destination furniture card. Keep the two independent bed and mattress links with no full-card target. Match homepage guide motion on guide cards and all eight furniture cards, including Beds and mattresses. Centre the final WhatsApp button under the Contact Us heading in both languages at every width. Lift 3px, deepen shadow and zoom the image 3% over 200ms on fine-pointer hover and keyboard focus. Keep headings and descriptions stable. Give touch users press feedback, preserve carousel swiping and suppress motion for reduced-motion users.

Test pointer hit targets on photos, both bed links, link colours after transitions, keyboard focus, arrow movement, reduced motion and mobile taps. Run check:consistency and --main-services on localhost without screenshots. A colour change alone does not verify a card interaction.

## Homepage and Furniture Disposal hover consistency (15D-AI-5C-6AB)

On both language pairs this supersedes earlier hover colours. On light surfaces secondary links, review links and guide actions change from deep orange (#AD5000) to burnt orange (#C44400) without underlines. Move guide arrows 4px once and disable motion with reduced motion. Preserve hero and photo feedback, quote buttons and other routes. Hover or press changes language text to brand yellow or desktop flag opacity to 0.8 without a yellow border. Keep the white keyboard focus outline. Test pointer, touch and focus on localhost.

## Homepage and Furniture Disposal interaction review (15D-AI-5C-6AC)

Review each section for hierarchy and spacing, typography and colour, hover/focus/touch feedback, desktop and mobile layout, and parity with the localised homepage. Match language text to View Pricing on hover (#FBBA25), with no pointer border. Keep desktop flags at 80% on hover and preserve keyboard outlines. Inventory every directional text link including expanded FAQs. Verify the arrow itself moves 4px once on hover and keyboard focus, with no movement under reduced motion. Keep 16px below recycling cards before receipts on mobile and 24px from 768px. Measure the visible gap on both routes. Use #C44400 for secondary link hover with a subtle .45px currentColor text shadow for emphasis without reflow.

## Full review buttons (15D-AI-5C-6AD)

On both homepages and Furniture Disposal pages, keep full review dialog buttons deep orange (#AD5000). On fine pointer hover use burnt orange (#C44400) with a .45px currentColor text shadow, no underline, arrow or layout shift. Preserve keyboard outlines and focus return after Escape. Test available long reviews at 390px and 1440px. Short reviews need no button. Keep the separate Read all reviews navigation arrow.

## Furniture Disposal hero pricing links

Keep the 0.2em-offset underline visible in every state on both hero pricing links. Verify white at rest, brand yellow on hover, press and keyboard focus, and a visible keyboard outline at mobile and desktop widths. The separate outlined pricing buttons remain without underlines.

## Furniture Disposal customer FAQs

Keep nine direct questions in both languages, covering full-flat timing, staged collection, attendance, built-ins, oversized furniture, stairs, office approvals, moving with disposal and office reinstatement in that order. Preserve customer responsibility for bookings, separate quotes, handover deadlines, access, consent and protection conditions. Keep the conditional one-hour arrival in the process, single-item and multi-truck minimums in pricing, and disconnection limits with one localised service link in the appliance accordion. Test all nine disclosures, the appliance panel and narrow layouts. Leave homepage FAQs unchanged.

## Furniture Disposal simplification (15D-AI-5C-6AJ)

For both main Furniture Disposal routes, this replaces earlier process, pricing and commercial copy rules. Protect both homepages. Keep three steps, the qualified 10-minute estimate, larger-job exception, scheduling, conditional one-hour arrival, 15–30 minute call and final check. Preserve the seven-field WhatsApp draft and keep contact copy short.

- Keep HK$980, the one-item minimum, grouping benefit, four inclusions and advance price confirmation visible. Use one short introductory paragraph. Put price factors, separate-day minimums, same-day truckloads, parking and Discovery Bay receipts, built-ins, fixed fittings and protective coverings inside #clearance-fees. Keep the hero jump distinct from Full Pricing Guide / 查看服務收費.
- Keep flat, office, restaurant and warehouse introductions short. Retain the handover examples, office exclusions, restaurant evidence and warehouse mini-storage example. Keep one commercial photo, three conditions and one CTA. Use #commercial-quote-details for work area photos, deadlines, building restrictions, filming the loading route, stock quantities and large shelving assessment. Avoid repeating instructions elsewhere.
- Keep nine FAQs. Residential remote-only quotes belong in FAQ 1, fixed fitting exclusions in FAQ 4, narrow access, cutting consent and protection in FAQ 5, and approvals and insurance in FAQ 7. Preserve all service, recycling, donation and FEHD links and both guide cards.
- Check all five information disclosures closed and open, price visibility, keyboard operation, mobile reading order, aligned text and images, two-column mobile cards and unchanged font sizes. Compare the rendered pages and links with both homepages without screenshots.

## Bilingual service voice (15D-AI-5C-6AK)

- Use the approved homepage in each language as the voice reference for all service pages. Read the whole page aloud as a helpful WhatsApp reply. Give each section one customer decision. Lead with what we can do and use short, direct sentences, natural contractions and everyday Hong Kong Traditional Chinese with 你、我們、師傅. Adapt each language independently.
- Prefer “We’ll confirm the price before we start” and “開工前，我們會先跟你確認收費”. Avoid bureaucratic filler, forced friendliness, sales promises and repeated photo requests. Put specialist instructions once beside the relevant quote details.
- Check purpose, tone, simplicity, repetition, mobile readability, next action, search relevance and factual accuracy from hero through contact, including expanded answers. Keep exact prices, exceptions, assessment conditions, deadlines and customer responsibilities. Preserve customer quotations and formal terms where precision matters.
- Review the checker’s editorial prompts for formal phrasing, long sentences and duplication in context. They are advisory. Report human editorial findings separately from technical results. Verify both languages against their homepages before sign-off.

## Furniture Disposal clearance layout

- On both main Furniture Disposal pages keep two residential blocks. Group the 12-second video and free basic sweep on request with handover. Exclude professional cleaning. Combine one or more items, indoor pickup and leaving other belongings in place in the second block.
- Keep four office collection categories, the confidential document exclusion, relocation and reinstatement links and before/after evidence visible. Group dismantling, signs, carpet and adhesive exclusions and separate quotes for coordinated services in #office-dismantling. Use the standard collapsed disclosure. Check keyboard operation and wrapping in both languages, including the open state.
- Place Furniture We Collect / 常見棄置傢俬種類 immediately after customer reviews and before Full Flat Clearance / 全屋清場 on both main Furniture Disposal routes. Keep all eight cards and the enquiry link together.
- In both Furniture Disposal receipt disclosures, separate free formal quotes, invoices and Speedy Move receipts for homes and businesses from disposal facility receipts. Request the billing name and any reference in advance. For dedicated truckloads, ask customers to check facility receipt availability before booking. Never promise a facility receipt or imply it is free.

### Junk Removal — 15D-AI-5C-9C through 9K

- On /junk-removal/ and /zh/清理垃圾/ preserve the existing H1, title, canonical, paired language, hero image and Service graph. Keep friendly, direct wording for mixed items and full property jobs. Do not copy furniture-only promises. Use the shared rating, four homepage benefits and Trusted By strip. Check the rating against the live review source.
- Keep three steps, HK$980 pricing, three reviews, six linked item cards (two columns below 1024px, three above), then home, office and warehouse clearance. Preserve commercial arrangements, the storage film and both flat videos, compact HKCT mark, disposal guidance, service areas, eight single-question FAQs, six categories with 27 specialist links, two localised guides and one centred contact action.
- Keep the same-day minimum distinct from separate dates. Retain disclosed access, packing, extra materials, receipt costs, stock and machinery assessment, data exclusions, prohibited items, customer-managed building arrangements and basic sweeping limits. Residential quotes are remote only. Large commercial site visits depend on assessment. Never guarantee a disposal facility receipt.
- Keep the seven prompts in the three localised WhatsApp quote links. Avoid a second visible checklist. Check full-card pointer and keyboard interaction, reduced motion, arrow feedback, expanded disclosures, mobile wrapping, image loading and alignment on both routes. Run npm run check:consistency -- --junk and review shared surfaces after shared edits. Treat historical four-step and separate checklist instructions as superseded for this pair only.

### Junk Removal mobile actions (15D-AI-5C-9M)

Keep the English same-day availability sentence with the existing process conditions. Preserve the Chinese hero independently. Keep all six descriptive item actions at normal type size. Group only the last word with its arrow and allow earlier words to wrap. Verify actual line positions on both routes with npm run check:consistency -- --junk. Reject isolated arrows, split English words, clipped labels or more than three action lines. Keep row alignment, whole-card interaction and reduced-motion support.

### Junk Removal and Furniture Disposal comparison (15D-AI-5C-9N)

Use the corresponding Furniture Disposal page as the visual reference for each Junk Removal language. Run npm run check:consistency -- --junk on localhost without screenshots. Compare the logo strip to process gap, centred steps and photo, step numbers, pricing photo and text order, quote controls, card type, FAQs, award, guides and contact. Preserve the Chinese hero, localised content, destinations and service-specific photos. Keep six Junk Removal cards in two columns below 1024px and three above, with each arrow beside its final word.

Keep both full-flat comparison videos side by side even at 320px. Use equal columns, uncropped 9:16 footage, native inline controls with fullscreen available and captions below. Verify the actual rendered bounds against the reference and check narrow widths for clipping. Keep Furniture Disposal unchanged when aligning Junk Removal.

### Junk Removal controls (15D-AI-5C-9O)

Reserve yellow for quote actions. Centre the final WhatsApp action under the contact introduction on desktop and mobile. Use an outline for secondary pricing beside a quote, keeping the hero pricing link underlined. Use deep orange arrow links for service areas, more FAQs and all articles. Keep donation resources deep orange inline links. Guide cards need an independent arrow span and the shared 40px white circular mobile controls with 16px icons.

Run the focused --junk comparison in both languages, including 503px. Check actual control backgrounds, generated arrows, dimensions, contact alignment and award size against Furniture Disposal. Test pointer hover after transitions, keyboard focus and both carousel directions. Preserve reduced motion. Checking heading fonts alone cannot establish control consistency.

### Section coverage and regression tests (15D-AI-5C-9P)

Compare both Junk Removal routes to their localised homepage and Furniture Disposal references with npm run check:consistency -- --junk. Inventory the rendered header, headings, benefits, logos, award and footer in order. Investigate any new, missing or reordered section before updating the inventory. For each section report PASS, INTENTIONAL with reason, REVIEW for unverified items or FAIL. Do not sign off unresolved differences. Check the content and purpose separately from the measurements.

Compare actual controls and card surfaces, icons, headings, alignment, padding, gaps, image ratios and stacking. Use the shared .furniture-routes treatment for the three disposal outcomes, with the refuse point photo in the second disposal accordion. Keep 16:9 guide images. Retain service-specific hero, clearance examples, video format and catalogue size. Validate missing-icon, background, heading alignment, column and spacing regressions only in disposable browser DOM. Never change the reference pages or relax baselines to match a failing target.


### Appliance Removal parent pair (15D-AI-5C-10C–10O)

Use Furniture Disposal as the reference for /appliance-removal/ and /zh/棄置電器/. Keep both SEO titles and all specialist destinations unchanged. Use 棄置 + item for all ten Chinese appliance card links, 上門清走 in service copy, 嵌入式焗爐及蒸焗爐拆卸 and 了解焗爐棄置服務 for the fitted oven section. Reserve 回收 in body copy for actual recycling, government programmes and educational content. For paid removal services never imply a buyback. Keep short English appliance examples and test rendered text with wrapping spans. Centre each card in the viewport and wait for both link hover and the completed lift in pointer tests. Describe water heaters as items we collect (一併清走), never as a buyback or 熱水爐回收服務 offer. Explicitly state in the FAQ that collection is paid and we do not buy used appliances or scrap. Keep specialist disconnection guidance. Retain toasters, heaters, humidifiers, blenders, wine fridges, fridge types, TV types, accessories and scanners in the expandable examples below the ten appliance cards. Lead with paid collection from HK$980, conditional same-day availability and a free quote. Preserve commercial assessment, specialist disconnection limits and the distinction between paid removal and eligible free recycling. Never promise scrap purchases, installation or universal recycling.

Keep the live rating, four benefits, Trusted By, three timed steps, pricing, reviews, ten linked cards (two per mobile row, four on wide screens), fitted appliances, three disposal outcomes, coverage, ten single-question FAQs, Other Items We Collect / 其他可一併清走的物品 (傢俬、床褥、家居雜物、健身器材) in a two-by-two mobile grid with four expandable panels, three guides and one centred contact action. Keep all seven quote prompts in WhatsApp. Use friendly Hong Kong wording, localised links, real card hover and keyboard focus. Check both routes using npm run check:consistency -- --appliance without screenshots. Preserve specialist page exceptions and all release safeguards.

For 10M, measure the pricing, recycling and guide grids themselves against Furniture Disposal. Centre them at 1,088px maximum. Check three cream outcome cards side by side on desktop and stacked on phones. Compare computed process, pricing and contact typography. Check the last two appliance tiles share a desktop row. Hover both phone and email, including their icons, and verify deep orange (#ad5000) after transitions. Keep focus visible.

Keep the minimum and extra charges visible. Put all cost factors in the expandable price breakdown. Retain the short water heater list, specialist connection and commercial assessment FAQs, conditional free site visit, window and split AC differences, replacement installation limits and localised #weee guide links. Verify guide anchors and describe the actual furniture pricing destination. Keep the two parent pages separate from individual appliance services.
