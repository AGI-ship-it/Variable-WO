"""Foundations of the Variable Work Orders design system.
Values come from src/design/colors.ts, src/App.tsx and src/index.css in the app."""

# App palette step -> design-system step (the skill uses 50..950, the app 50..1000)
SCALES = {
    # purple. 400, 700 and 950 are in-between steps the app does not have
    "primary": {"50": "#F9F0FF", "100": "#F1E4FB", "200": "#E9D5FB", "300": "#C467FF", "400": "#AF33FF", "500": "#9B00FF",
                "600": "#7200BB", "700": "#590090", "800": "#410266", "900": "#30004F", "950": "#210036"},
    "secondary": {"50": "#DFF8FA", "200": "#8AEDF4", "400": "#1DCEDA", "600": "#00829B", "700": "#005F74", "800": "#00495D", "900": "#003347"},
    "info": {"50": "#DFF8FA", "200": "#8AEDF4", "400": "#1DCEDA", "600": "#00829B", "700": "#005F74", "800": "#00495D", "900": "#003347"},
    "neutral": {"50": "#FAFAFA", "100": "#F4F4F5", "200": "#E4E4E7", "300": "#D4D4D8", "400": "#A1A1AA", "500": "#71717A",
                "600": "#52525B", "700": "#3F3F46", "800": "#27272A", "900": "#18181B", "950": "#09090B"},
    "success": {"50": "#E6EDDD", "200": "#D7F387", "400": "#B2D945", "600": "#4E7C0F", "800": "#365314", "950": "#2A3800"},
    "warning": {"50": "#FFF4E4", "200": "#FED7AA", "400": "#FFAD41", "500": "#FF9411", "600": "#BB3F03", "800": "#781E00"},
    "error": {"50": "#FFF1F2", "600": "#D63330", "700": "#B82A27"},
    "magenta": {"50": "#FEF0F9", "200": "#FC98DA", "400": "#F148B7", "600": "#DE0090", "700": "#AC0080", "900": "#700052"},
    "gold": {"200": "#E9DDD2", "400": "#B5A290", "600": "#8A725D", "700": "#68594B", "900": "#46270B"},
}

CONFIG = {
    "name": "Variable Work Orders Design System",
    "short_name": "Variable Work Orders",
    "organization": "Al Ghurair FM",
    "version": "1.0.0",
    "status": "Beta",
    "tagline": "Foundations, components and patterns for the variable work order app, from new lead to job code.",
    "class_prefix": "vwo",
    "logo": "src/brand/logo.svg",
    "portal": {"band": "brand"},
    "hero": {"tone": "brand"},
    "colors": {"primary": "#410266", "secondary": "#00829B", "neutral": "#71717A", "success": "#4E7C0F",
               "warning": "#BB3F03", "error": "#D63330", "info": "#00829B"},
    "color_scales": SCALES,
    "fonts": {"heading": "Outfit", "body": "Inter", "body_fallback": "", "mono": "Geist Mono", "arabic": "Almarai", "load_google_fonts": True},
    "shape": {"radius": "md", "base_size": 16},
    "radius_px": {"sm": 6, "md": 10, "lg": 14, "xl": 18},
    "style": {"preset": "soft", "btn_radius": "999px", "btn_weight": 600, "border_width": "1px", "density": "comfortable",
              "card_border": "1px solid var(--neutral-200)",
              "card_shadow": "0 1px 3px rgb(0 0 0/.04),0 4px 14px rgb(0 0 0/.04)", "card_shadow_hover": "0 1px 3px rgb(0 0 0/.06),0 8px 20px rgb(0 0 0/.07)"},
    "extra_tokens": {
        "text": "#2A2320", "text-muted": "#66574F", "text-primary": "#2A2320", "text-secondary": "#3F3F46", "text-tertiary": "#66574F",
        "control-height": "38px", "control-fill": "var(--neutral-100)", "magenta-25": "#FFF8FC",
        "font-heading": "'Dirham','Outfit',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif",
        "font-body": "'Dirham','Inter',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif",
        "varia-surface": "linear-gradient(135deg,var(--primary-50) 0%,var(--magenta-25) 100%)",
    },
    "icons": {"library": "lucide", "size": 18, "stroke_width": 1.75},
    "rtl": True,
    "locale": {"country": "United Arab Emirates", "phone_code": "+971", "phone_example": "+971 50 123 4567", "currency_code": "AED",
               "currency_symbol": "⃃", "national_id_name": "Emirates ID", "national_id_format": "784-0000-0000000-0", "date_format": "DD/MM/YYYY"},
    "app_shell": {"product": "Variable Work Orders", "layout": "sidebar", "found": True, "sources": ["shell/TopBar.tsx", "shell/Sidebar.tsx"],
                  "nav": [{"label": "Dashboard", "icon": "layout-dashboard"}, {"label": "Recent", "icon": "clock"}, {"label": "Pinned", "icon": "pin"}, {"label": "Leads", "icon": "target"}],
                  "header": {"search": True, "notifications": True, "help": True, "avatar": True, "language": False},
                  "sidebar_width": 232, "header_height": 52, "avatar_initials": "S"},
    "content": {
        "principles": [
            ["Next step first", "Every screen says what to do next and what is blocking it."],
            ["One lead, one record", "Request, quote, PO and job code stay on the same page from start to finish."],
            ["Varia suggests, people decide", "AI drafts are marked, open to edit, and never sent on their own."],
            ["Dense but calm", "Small type and tight rows, with colour kept for status and the main action."],
        ],
        "timeline": [["1.0", "First release", "Theme and components taken from the Variable Work Orders prototype."]],
    },
}
