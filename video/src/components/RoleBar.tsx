import { COLORS, FONT, ROLES } from "../theme";

export const RoleBar: React.FC<{ active: string; line: number; lines: number }> = ({ active, line, lines }) => (
  <div
    style={{
      position: "absolute",
      top: 28,
      left: 0,
      right: 0,
      display: "flex",
      justifyContent: "center",
      gap: 14,
      fontFamily: FONT,
    }}
  >
    {ROLES.map((role) => {
      const on = role.id === active;
      return (
        <div
          key={role.id}
          style={{
            padding: "10px 26px",
            borderRadius: 999,
            fontSize: 26,
            fontWeight: 700,
            color: on ? "#0b1220" : COLORS.muted,
            background: on ? role.color : "#1e293b",
            border: `2px solid ${on ? role.color : "rgba(148,163,184,0.35)"}`,
            boxShadow: on ? `0 8px 26px ${role.color}66` : "none",
          }}
        >
          {role.label}
          {on ? `  ${line}/${lines}` : ""}
        </div>
      );
    })}
  </div>
);
