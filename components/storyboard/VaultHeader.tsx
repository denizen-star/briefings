import type { StoryboardTheme } from "@/lib/storyboard-theme";

type VaultHeaderProps = {
  title:        string;
  clientName?:  string | null;
  description?: string | null;
  theme:        StoryboardTheme;
};

type HeaderBaseProps = VaultHeaderProps;

export default function VaultHeader(props: VaultHeaderProps) {
  switch (props.theme.template) {
    case "sketchbook":    return <SketchbookHeader {...props} />;
    case "metropolis":   return <MetropolisHeader {...props} />;
    case "placard":      return <PlacardHeader {...props} />;
    case "deck-centered": return <DeckCenteredHeader {...props} />;
    case "deck-sidebar":  return <DeckSidebarHeader {...props} />;
    default:             return <MastheadHeader {...props} />;
  }
}

function MastheadHeader({ title, clientName, description, theme }: HeaderBaseProps) {
  return (
    <header
      style={{
        padding:   "64px 24px 48px",
        textAlign: "center",
        background: theme.page_bg,
      }}
    >
      {clientName && (
        <p
          style={{
            fontSize:      "0.6875rem",
            fontWeight:    600,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            color:         theme.title_color,
            opacity:       0.5,
            marginBottom:  "10px",
          }}
        >
          {clientName}
        </p>
      )}
      <h1
        style={{
          fontSize:     "clamp(1.875rem, 5vw, 3.25rem)",
          fontWeight:   700,
          color:        theme.title_color,
          lineHeight:   1.05,
          letterSpacing: "-0.015em",
          marginBottom: description ? "16px" : 0,
        }}
      >
        {title}
      </h1>
      {description && (
        <p
          style={{
            fontSize:   "0.9375rem",
            color:      theme.title_color,
            opacity:    0.6,
            maxWidth:   "520px",
            margin:     "0 auto",
            lineHeight: 1.65,
          }}
        >
          {description}
        </p>
      )}
    </header>
  );
}

function SketchbookHeader({ title, clientName, description, theme }: HeaderBaseProps) {
  return (
    <header style={{ padding: "48px 24px 36px", background: theme.page_bg }}>
      <div style={{ maxWidth: "720px" }}>
        {clientName && (
          <p
            style={{
              fontSize:      "0.6875rem",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color:         theme.title_color,
              opacity:       0.4,
              marginBottom:  "8px",
            }}
          >
            {clientName}
          </p>
        )}
        <h1
          style={{
            fontSize:     "clamp(1.5rem, 4vw, 2.5rem)",
            fontWeight:   600,
            color:        theme.title_color,
            lineHeight:   1.1,
            letterSpacing: "-0.01em",
            marginBottom: description ? "12px" : "20px",
          }}
        >
          {title}
        </h1>
        {description && (
          <p
            style={{
              fontSize:     "0.875rem",
              color:        theme.title_color,
              opacity:      0.6,
              lineHeight:   1.7,
              marginBottom: "20px",
            }}
          >
            {description}
          </p>
        )}
        <div
          style={{
            width:      "36px",
            height:     "2px",
            background: "var(--color-accent)",
          }}
        />
      </div>
    </header>
  );
}

function MetropolisHeader({ title, clientName, description, theme }: HeaderBaseProps) {
  return (
    <header
      style={{
        padding:      "64px 24px 40px",
        background:   theme.page_bg,
        borderBottom: `1px solid ${theme.title_color}18`,
      }}
    >
      <div
        style={{
          display:        "flex",
          alignItems:     "flex-end",
          justifyContent: "space-between",
          gap:            "24px",
          flexWrap:       "wrap",
        }}
      >
        <h1
          style={{
            fontSize:     "clamp(2.25rem, 6vw, 4.5rem)",
            fontWeight:   800,
            color:        theme.title_color,
            lineHeight:   1.0,
            letterSpacing: "-0.025em",
            margin:       0,
          }}
        >
          {title}
        </h1>
        {clientName && (
          <div style={{ flexShrink: 0, paddingBottom: "4px" }}>
            <p
              style={{
                fontSize:      "0.6875rem",
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                color:         theme.title_color,
                opacity:       0.45,
                margin:        0,
              }}
            >
              {clientName}
            </p>
          </div>
        )}
      </div>
      {description && (
        <p
          style={{
            marginTop:  "18px",
            fontSize:   "0.9375rem",
            color:      theme.title_color,
            opacity:    0.6,
            maxWidth:   "640px",
            lineHeight: 1.65,
          }}
        >
          {description}
        </p>
      )}
    </header>
  );
}

function PlacardHeader({ title, clientName, description, theme }: HeaderBaseProps) {
  return (
    <header
      style={{
        padding:        "48px 24px",
        background:     theme.page_bg,
        display:        "flex",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          display:       "inline-flex",
          flexDirection: "column",
          alignItems:    "center",
          padding:       "32px 40px",
          borderRadius:  "var(--radius-card, 8px)",
          border:        `1px solid ${theme.title_color}18`,
          textAlign:     "center",
          minWidth:      "280px",
        }}
      >
        {clientName && (
          <p
            style={{
              fontSize:      "0.625rem",
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              color:         theme.title_color,
              opacity:       0.4,
              marginBottom:  "8px",
            }}
          >
            {clientName}
          </p>
        )}
        <h1
          style={{
            fontSize:   "clamp(1.25rem, 3vw, 2rem)",
            fontWeight: 700,
            color:      theme.title_color,
            lineHeight: 1.15,
          }}
        >
          {title}
        </h1>
        {description && (
          <p
            style={{
              fontSize:   "0.8125rem",
              color:      theme.title_color,
              opacity:    0.6,
              marginTop:  "10px",
              lineHeight: 1.6,
            }}
          >
            {description}
          </p>
        )}
      </div>
    </header>
  );
}

function DeckCenteredHeader({ title, clientName, description, theme }: HeaderBaseProps) {
  return (
    <header
      style={{
        minHeight:      "52vh",
        display:        "flex",
        flexDirection:  "column",
        alignItems:     "center",
        justifyContent: "center",
        padding:        "64px 24px",
        textAlign:      "center",
        background:     theme.page_bg,
      }}
    >
      {clientName && (
        <p
          style={{
            fontSize:      "0.6875rem",
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            color:         theme.title_color,
            opacity:       0.4,
            marginBottom:  "16px",
          }}
        >
          {clientName}
        </p>
      )}
      <h1
        style={{
          fontSize:     "clamp(2.25rem, 7vw, 5rem)",
          fontWeight:   700,
          color:        theme.title_color,
          lineHeight:   1.0,
          letterSpacing: "-0.02em",
          maxWidth:     "800px",
        }}
      >
        {title}
      </h1>
      {description && (
        <p
          style={{
            marginTop:  "24px",
            fontSize:   "1rem",
            color:      theme.title_color,
            opacity:    0.6,
            maxWidth:   "480px",
            lineHeight: 1.65,
          }}
        >
          {description}
        </p>
      )}
    </header>
  );
}

function DeckSidebarHeader({ title, clientName, description, theme }: HeaderBaseProps) {
  return (
    <header
      style={{
        display:             "grid",
        gridTemplateColumns: "1fr 2fr",
        minHeight:           "40vh",
        background:          theme.page_bg,
      }}
    >
      <div
        style={{
          padding:        "48px 32px",
          borderRight:    `1px solid ${theme.title_color}18`,
          display:        "flex",
          flexDirection:  "column",
          justifyContent: "center",
        }}
      >
        {clientName && (
          <p
            style={{
              fontSize:      "0.625rem",
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color:         theme.title_color,
              opacity:       0.4,
              marginBottom:  "10px",
            }}
          >
            {clientName}
          </p>
        )}
        <h1
          style={{
            fontSize:     "clamp(1.25rem, 2.5vw, 2rem)",
            fontWeight:   700,
            color:        theme.title_color,
            lineHeight:   1.15,
            letterSpacing: "-0.01em",
          }}
        >
          {title}
        </h1>
      </div>
      <div
        style={{ padding: "48px 40px", display: "flex", alignItems: "center" }}
      >
        {description && (
          <p
            style={{
              fontSize:   "1rem",
              color:      theme.title_color,
              opacity:    0.65,
              lineHeight: 1.75,
              maxWidth:   "480px",
            }}
          >
            {description}
          </p>
        )}
      </div>
    </header>
  );
}
