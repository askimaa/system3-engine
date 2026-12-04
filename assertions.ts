// ASSERTION LAYER

export function assert(name: string, condition: boolean) {
  if (!condition) {
    console.error("✘ " + name);
    throw new Error("FAILED: " + name);
  }
  console.log("✔ " + name);
}
