import './code_view.scss';
import 'highlight.js/scss/atom-one-dark.scss';
import m from 'mithril';
import {classNames} from '../base/classnames';
import hljs from 'highlight.js/lib/core';
import type {HighlightResult} from 'highlight.js';
import cpp from 'highlight.js/lib/languages/cpp';
import javascript from 'highlight.js/lib/languages/javascript';
import python from 'highlight.js/lib/languages/python';

hljs.registerLanguage('cpp', cpp);
hljs.registerLanguage('javascript', javascript);
hljs.registerLanguage('python', python);

export interface CodeViewAttrs {
  code?: string;
  language?: string;
  focusLine?: number;
  showLineNumbers?: boolean /** default true */;
  className?: string;
}

export class CodeView implements m.ClassComponent<CodeViewAttrs> {
  private highlightedHtml: string = '';

  oninit({attrs}: m.Vnode<CodeViewAttrs>) {
    this.doHighlight(attrs);
  }

  onbeforeupdate({attrs}: m.Vnode<CodeViewAttrs>, old: m.Vnode<CodeViewAttrs>) {
    if (
      attrs.code !== old.attrs.code ||
      attrs.language !== old.attrs.language
    ) {
      this.doHighlight(attrs);
    }
  }

  private doHighlight(attrs: CodeViewAttrs) {
    const {code, language} = attrs;
    let result: HighlightResult | undefined;

    if (language && hljs.getLanguage(language)) {
      result = hljs.highlight(code ? code : '', {language});
    } else {
      result = hljs.highlightAuto(code ? code : '');
    }
    this.highlightedHtml = result?.value ?? code;
  }

  view({attrs}: m.Vnode<CodeViewAttrs>) {
    const {focusLine, className, showLineNumbers = true} = attrs;

    const lines = this.highlightedHtml.split('\n');

    return m(
      'div.pf-code-view',
      {class: classNames(className, 'pf-code-no-select')},
      m(
        'div.pf-code-lines',
        lines.map((lineHtml, idx) => {
          const lineNo = idx + 1;
          const isFocused = focusLine === lineNo;
          return m(
            'div.pf-code-line',
            {
              key: lineNo,
              id: `code-line-${lineNo}`,
              class: isFocused ? 'pf-focused-line' : undefined,
            },
            [
              showLineNumbers ? m('span.pf-line-number', `${lineNo}`) : null,
              m('span.pf-line-content', m.trust(lineHtml)),
            ],
          );
        }),
      ),
    );
  }

  oncreate({attrs}: m.VnodeDOM<CodeViewAttrs>) {
    if (attrs.focusLine !== undefined) {
      this.scrollToLine(attrs.focusLine);
    }
  }

  //   onupdate({attrs}: m.VnodeDOM<CodeViewAttrs>) {
  //     if (attrs.focusLine) {
  //       this.scrollToLine(attrs.focusLine);
  //     }
  //   }

  private scrollToLine(lineNo: number) {
    const el = document.getElementById(`code-line-${lineNo}`);
    if (el) {
      el.scrollIntoView({block: 'center', behavior: 'smooth'});
    }
  }
}
