// Food safety rule: anything you can eat must say when it is best before.
export function edibleNeedsDate(type: string, bestBefore?: string | Date | null): boolean {
  return type !== 'EDIBLE' || !!bestBefore;
}
