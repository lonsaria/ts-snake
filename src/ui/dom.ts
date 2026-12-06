export function getRequiredElement<T extends Element>(
  selector: string,
  label: string,
  parent: ParentNode = document
): T {
  const element = parent.querySelector<T>(selector);

  if (!element) {
    throw new Error(`${label} "${selector}" not found`);
  }

  return element;
}
