import { usePreferences } from "@/hooks/use-preferences";
export function Select({ label, options, value, change, ...attrs }) {
  const { t } = usePreferences();
  return (
    <select
      {...attrs}
      aria-label={t[label]}
      value={value}
      onChange={(e) => change(e.target.value)}
    >
      {options.map((key) => (
        <option key={key} value={key}>
          {t[key === "personal" ? "person" : key]}
        </option>
      ))}
    </select>
  );
}
