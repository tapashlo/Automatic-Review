# Tone Customization Interface - Visual Guide

## Main Tone Customizer Component

```
┌─────────────────────────────────────────────────────────────┐
│  ✨ Customize Your Tone                    [Preview Button] │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ℹ️  Adjust these sliders to define your brand's voice.     │
│     All future responses will match these settings.          │
│                                                               │
├─────────────────────────────────────────────────────────────┤
│  👔 Formality                          [Very Casual]         │
│  ─────●────────────────────  [Min][Medium][Max]             │
│  1              5              10                            │
│                                                               │
│  ✨ Enthusiasm                          [Warm]              │
│  ──────────●───────────────  [Min][Medium][Max]             │
│  1              5              10                            │
│                                                               │
│  💙 Empathy                            [Empathetic]          │
│  ─────────────●────────────  [Min][Medium][Max]             │
│  1              5              10                            │
│                                                               │
│  📝 Length                             [Moderate]            │
│  ──────────●───────────────  [Min][Medium][Max]             │
│  1              5              10                            │
│                                                               │
├─────────────────────────────────────────────────────────────┤
│  Quick Presets                                               │
│  ┌───────────┐ ┌───────────┐ ┌───────────┐ ┌───────────┐  │
│  │    🤗     │ │    💼     │ │    🎉     │ │    💙     │  │
│  │ Friendly  │ │Professional│ │Enthusiastic│ │ Empathetic│ │
│  │Casual &   │ │ Formal &  │ │Energetic & │ │ Caring &  │ │
│  │  warm     │ │  polished │ │  upbeat    │ │  personal │ │
│  └───────────┘ └───────────┘ └───────────┘ └───────────┘  │
│                                                               │
├─────────────────────────────────────────────────────────────┤
│  Your Current Tone Profile                                   │
│  Casual • Warm • Empathetic • Moderate                      │
└─────────────────────────────────────────────────────────────┘
```

## Preview Response Component

```
┌─────────────────────────────────────────────────────────────┐
│  ✓ Preview Responses                                         │
├─────────────────────────────────────────────────────────────┤
│  Here's how your responses will look with your current tone: │
│                                                               │
│  ┌───────────────────────────────────────────────────────┐  │
│  │ 5⭐ REVIEW                           142 characters    │  │
│  │                                                         │  │
│  │ "Amazing service! Super clean machines and friendly    │  │
│  │  staff!"                                               │  │
│  │                                                         │  │
│  │ Hi there! We're so happy you had a great experience!  │  │
│  │ Our team works hard to keep everything spotless, and  │  │
│  │ we love hearing it shows. Come back anytime! 😊       │  │
│  └───────────────────────────────────────────────────────┘  │
│                                                               │
│  ┌───────────────────────────────────────────────────────┐  │
│  │ 3⭐ REVIEW                           156 characters    │  │
│  │                                                         │  │
│  │ "Decent place, but can get crowded on weekends."      │  │
│  │                                                         │  │
│  │ Thank you for your feedback! We understand weekends   │  │
│  │ can be busy. We're working on ways to improve the     │  │
│  │ experience during peak times. We hope you'll give us  │  │
│  │ another try!                                           │  │
│  └───────────────────────────────────────────────────────┘  │
│                                                               │
│  ┌───────────────────────────────────────────────────────┐  │
│  │ 1⭐ REVIEW                           198 characters    │  │
│  │                                                         │  │
│  │ "Terrible experience. Machine ate my money and staff  │  │
│  │  was unhelpful."                                       │  │
│  │                                                         │  │
│  │ We're truly sorry to hear about your experience, and  │  │
│  │ this is not the service we aim to provide. We'd love  │  │
│  │ to make this right. Please contact us at [phone] so   │  │
│  │ we can refund you and address the machine issue. We   │  │
│  │ value your business.                                   │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

## Mobile View (Collapsed)

```
┌─────────────────────────┐
│ ← Tone Settings         │
│   MyLaundromat          │
├─────────────────────────┤
│ ✓ Tone settings saved   │  ← Toast notification
├─────────────────────────┤
│ ✨ Customize Your Tone  │
│              [Preview]  │
├─────────────────────────┤
│ ℹ️ Adjust sliders to    │
│ define your brand voice │
├─────────────────────────┤
│ 👔 Formality    Casual  │
│ ──●────────────────────│
│                         │
│ ✨ Enthusiasm    Warm   │
│ ─────●─────────────────│
│                         │
│ 💙 Empathy  Empathetic  │
│ ───────●───────────────│
│                         │
│ 📝 Length    Moderate   │
│ ─────●─────────────────│
│                         │
├─────────────────────────┤
│ Quick Presets           │
│ ┌──────┐  ┌──────┐     │
│ │  🤗  │  │  💼  │     │
│ │Friend│  │ Prof │     │
│ └──────┘  └──────┘     │
│ ┌──────┐  ┌──────┐     │
│ │  🎉  │  │  💙  │     │
│ │Enthus│  │Empath│     │
│ └──────┘  └──────┘     │
├─────────────────────────┤
│ Your Tone Profile       │
│ Casual • Warm •         │
│ Empathetic • Moderate   │
└─────────────────────────┘
```

## Tone Slider States

### Example 1: Very Casual Setup
```
Formality:    ●─────────────────────  (2/10) Very Casual
Enthusiasm:   ────────●───────────────  (8/10) Excited  
Empathy:      ─────────●──────────────  (7/10) Empathetic
Length:       ───●────────────────────  (3/10) Concise

Result: "Hey Sarah! 😊 We're SO pumped you loved it! Can't wait to see you again soon!"
```

### Example 2: Professional Formal Setup
```
Formality:    ──────────────────●────  (9/10) Highly Formal
Enthusiasm:   ────●───────────────────  (4/10) Measured
Empathy:      ──────●─────────────────  (6/10) Caring
Length:       ──────────●─────────────  (8/10) Detailed

Result: "Dear Ms. Johnson, We sincerely appreciate your feedback regarding 
your recent visit. We are pleased to learn that our facility met your 
expectations. Should you require any further assistance, please do not 
hesitate to contact us."
```

### Example 3: Balanced (Default)
```
Formality:    ──────●─────────────────  (5/10) Balanced
Enthusiasm:   ──────●─────────────────  (5/10) Warm
Empathy:      ────────●───────────────  (7/10) Empathetic
Length:       ──────●─────────────────  (5/10) Moderate

Result: "Thank you for your review, John. We're glad you had a good 
experience with us. We look forward to serving you again!"
```

## Interactive Features

### Slider Interaction
- **Tap and drag** on mobile
- **Click and drag** on desktop
- **Keyboard arrows** for fine-tuning (desktop)
- **Quick preset buttons** for instant adjustment
- **Real-time label updates** showing current value
- **Color-coded progress** on slider track

### Preview Generation Flow
1. User adjusts sliders
2. Clicks "Preview" button
3. Loading spinner appears
4. Backend generates 3 sample responses (5⭐, 3⭐, 1⭐)
5. Preview cards appear with:
   - Original sample review
   - AI-generated response
   - Character count
   - Rating indicator

### Save Behavior
- **Auto-save** after 500ms of no slider movement
- **Success toast** notification appears
- **Settings persist** immediately
- **All new reviews** use updated settings

## Color Scheme

- **Formality slider**: Blue gradient (#3B82F6)
- **Enthusiasm slider**: Purple gradient (#A855F7)
- **Empathy slider**: Pink gradient (#EC4899)
- **Length slider**: Green gradient (#10B981)

## Accessibility Features

- High contrast text
- Large touch targets (44px minimum)
- Clear labels and descriptions
- Keyboard navigation support
- Screen reader friendly
- Color-blind safe palette
