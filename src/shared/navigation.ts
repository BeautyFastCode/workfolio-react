export function scrollToContent() {
  const main = document.getElementById('main');
  main?.focus({ preventScroll: true });
  main?.scrollIntoView();
}

export const contentNavigation = { scrollToContent: true };
