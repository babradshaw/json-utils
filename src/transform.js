export function transformKeys(obj, { mode, only }) {
  if (only) return convertAtPath(obj, only, mode);
  return convert(obj, mode);
}

function convert(obj, mode) {
  if (Array.isArray(obj)) return obj.map(v => convert(v, mode));

  if (obj && typeof obj === "object") {
    return Object.fromEntries(
      Object.entries(obj).map(([k, v]) => [
        transformKey(k, mode),
        convert(v, mode)
      ])
    );
  }
  return obj;
}

function transformKey(key, mode) {
  if (mode === "camel")
    return key.replace(/_([a-z])/g, (_, c) => c.toUpperCase());

  if (mode === "kebab")
    return key.replace(/_/g, "-").replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase();

  if (mode === "pascal") {
    const camel = key.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
    return camel[0].toUpperCase() + camel.slice(1);
  }

  return key;
}

function convertAtPath(obj, path, mode) {
  const parts = path.split(".");

  let current = obj;
  for (const p of parts) current = current?.[p];

  if (!current) return obj;

  const converted = convert(current, mode);
  Object.assign(current, converted);

  return obj;
}