# Complete profile

**Reference:** `UX/images/stitch_zagi_construction_monitor 2/complete_profile/code.html`

## Layout
- Centered card `max-width 440`, `rounded-xl` (12px)
- Padding: header `pt-xl pb-md`, form `px-lg pb-xl`, gap `gap-lg` (24px)
- Ambient blobs: primary-fixed 30% blur, secondary-container 20% blur

## Colors (tailwind config)
- `primary` #964900, `primary-container` #f57c00
- `secondary` #4c56af, `on-secondary-fixed` #000767
- `surface` #f9f9f9, `surface-container-lowest` #ffffff
- `outline-variant` #dec1af, `error` #ba1a1a

## Typography
- Title: `headline-md` 24/32 (mobile uses same in HTML)
- Subtitle: `body-md` 14/20 `on-surface-variant`
- Labels: `label-md` 11/16
- CTA: `label-lg` on `primary-container` background

## Components
- Icon circle: 64×64, `primary-container/20` fill
- Inputs: `py-[14px]`, `rounded-lg` (8px), left icon `pl-[36px]`
- Role cards: 120px height, `border-2`, selected orange or navy accent
- Primary button: `h-12` (48px), `rounded-full`, shadow orange 15%

## Mobile only
- Ignore `md:` breakpoints and tablet padding
