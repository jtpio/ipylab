// Copyright (c) ipylab contributors
// Distributed under the terms of the Modified BSD License.

import { JupyterLuminoWidget, DOMWidgetView } from '@jupyter-widgets/base';

import { VBoxView } from '@jupyter-widgets/controls';

import { Message } from '@lumino/messaging';

import { SplitPanel } from '@lumino/widgets';

import $ from 'jquery';

import { PanelModel } from './panel';

import { applyLayout } from './utils';

import { MODULE_NAME, MODULE_VERSION } from '../version';

/**
 * A Lumino widget for split panels.
 */
class JupyterLuminoSplitPanelWidget extends SplitPanel {
  /**
   * Construct a new JupyterLuminoSplitPanelWidget.
   *
   * @param options The instantiation options for a JupyterLuminoSplitPanelWidget.
   */
  constructor(options: JupyterLuminoWidget.IOptions & SplitPanel.IOptions) {
    const { view, ...panelOptions } = options;
    super(panelOptions);
    this.addClass('jp-JupyterLuminoSplitPanelWidget');
    this._view = view;
  }

  /**
   * Handle a lumino message.
   *
   * @param msg The message to handle.
   */
  processMessage(msg: Message): void {
    super.processMessage(msg);
    this._view?.processLuminoMessage(msg);
  }

  /**
   * Dispose the widget.
   */
  dispose(): void {
    if (this.isDisposed) {
      return;
    }
    super.dispose();
    this._view?.remove();
    this._view = null;
  }

  private _view: DOMWidgetView | null;
}

/**
 * The model for a split panel.
 */
export class SplitPanelModel extends PanelModel {
  /**
   * The default attributes.
   */
  defaults(): any {
    return {
      ...super.defaults(),
      _model_name: SplitPanelModel.model_name,
      _model_module: SplitPanelModel.model_module,
      _model_module_version: SplitPanelModel.model_module_version,
      _view_name: SplitPanelModel.model_name,
      _view_module: SplitPanelModel.model_module,
      _view_module_version: SplitPanelModel.model_module_version
    };
  }

  static model_name = 'SplitPanelModel';
  static model_module = MODULE_NAME;
  static model_module_version = MODULE_VERSION;
  static view_name = 'SplitPanelView';
  static view_module = MODULE_NAME;
  static view_module_version = MODULE_VERSION;
}

/**
 * The view for a split panel.
 */
export class SplitPanelView extends VBoxView {
  /**
   * Create the widget and return the DOM element.
   *
   * @param tagName the tag name
   */
  _createElement(tagName: string): HTMLElement {
    this.luminoWidget = new JupyterLuminoSplitPanelWidget({
      view: this,
      orientation: this.model.get('orientation')
    }) as any;
    return this.luminoWidget.node;
  }

  /**
   * Set the DOM element.
   *
   * @param el The element.
   */
  _setElement(el: HTMLElement): void {
    if (this.el || el !== this.luminoWidget.node) {
      throw new Error('Cannot reset the DOM element.');
    }

    this.el = this.luminoWidget.node;
    this.$el = $(this.luminoWidget.node);
  }

  /**
   * Initialize a SplitPanelView instance.
   *
   * @param parameters The view parameters.
   */
  initialize(parameters: any): void {
    super.initialize(parameters);
    const luminoWidget = this
      .luminoWidget as any as JupyterLuminoSplitPanelWidget;
    this.model.on('change:orientation', () => {
      const orientation = this.model.get('orientation');
      luminoWidget.orientation = orientation;
    });
  }

  /**
   * Create a child view, with its layout already applied.
   *
   * @param model The model of the child.
   * @param options The view options.
   */
  async create_child_view(model: any, options?: any): Promise<any> {
    const view = await super.create_child_view(model, options);
    if (view instanceof DOMWidgetView) {
      await applyLayout(view);
    }
    return view;
  }

  /**
   * Render the view.
   */
  async render(): Promise<void> {
    super.render();
    const views = await Promise.all(this.children_views!.views);
    views.forEach(async (view: DOMWidgetView) => {
      this.luminoWidget.addWidget(view.luminoWidget);
    });
  }
}
