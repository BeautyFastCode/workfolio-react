// @vitest-environment jsdom
import { expect, it } from 'vitest';
import { scrollToContent } from '../../../../src/shared/lib/navigation';
import { scrollIntoView } from '../../render';

it('allows a scroll request when no content landmark has mounted', () => {
  scrollToContent();
  expect(scrollIntoView).not.toHaveBeenCalled();
});
