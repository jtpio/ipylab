// Copyright (c) ipylab contributors
// Distributed under the terms of the Modified BSD License.

import { DOMWidgetView } from '@jupyter-widgets/base';

/**
 * Apply the layout of a view before its Lumino widget is attached.
 *
 * By default this happens after the attach, which removes the position and the
 * size set by Lumino.
 */
export async function applyLayout(view: DOMWidgetView): Promise<void> {
  view.trigger('displayed');
  await view.displayed;
  await view.layoutPromise;
}
