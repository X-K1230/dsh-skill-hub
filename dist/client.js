"use strict";
window.__ModuleLoader__.load({
  id: "dsh-skill-hub",
  factory: (require2) => {
    const module = { exports: {} };
    const exports = module.exports;
    Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
    const React = require2("react");
    const ReactDOM = require2("react-dom");
    const h = React.createElement;
    const { useState, useEffect, useLayoutEffect, useRef } = React;
    const BASE = "/_dsh/dsh-skill-hub";
    const DEFAULT_PROMPT_EXAMPLES = {
      "td-architect": "\u5148\u5E2E\u6211\u8BBE\u8BA1\u8BA2\u5355\u9000\u6B3E\u7684\u7C7B\u578B\u548C\u72B6\u6001\u6D41\uFF0C\u786E\u8BA4\u7ED3\u6784\u6B63\u786E\u540E\u518D\u5199\u4EE3\u7801\u3002",
      "td-arena": "\u9488\u5BF9\u7F13\u5B58\u5931\u6548\u65B9\u6848\uFF0C\u7ED9\u6211\u4E09\u4E2A\u72EC\u7ACB\u5B9E\u73B0\uFF0C\u518D\u6BD4\u8F83\u9009\u51FA\u6700\u597D\u7684\u3002",
      "td-automate-me": "\u628A\u6211\u6BCF\u6B21\u5148\u770B\u8BC1\u636E\u518D\u6539\u4EE3\u7801\u7684\u504F\u597D\uFF0C\u6C89\u6DC0\u6210\u4E00\u4E2A\u4E13\u5C5E\u5DE5\u4F5C\u6A21\u5F0F\u3002",
      "td-benchmark-checklist": "\u8FD9\u4E2A\u63A5\u53E3\u63D0\u901F\u4E86\u4E09\u500D\uFF0C\u5E2E\u6211\u5BA1\u67E5\u6D4B\u91CF\u662F\u5426\u53EF\u9760\u3001\u6709\u6CA1\u6709\u6DF7\u5165\u7F13\u5B58\u5F71\u54CD\u3002",
      "td-blast-radius": "\u6211\u53EA\u6539\u4E86\u4E24\u884C\u6743\u9650\u5224\u65AD\uFF0C\u5E2E\u6211\u67E5 diff \u4E4B\u5916\u8FD8\u53EF\u80FD\u5F71\u54CD\u54EA\u4E9B\u5165\u53E3\u3002",
      "td-bro": "\u521A\u624D\u90A3\u6BB5\u5173\u4E8E\u4E8B\u4EF6\u5FAA\u73AF\u7684\u89E3\u91CA\u592A\u7ED5\u4E86\uFF0C\u7528\u5927\u767D\u8BDD\u518D\u8BB2\u4E00\u904D\u3002",
      "td-correct": "\u6211\u53C8\u628A\u91D1\u989D\u8F6C\u6210\u6D6E\u70B9\u6570\u4E86\uFF0C\u8BF7\u52A0\u4E00\u9053\u7EA6\u675F\uFF0C\u8BA9\u8FD9\u7C7B\u9519\u8BEF\u522B\u518D\u53D1\u751F\u3002",
      "td-create-formal-verification": "\u4E3A\u652F\u4ED8\u56DE\u8C03\u7684\u5E42\u7B49\u6027\u5EFA\u4E00\u5957\u5F62\u5F0F\u5316\u9A8C\u8BC1\uFF0C\u627E\u51FA\u80FD\u91CD\u590D\u5165\u8D26\u7684\u53CD\u4F8B\u3002",
      "td-create-verification": "\u7ED9\u8FD9\u4E2A\u5F85\u529E\u5E94\u7528\u5EFA\u4E00\u4EFD\u6309\u771F\u5B9E\u7528\u6237\u8DEF\u5F84\u64CD\u4F5C\u7684\u9A8C\u6536\u6280\u80FD\uFF0C\u5E76\u9644\u4E0A\u8BC1\u636E\u3002",
      "td-figure-it-out": "\u6574\u4E2A\u9879\u76EE\u4ECE Jest \u8FC1\u5230 Vitest\uFF0C\u6CA1\u6709\u73B0\u6210\u811A\u672C\uFF1B\u4EA4\u7ED9\u4F60\u63A2\u7D22\u5E76\u9010\u6B65\u9A8C\u8BC1\u3002",
      "td-how": "\u767B\u5F55\u8BF7\u6C42\u4ECE\u70B9\u51FB\u6309\u94AE\u5230\u5199\u8FDB\u4F1A\u8BDD\u662F\u600E\u4E48\u8DD1\u7684\uFF1F\u65B0\u52A0\u5BA1\u8BA1\u903B\u8F91\u8BE5\u653E\u54EA\u4E00\u5C42\uFF1F",
      "td-in-your-own-words": "\u5148\u522B\u52A8\u624B\uFF0C\u7528\u4F60\u81EA\u5DF1\u7684\u8BDD\u8BF4\u8BF4\uFF0C\u6211\u5230\u5E95\u8981\u89E3\u51B3\u4EC0\u4E48\u95EE\u9898\u3001\u6709\u54EA\u4E9B\u7EA6\u675F\u3002",
      "td-interrogate": "\u63D0\u4EA4\u524D\u5E2E\u6211\u5BF9\u6297\u5BA1\u67E5\u8FD9\u4E2A\u5E76\u53D1\u6539\u52A8\uFF0C\u4ECE\u591A\u4E2A\u89C6\u89D2\u627E\u80FD\u590D\u73B0\u7684\u7ADE\u6001\u548C\u6F0F\u6D1E\u3002",
      "td-ketchup": "\u6211\u521A\u56DE\u6765\uFF0C\u7528\u5927\u767D\u8BDD\u8BB2\u8BB2\u4F60\u6539\u4E86\u54EA\u4E9B\u5730\u65B9\uFF0C\u8FD8\u6709\u54EA\u4E9B\u51B3\u5B9A\u7B49\u6211\u62CD\u677F\u3002",
      "td-ketchup-video": "\u628A\u8FD9\u534A\u5C0F\u65F6\u7684\u4FEE\u590D\u8FDB\u5C55\u505A\u6210\u5E26\u5B57\u5E55\u7684\u77ED\u89C6\u9891\uFF0C\u7B49\u6211\u51B3\u5B9A\u7684\u4E8B\u9879\u5217\u5728\u4E0B\u9762\u3002",
      "td-maintain-formal-verification": "\u652F\u4ED8\u5E76\u53D1\u903B\u8F91\u6539\u8FC7\u4E86\uFF0C\u8BF7\u68C0\u67E5\u5F62\u5F0F\u5316\u9A8C\u8BC1\u662F\u5426\u4ECD\u8986\u76D6\u65B0\u4EE3\u7801\u5E76\u66F4\u65B0\u91CD\u8DD1\u3002",
      "td-maintain-verification": "\u529F\u80FD\u5730\u56FE\u8FC7\u65F6\u4E86\uFF1A\u8BF7\u6838\u5BF9\u6E90\u7801\u3001\u4EB2\u81EA\u5B9E\u8DD1\u6BCF\u4E2A\u529F\u80FD\uFF0C\u5E76\u66F4\u65B0\u9A8C\u6536\u6280\u80FD\u3002",
      "td-mode": "\u6309\u571F\u8C46\u59D0\u7684\u65B9\u6CD5\u6DF1\u5EA6\u91CD\u6784\uFF1A\u5148\u60F3\u6E05\u695A\uFF0C\u5C11\u5199\u4EE3\u7801\uFF0C\u7528\u771F\u5B9E\u8FD0\u884C\u8BC1\u660E\u6709\u6548\u3002",
      "td-no-comments": "\u6E05\u7406\u8FD9\u4E2A\u6A21\u5757\u7684\u6CE8\u91CA\uFF1A\u53EA\u7559\u771F\u6B63\u6709\u7528\u7684\u4E3A\u4EC0\u4E48\uFF0C\u5176\u4F59\u90FD\u5220\u6389\u3002",
      "td-no-prose": "\u68C0\u67E5\u8FD9\u4EFD\u7ED9\u4EE3\u7406\u770B\u7684\u8BF4\u660E\uFF0C\u80FD\u6539\u6210\u7C7B\u578B\u548C\u6D4B\u8BD5\u7EA6\u675F\u7684\u89C4\u5219\u5C31\u522B\u5199\u6210\u6563\u6587\u3002",
      "td-principle-attack-the-premise": "\u8FD9\u4E24\u79CD\u4FEE\u6CD5\u90FD\u5361\u5728\u540C\u4E00\u6761\u6821\u9A8C\u4E0A\uFF0C\u5148\u522B\u518D\u6253\u8865\u4E01\uFF0C\u6000\u7591\u4E00\u4E0B\u6211\u4EEC\u5171\u540C\u7684\u524D\u63D0\u3002",
      "td-principle-boundary-discipline": "\u63A5\u5165\u5916\u90E8\u652F\u4ED8\u56DE\u8C03\u65F6\uFF0C\u5148\u5212\u6E05\u5728\u54EA\u513F\u6821\u9A8C\u548C\u89E3\u6790\uFF0C\u522B\u8BA9\u4E0D\u53EF\u4FE1\u6570\u636E\u8FDB\u6838\u5FC3\u3002",
      "td-principle-build-the-lever": "\u624B\u5DE5\u6838\u5BF9\u4E09\u767E\u4E2A\u9875\u9762\u592A\u6162\u4E86\uFF0C\u5148\u9020\u4E2A\u80FD\u6279\u91CF\u68C0\u67E5\u7684\u811A\u672C\u5F53\u6760\u6746\u3002",
      "td-principle-encode-lessons-in-structure": "\u8FD9\u8BDD\u4F60\u7B2C\u4E8C\u6B21\u95EE\u4E86\uFF1A\u628A\u6559\u8BAD\u505A\u6210\u5DE5\u5177\u6216\u89C4\u5219\u5E76\u9A8C\u8BC1\uFF0C\u522B\u53EA\u8BB0\u5728\u6587\u6863\u91CC\u3002",
      "td-principle-exhaust-the-design-space": "\u8FD9\u4E2A\u5168\u65B0\u7684\u62D6\u62FD\u4EA4\u4E92\u6CA1\u6709\u5148\u4F8B\uFF0C\u5148\u628A\u5C0F\u800C\u5B8C\u6574\u7684\u8BBE\u8BA1\u7A7A\u95F4\u5217\u51FA\u6765\u9010\u4E00\u6BD4\u8F83\u3002",
      "td-principle-experience-first": "\u8FD9\u4E2A\u529F\u80FD\u5230\u5E95\u8981\u4E0D\u8981\u505A\uFF1F\u5148\u4ECE\u7528\u6237\u5B8C\u6210\u4EFB\u52A1\u7684\u4F53\u9A8C\u51FA\u53D1\u8BA8\u8BBA\u53D6\u820D\u3002",
      "td-principle-explain-the-number": "\u4F60\u62A5\u7684\u541E\u5410\u63D0\u5347\u662F\u600E\u4E48\u6D4B\u7684\uFF1F\u62C6\u5F00\u8BB2\u8BB2\u6BCF\u4E2A\u6570\u5B57\u7684\u6765\u6E90\u3001\u9650\u5236\u548C\u53EF\u4FE1\u5EA6\u3002",
      "td-principle-fix-root-causes": "\u6570\u636E\u5E93\u8FDE\u63A5\u5076\u5C14\u8D85\u65F6\uFF0C\u522B\u6025\u7740\u52A0\u91CD\u8BD5\uFF0C\u5E2E\u6211\u627E\u5230\u771F\u6B63\u7684\u539F\u56E0\u518D\u4FEE\u3002",
      "td-principle-foundational-thinking": "\u5199\u540C\u6B65\u903B\u8F91\u524D\uFF0C\u5148\u628A\u6838\u5FC3\u6570\u636E\u7C7B\u578B\u3001\u72B6\u6001\u6A21\u578B\u548C\u5171\u4EAB\u65B9\u5F0F\u60F3\u6E05\u695A\u3002",
      "td-principle-guard-the-context-window": "\u63A5\u4E0B\u6765\u8981\u8BFB\u51E0\u5341\u4E2A\u5927\u65E5\u5FD7\uFF0C\u5148\u89C4\u5212\u600E\u4E48\u7B5B\u9009\u548C\u5206\u6279\uFF0C\u522B\u8BA9\u4E0A\u4E0B\u6587\u88AB\u6491\u7206\u3002",
      "td-principle-laziness-protocol": "\u770B\u770B\u8FD9\u6B21\u6539\u52A8\u80FD\u4E0D\u80FD\u5220\u6389\u91CD\u590D\u4EE3\u7801\uFF0C\u4E0D\u8981\u65B0\u589E\u62BD\u8C61\u5C42\u3001\u5305\u88C5\u5668\u6216\u914D\u7F6E\u3002",
      "td-principle-make-operations-idempotent": "\u8BBE\u8BA1\u6570\u636E\u8FC1\u79FB\u547D\u4EE4\u65F6\u8981\u80FD\u5728\u4E2D\u9014\u5D29\u6E83\u540E\u5B89\u5168\u91CD\u8DD1\uFF0C\u4E0D\u4F1A\u91CD\u590D\u5199\u5165\u3002",
      "td-principle-migrate-callers-then-delete-legacy-apis": "\u65B0\u63A5\u53E3\u597D\u4E86\u4EE5\u540E\uFF0C\u628A\u5168\u90E8\u8C03\u7528\u65B9\u8FC1\u8FC7\u53BB\uFF0C\u518D\u5220\u6389\u65E7\u63A5\u53E3\uFF0C\u522B\u7559\u517C\u5BB9\u58F3\u3002",
      "td-principle-minimize-reader-load": "\u8FD9\u6BB5\u72B6\u6001\u673A\u592A\u96BE\u8FFD\u4E86\uFF0C\u5E2E\u6211\u91CD\u5199\uFF0C\u8BA9\u65B0\u540C\u4E8B\u5C11\u5728\u8111\u91CC\u8BB0\u51E0\u4E2A\u7279\u4F8B\u3002",
      "td-principle-model-the-domain": "\u8BA2\u5355\u72B6\u6001\u548C\u652F\u4ED8\u72B6\u6001\u6563\u843D\u5404\u5904\uFF0C\u5148\u7ED9\u9886\u57DF\u5EFA\u6A21\uFF0C\u518D\u628A\u72B6\u6001\u6D41\u8F6C\u653E\u8FDB\u7C7B\u578B\u3002",
      "td-principle-never-block-on-the-human": "\u8FD9\u4E2A\u672C\u5730\u91CD\u547D\u540D\u53EF\u9006\u4E5F\u5728\u9700\u6C42\u91CC\uFF0C\u4E0D\u7528\u7B49\u6211\u6279\u51C6\uFF0C\u5148\u505A\u5B8C\u518D\u544A\u8BC9\u6211\u3002",
      "td-principle-outcome-oriented-execution": "\u8FD9\u6B21\u5148\u8FC1\u79FB\u6570\u636E\u5C42\u518D\u8FC1\u63A5\u53E3\uFF0C\u8BA1\u5212\u5DF2\u5B9A\uFF0C\u8BF7\u4E00\u76F4\u505A\u5230\u5168\u90E8\u5207\u6362\u5B8C\u6210\u3002",
      "td-principle-prove-it-works": "\u5148\u522B\u5BA3\u5E03\u4FEE\u597D\u4E86\uFF0C\u7528\u771F\u5B9E\u7528\u6237\u8DEF\u5F84\u8DD1\u4E00\u904D\uFF0C\u628A\u80FD\u8BC1\u660E\u5B83\u751F\u6548\u7684\u8BC1\u636E\u7ED9\u6211\u770B\u3002",
      "td-principle-redesign-from-first-principles": "\u6BCF\u6B21\u52A0\u6743\u9650\u90FD\u8981\u6253\u8865\u4E01\uFF0C\u8BF4\u660E\u8BBE\u8BA1\u4E0D\u5BF9\uFF1B\u4ECE\u7B2C\u4E00\u6027\u539F\u7406\u91CD\u65B0\u8BBE\u8BA1\u6743\u9650\u6A21\u578B\u3002",
      "td-principle-separate-before-serializing-shared-state": "\u591A\u4E2A\u4EFB\u52A1\u4F1A\u540C\u65F6\u5199\u914D\u7F6E\uFF0C\u5148\u6309\u6240\u6709\u6743\u62C6\u5F00\u72B6\u6001\uFF0C\u518D\u5904\u7406\u5FC5\u987B\u4E32\u884C\u7684\u90E8\u5206\u3002",
      "td-principle-sequence-verifiable-units": "\u8FD9\u6B21\u5927\u6E05\u7406\u5148\u5207\u6210\u80FD\u5355\u72EC\u9A8C\u8BC1\u7684\u5C0F\u6B65\uFF0C\u6309\u987A\u5E8F\u505A\uFF0C\u6BCF\u6B65\u90FD\u7559\u4E0B\u53EF\u68C0\u67E5\u7684\u8BC1\u636E\u3002",
      "td-principle-subtract-before-you-add": "\u91CD\u5199\u7F13\u5B58\u5C42\u524D\u5148\u5220\u6389\u5E9F\u5F03\u5B9E\u73B0\u548C\u91CD\u590D\u903B\u8F91\uFF0C\u770B\u770B\u771F\u6B63\u8FD8\u9700\u8981\u65B0\u589E\u4EC0\u4E48\u3002",
      "td-principle-test-behavior-not-implementation": "\u8FD9\u4E2A\u6D4B\u8BD5\u7ED1\u5B9A\u4E86\u5185\u90E8\u79C1\u6709\u65B9\u6CD5\uFF0C\u6539\u6210\u53EA\u9A8C\u8BC1\u7528\u6237\u53EF\u89C2\u5BDF\u7684\u884C\u4E3A\u3002",
      "td-principle-type-system-discipline": "\u7528\u5224\u522B\u8054\u5408\u91CD\u5199\u8FD9\u4E2A\u52A0\u8F7D\u72B6\u6001\uFF0C\u8BA9\u52A0\u8F7D\u4E2D\u3001\u5931\u8D25\u3001\u6210\u529F\u4E0D\u53EF\u80FD\u540C\u65F6\u5B58\u5728\u3002",
      "td-recall": "\u79BB\u5F00\u4E00\u9635\u5B50\u4E86\uFF0C\u6839\u636E\u804A\u5929\u548C\u5DE5\u4F5C\u533A\u73B0\u72B6\uFF0C\u544A\u8BC9\u6211\u505A\u5230\u54EA\u3001\u63A5\u4E0B\u6765\u505A\u4EC0\u4E48\u3002",
      "td-reflect": "\u628A\u8FD9\u6B21\u6392\u67E5\u7684\u6559\u8BAD\u590D\u76D8\u4E00\u4E0B\uFF0C\u6709\u4EF7\u503C\u7684\u5C31\u843D\u5230\u73B0\u6709\u6280\u80FD\u6216\u89C4\u5219\u6587\u4EF6\u91CC\u3002",
      "td-reframe": "\u522B\u518D\u4E00\u76F4\u6253\u8865\u4E01\u4E86\uFF0C\u5E2E\u6211\u4EEC\u627E\u66F4\u51C6\u786E\u7684\u9886\u57DF\u672F\u8BED\uFF0C\u91CD\u65B0\u6846\u5B9A\u5230\u5E95\u5728\u89E3\u51B3\u4EC0\u4E48\u3002",
      "td-sharpen": "\u628A\u8FD9\u9700\u6C42\u78E8\u950B\u5229\uFF1A\u7ED9\u6587\u6863\u5DE5\u5177\u52A0\u591A\u683C\u5F0F\u5BFC\u51FA\uFF0C\u4E0D\u6269\u8303\u56F4\uFF0C\u8BF4\u6E05\u76EE\u6807\u548C\u9A8C\u6536\u3002",
      "td-show-me-your-work": "\u8FD9\u6B21\u8FC1\u79FB\u8981\u8DD1\u5F88\u4E45\uFF0C\u8BF7\u6BCF\u505A\u4E00\u4E2A\u51B3\u5B9A\u5C31\u8BB0\u4E0B\u5185\u5BB9\u3001\u539F\u56E0\u3001\u8BC1\u636E\u548C\u7ED3\u679C\u3002",
      "td-statechart": "\u628A\u8BA2\u5355\u53D6\u6D88\u7684\u5E76\u53D1\u6D41\u7A0B\u5EFA\u6210 TLA+ \u6A21\u578B\uFF0C\u7528 TLC \u68C0\u67E5\u662F\u5426\u53EF\u80FD\u540C\u65F6\u9000\u6B3E\u4E24\u6B21\u3002",
      "td-swarm": "\u5E76\u884C\u8C03\u67E5\u8FD9\u4E94\u4E2A\u53EF\u7591\u6A21\u5757\u7684\u542F\u52A8\u6027\u80FD\uFF0C\u6536\u9F50\u540E\u53BB\u91CD\u6838\u9A8C\uFF0C\u7ED9\u6211\u4E00\u4EFD\u6C47\u603B\u3002",
      "td-tdd": "\u652F\u4ED8\u91D1\u989D\u56DB\u820D\u4E94\u5165\u7684 bug \u5148\u5199\u4E00\u4E2A\u80FD\u7A33\u5B9A\u590D\u73B0\u7684\u5931\u8D25\u6D4B\u8BD5\uFF0C\u518D\u6700\u5C0F\u4FEE\u590D\u3002",
      "td-teach": "\u5E26\u6211\u7406\u89E3\u8FD9\u4E2A\u6743\u9650\u7F13\u5B58\u6539\u52A8\uFF1A\u5B83\u539F\u6765\u600E\u4E48\u8DD1\u3001\u4E3A\u4EC0\u4E48\u6539\u3001\u73B0\u5728\u600E\u4E48\u4FDD\u8BC1\u6709\u6548\u3002",
      "td-technical-writing": "\u6309\u6280\u672F\u5199\u4F5C\u89C4\u8303\u68C0\u67E5\u8FD9\u4EFD README\uFF0C\u8BA9\u65B0\u7528\u6237\u80FD\u6309\u6B65\u9AA4\u8DD1\u8D77\u6765\uFF0C\u672F\u8BED\u524D\u540E\u4E00\u81F4\u3002",
      "td-typescript-best-practices": "\u5BA1\u67E5\u8FD9\u4EFD TS \u63A5\u53E3\uFF0C\u7528 branded type \u533A\u5206 userId \u548C orderId\uFF0C\u522B\u8BA9\u5B83\u4EEC\u6DF7\u7528\u3002",
      "td-unslop": "\u628A\u8FD9\u6BB5\u53D1\u5E03\u8BF4\u660E\u53BB\u6389 AI \u8154\uFF1A\u5220\u6389\u5957\u8BDD\u5F00\u573A\u3001\u6392\u6BD4\u548C\u603B\u7ED3\uFF0C\u76F4\u63A5\u8BF4\u6539\u52A8\u3002",
      "td-why": "\u8BA2\u5355\u670D\u52A1\u4E3A\u4EC0\u4E48\u7528\u4E8B\u52A1\u53D1\u4EF6\u7BB1\u800C\u4E0D\u7528\u76F4\u63A5\u53D1\u4E8B\u4EF6\uFF1F\u67E5\u63D0\u4EA4\u548C\u8BA8\u8BBA\uFF0C\u5F15\u7528\u4F5C\u8005\u7684\u8BDD\u3002"
    };
    const G = {
      catalog: null,
      loading: false,
      error: null,
      picker: false,
      manager: false,
      tab: "skills",
      activeCat: "all",
      activeTag: "all",
      query: "",
      toast: null,
      cwd: null,
      draft: "",
      composerActions: null,
      lastLoadedAt: 0
    };
    const listeners = /* @__PURE__ */ new Set();
    let toastTimer;
    let loadSeq = 0;
    let currentLoad = null;
    function emit() {
      for (const listener of Array.from(listeners)) {
        try {
          listener();
        } catch (_) {
        }
      }
    }
    function useStore() {
      const [, force] = React.useReducer((n) => n + 1, 0);
      useEffect(() => {
        listeners.add(force);
        return () => {
          listeners.delete(force);
        };
      }, []);
      return G;
    }
    async function api(path, body) {
      const init = body === void 0 ? { method: "GET", headers: { "accept": "application/json" } } : { method: "POST", headers: { "content-type": "application/json", "accept": "application/json" }, body: JSON.stringify(body) };
      let response;
      try {
        response = await fetch(BASE + path, init);
      } catch (_) {
        throw new Error("\u8FDE\u63A5\u4E0D\u4E0A\u6280\u80FD\u4E2D\u5FC3\u670D\u52A1\uFF0C\u8BF7\u786E\u8BA4\u63D2\u4EF6\u5BBF\u4E3B\u5DF2\u52A0\u8F7D\u3002");
      }
      let payload;
      try {
        payload = await response.json();
      } catch (_) {
        throw new Error("\u6280\u80FD\u4E2D\u5FC3\u8FD4\u56DE\u4E86\u65E0\u6CD5\u8BC6\u522B\u7684\u5185\u5BB9\u3002");
      }
      if (!response.ok || !payload || payload.ok !== true) throw new Error(payload && payload.error && payload.error.message ? payload.error.message : "\u64CD\u4F5C\u6CA1\u6709\u6210\u529F\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002");
      return payload.value;
    }
    function normalizeCatalog(value) {
      if (!value || !Array.isArray(value.skills)) return value;
      let changed = false;
      const skills = value.skills.map((skill) => {
        if (!skill || typeof skill.name !== "string" || !skill.defaults) return skill;
        const example = DEFAULT_PROMPT_EXAMPLES[skill.name];
        if (!example) return skill;
        const canonical = `/${skill.name}
\u4F8B\uFF1A${example}`;
        const legacyDefault = typeof skill.defaults.scenario === "string" && skill.defaults.scenario !== canonical;
        if (!legacyDefault) return skill;
        const scenario = skill.scenario === skill.defaults.scenario ? canonical : skill.scenario;
        const next = { ...skill, scenario, defaults: { ...skill.defaults, scenario: canonical } };
        changed = true;
        return next;
      });
      return changed ? { ...value, skills } : value;
    }
    async function reloadCatalog(options) {
      const force = !!(options && options.force);
      if (currentLoad && !force) return currentLoad;
      const seq = ++loadSeq;
      G.loading = true;
      if (!G.catalog) G.error = null;
      emit();
      const job = (async () => {
        try {
          const query = G.cwd ? `?cwd=${encodeURIComponent(G.cwd)}` : "";
          const value = await api(`/catalog${query}`);
          if (seq !== loadSeq) return G.catalog;
          G.catalog = normalizeCatalog(value) ?? null;
          G.error = null;
          G.lastLoadedAt = Date.now();
          return G.catalog;
        } catch (err) {
          if (seq === loadSeq) G.error = err instanceof Error ? err.message : String(err);
          return G.catalog;
        } finally {
          if (seq === loadSeq) G.loading = false;
          emit();
        }
      })();
      currentLoad = job;
      try {
        return await job;
      } finally {
        if (currentLoad === job) currentLoad = null;
      }
    }
    function notify(message, type) {
      const id = Date.now() + Math.random();
      G.toast = { id, message, type: type || "success" };
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        if (G.toast && G.toast.id === id) {
          G.toast = null;
          emit();
        }
      }, 3e3);
      emit();
    }
    function openPicker() {
      if (!G.catalog && !G.loading) reloadCatalog();
      G.picker = true;
      G.manager = false;
      G.activeCat = "all";
      G.activeTag = "all";
      G.query = "";
      G.toast = null;
      emit();
    }
    function closePicker() {
      if (!G.picker) return;
      G.picker = false;
      emit();
    }
    function openManager() {
      if (!G.catalog && !G.loading) reloadCatalog();
      G.picker = false;
      G.manager = true;
      G.tab = "skills";
      G.toast = null;
      emit();
    }
    function closeManager() {
      G.manager = false;
      G.toast = null;
      emit();
    }
    function commandHits(draft, name) {
      const text = typeof draft === "string" ? draft : "";
      const escaped = String(name).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const pattern = new RegExp(`(^|\\s)\\/${escaped}(?=\\s|$)`, "g");
      const hits = [];
      let match;
      while ((match = pattern.exec(text)) !== null) hits.push({ start: match.index, end: pattern.lastIndex });
      return hits;
    }
    function compactRepeatedCommand(draft, name) {
      const hits = commandHits(draft, name);
      if (hits.length < 2) return draft;
      let result = draft;
      for (let index = hits.length - 1; index >= 1; index -= 1) {
        const hit = hits[index];
        result = result.slice(0, hit.start) + result.slice(hit.end);
      }
      return result.replace(/[ \t]{2,}/g, " ");
    }
    function insertCommand(name) {
      const actions = G.composerActions;
      const token = `/${name} `;
      if (!actions) return { ok: false, error: "\u8F93\u5165\u6846\u8FD8\u6CA1\u51C6\u5907\u597D\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5\u3002" };
      const current = typeof G.draft === "string" ? G.draft : "";
      const existing = commandHits(current, name);
      if (existing.length > 1) {
        if (typeof actions.setDraft === "function") {
          try {
            actions.setDraft(compactRepeatedCommand(current, name));
            return { ok: true, deduped: true };
          } catch (_) {
          }
        }
        return { ok: true, existing: true };
      }
      if (existing.length === 1) return { ok: true, existing: true };
      try {
        if (typeof actions.captureInsertion === "function" && typeof actions.insertText === "function") {
          const cap = actions.captureInsertion();
          if (cap && typeof cap.draftRev === "number" && Number.isFinite(cap.draftRev) && typeof cap.start === "number" && Number.isFinite(cap.start) && typeof cap.end === "number" && Number.isFinite(cap.end)) {
            const atEnd = cap.start === cap.end && cap.start >= current.length;
            const gap = atEnd && current && !/\s$/.test(current) ? " " : "";
            const done = actions.insertText(gap + token, { draftRev: cap.draftRev, start: cap.start, end: cap.end });
            if (done === true) return { ok: true };
          }
        }
      } catch (_) {
      }
      try {
        if (typeof actions.setDraft === "function") {
          let existing2 = current;
          if (!existing2) {
            const root = document.querySelector('[data-composer-card] [contenteditable="true"]');
            existing2 = root ? String(root.innerText || root.textContent || "").replace(/\u00a0/g, " ") : "";
          }
          const fallbackHits = commandHits(existing2, name);
          if (fallbackHits.length > 1) {
            actions.setDraft(compactRepeatedCommand(existing2, name));
            return { ok: true, deduped: true, fallback: true };
          }
          if (fallbackHits.length === 1) return { ok: true, existing: true };
          if (existing2.endsWith("\n\n")) existing2 = existing2.replace(/\n+$/, "\n");
          const gap = existing2 && !/\s$/.test(existing2) ? " " : "";
          actions.setDraft(existing2 + gap + token);
          return { ok: true, fallback: true };
        }
      } catch (_) {
      }
      return { ok: false, error: "\u6CA1\u80FD\u5199\u5165\u8F93\u5165\u6846\uFF0C\u8BF7\u5148\u70B9\u4E00\u4E0B\u8F93\u5165\u6846\u518D\u8BD5\u3002" };
    }
    function chooseSkill(skill) {
      const result = insertCommand(skill.name);
      if (!result.ok) {
        notify(result.error || "\u6CA1\u80FD\u5199\u5165\u8F93\u5165\u6846\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5\u3002", "error");
        return;
      }
      G.picker = false;
      G.manager = false;
      G.toast = null;
      emit();
      api("/usage/bump", { name: skill.name }).then((rawUsage) => {
        const usage = rawUsage;
        if (!G.catalog) return;
        const target = G.catalog.skills.find((item) => item.name === skill.name);
        if (target) {
          if (target.usageCount === 0) G.catalog.stats.inserted += 1;
          target.usageCount = usage.count;
          target.lastUsedAt = usage.lastUsedAt;
        }
        emit();
      }).catch(() => {
      });
    }
    const ICONS = {
      hub: '<rect x="3" y="3" width="7.5" height="7.5" rx="2.2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2.2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2.2"/><path d="M17.25 13.5v7.5M13.5 17.25h7.5"/>',
      search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>',
      x: '<path d="M18 6 6 18M6 6l12 12"/>',
      sliders: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
      corner: '<path d="M20 5v6a4 4 0 0 1-4 4H5"/><path d="m9 11-4 4 4 4"/>',
      compass: '<circle cx="12" cy="12" r="9"/><path d="m15.6 8.4-1.9 5.3-5.3 1.9 1.9-5.3z"/>',
      code: '<path d="m8 7-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14"/>',
      shield: '<path d="M12 21s7.5-3.6 7.5-9.5V5.5L12 3 4.5 5.5v6C4.5 17.4 12 21 12 21z"/><path d="m8.6 11.8 2.3 2.3 4.4-4.6"/>',
      message: '<path d="M20.5 11.5a7.5 7.5 0 0 1-8 7.5 9 9 0 0 1-3.7-.9L4 19.8l1.4-4A7.2 7.2 0 0 1 4.5 12a7.5 7.5 0 0 1 8-7.5 7.5 7.5 0 0 1 8 7z"/><path d="M8.5 11.5h.01M12.5 11.5h.01M16.5 11.5h.01"/>',
      layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>',
      palette: '<path d="M12 3a9 9 0 1 0 0 18c1.4 0 2.1-.8 2.1-1.8 0-.8-.5-1.2-.5-2 0-1 .8-1.7 2-1.7h1.8c2 0 3.6-1.3 3.6-3.8C21 6.8 17 3 12 3z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7.5" r="1"/><circle cx="14.5" cy="7.5" r="1"/>',
      play: '<rect x="3" y="4" width="18" height="15" rx="3"/><path d="m10 8 5 3.5-5 3.5z"/><path d="M8 22h8"/>',
      file: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h6"/>',
      sparkles: '<path d="m12 3 1.8 4.8L18 9.5l-4.2 1.9L12 16l-1.8-4.6L6 9.5l4.2-1.7z"/><path d="m19 14 .8 2.1L22 17l-2.2.9L19 20.5l-.8-2.6L16 17l2.2-.9zM5 15l.7 1.6L7.5 17l-1.8.7L5 19.5l-.7-1.8L2.5 17l1.8-.4z"/>',
      plug: '<path d="m9 2 1 6M15 2l-1 6M6 8h12v4a6 6 0 0 1-12 0z"/><path d="M12 18v4"/>',
      box: '<path d="m12 2.5 8.5 4.7v9.6L12 21.5l-8.5-4.7V7.2z"/><path d="m3.5 7.2 8.5 4.8 8.5-4.8M12 12v9.5"/>',
      clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
      plus: '<path d="M12 5v14M5 12h14"/>',
      trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15M10 10v7M14 10v7"/>',
      up: '<path d="m6 14 6-6 6 6"/>',
      down: '<path d="m6 10 6 6 6-6"/>',
      check: '<path d="m5 12 4.5 4.5L19 7"/>',
      alert: '<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5h.01"/>',
      refresh: '<path d="M20 7v5h-5M4 17v-5h5"/><path d="M6.1 8.2A7 7 0 0 1 18.8 9M5.2 15A7 7 0 0 0 17.9 15.8"/>',
      eye: '<path d="M2 12s3.7-6.5 10-6.5S22 12 22 12s-3.7 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.6"/>',
      off: '<path d="m3 3 18 18M10.6 5.7c.5-.1.9-.1 1.4-.1 6.3 0 10 6.4 10 6.4a16 16 0 0 1-2.6 3.2M6.1 6.8C3.5 8.7 2 12 2 12s3.7 6.5 10 6.5c1.4 0 2.7-.3 3.9-.8M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
      mouse: '<path d="M5 4l14 6.2-6.2 1.9L11 18.5z"/><path d="m13 13 5 5"/>',
      undo: '<path d="M8 5 3 10l5 5M3 10h10a6 6 0 0 1 6 6v1"/>',
      reset: '<path d="M4 9a8 8 0 1 1 .5 7"/><path d="M4 4v5h5"/>',
      book: '<path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 19.5V4.5M8 7h8M8 11h6"/>',
      star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1.1 6.1L12 17l-5.5 2.9 1.1-6.1-4.4-4.3 6.1-.9z"/>',
      terminal: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="m7 9 3 3-3 3M13 15h4"/>',
      heart: '<path d="M12 20.5S3.5 15.4 3.5 9.3A4.6 4.6 0 0 1 12 6.8a4.6 4.6 0 0 1 8.5 2.5c0 6.1-8.5 11.2-8.5 11.2z"/>'
    };
    function Icon(props) {
      return h("svg", {
        className: "skh-svg" + (props.className ? " " + props.className : ""),
        width: props.size || 16,
        height: props.size || 16,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: props.weight || 1.8,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        "aria-hidden": "true",
        dangerouslySetInnerHTML: { __html: ICONS[props.name] || ICONS.box }
      });
    }
    const PALETTE = [
      { color: "#4F6EF7", soft: "rgba(79,110,247,.12)" },
      { color: "#0D9F96", soft: "rgba(13,159,150,.12)" },
      { color: "#D98A0B", soft: "rgba(217,138,11,.14)" },
      { color: "#DB4A8E", soft: "rgba(219,74,142,.12)" },
      { color: "#8A63E8", soft: "rgba(138,99,232,.13)" },
      { color: "#16A36A", soft: "rgba(22,163,106,.12)" },
      { color: "#EA6A2C", soft: "rgba(234,106,44,.13)" },
      { color: "#0C9DC2", soft: "rgba(12,157,194,.12)" },
      { color: "#D94B5C", soft: "rgba(217,75,92,.12)" },
      { color: "#5C6BD9", soft: "rgba(92,107,217,.12)" },
      { color: "#70A11C", soft: "rgba(112,161,28,.13)" }
    ];
    function toneFor(catalog, categoryId) {
      const cats = catalog && Array.isArray(catalog.categories) ? catalog.categories : [];
      const index = cats.findIndex((item) => item.id === categoryId);
      return PALETTE[(index < 0 ? 9 : index) % PALETTE.length];
    }
    function Portal(props) {
      if (typeof document === "undefined") return props.children;
      if (ReactDOM && typeof ReactDOM.createPortal === "function") return ReactDOM.createPortal(props.children, document.body);
      return props.children;
    }
    function Toast() {
      if (!G.toast) return null;
      const error = G.toast.type === "error";
      return h(
        "div",
        { className: "skh-toast" + (error ? " is-error" : ""), role: "status", "aria-live": "polite" },
        h(Icon, { name: error ? "alert" : "check", size: 15 }),
        h("span", null, G.toast.message)
      );
    }
    function EntryButton() {
      useStore();
      useEffect(() => {
        if (!G.catalog && !G.loading) reloadCatalog();
      }, []);
      const count = G.catalog && G.catalog.stats ? G.catalog.stats.visible : 0;
      return h(
        "button",
        {
          type: "button",
          className: "skh-entry" + (G.picker ? " is-open" : ""),
          "data-dsh-skill-hub-entry": "",
          title: "\u6253\u5F00\u6280\u80FD\u4E2D\u5FC3\uFF1A\u6309\u573A\u666F\u627E\u6280\u80FD\uFF0C\u4E00\u952E\u63D2\u5165\u8C03\u7528\u547D\u4EE4",
          "aria-haspopup": "dialog",
          "aria-expanded": G.picker ? "true" : "false",
          onClick: (event) => {
            event.preventDefault();
            event.stopPropagation();
            if (G.picker) closePicker();
            else openPicker();
          }
        },
        h(Icon, { name: "hub", size: 15, weight: 1.9 }),
        h("span", null, "\u6280\u80FD"),
        count > 0 ? h("span", { className: "skh-entry-count" }, count) : null
      );
    }
    const KIND_TAGS = {
      poteto: { id: "poteto", label: "\u571F\u8C46\u5DE5\u4F5C\u6CD5", color: "#7558e8", soft: "rgba(117,88,232,.11)" },
      builtin: { id: "builtin", label: "DSH \u81EA\u5E26", color: "#2563c9", soft: "rgba(37,99,201,.1)" },
      installed: { id: "installed", label: "\u5DF2\u88C5\u6269\u5C55", color: "#0f8a72", soft: "rgba(15,138,114,.1)" }
    };
    const KIND_TAG_ORDER = ["poteto", "builtin", "installed"];
    function isKindTag(value) {
      return value === "poteto" || value === "builtin" || value === "installed";
    }
    function browseModel(catalog, state) {
      const categories = catalog ? catalog.categories : [];
      const visible = catalog ? catalog.skills.filter((skill) => !skill.hidden) : [];
      const needle = String(state.query || "").trim().toLowerCase();
      const activeId = state.activeCat !== "all" && categories.some((c) => c.id === state.activeCat) ? state.activeCat : "all";
      const activeTag = state.activeTag !== "all" && isKindTag(state.activeTag) ? state.activeTag : "all";
      const scoped = visible.filter((skill) => {
        if (activeId !== "all" && skill.categoryId !== activeId) return false;
        if (!needle) return true;
        return [skill.title, skill.name, skill.summary, skill.scenario].some((text) => String(text || "").toLowerCase().includes(needle));
      });
      const tags = KIND_TAG_ORDER.map((id) => ({
        ...KIND_TAGS[id],
        count: scoped.filter((skill) => skill.kind === id).length,
        total: visible.filter((skill) => skill.kind === id).length
      })).filter((tag) => tag.total > 0);
      const matches = activeTag === "all" ? scoped : scoped.filter((skill) => skill.kind === activeTag);
      const activeTagInfo = activeTag === "all" ? null : KIND_TAGS[activeTag];
      const filterNotes = [];
      if (needle) filterNotes.push(`\u5173\u952E\u8BCD\u300C${String(state.query).trim()}\u300D`);
      if (activeTagInfo) filterNotes.push(`\u6807\u7B7E\u300C${activeTagInfo.label}\u300D`);
      const groups = categories.map((category) => ({
        category,
        items: matches.filter((skill) => skill.categoryId === category.id).sort((a, b) => b.usageCount - a.usageCount || String(a.title).localeCompare(String(b.title), "zh-CN"))
      })).filter((group) => group.items.length > 0 && (activeId === "all" || group.category.id === activeId));
      const activeCategory = activeId === "all" ? null : categories.find((c) => c.id === activeId) ?? null;
      const activeTone = activeCategory ? toneFor(catalog, activeCategory.id) : { color: "#4F6EF7", soft: "rgba(79,110,247,.12)" };
      return { categories, visible, needle, activeId, activeTag, scoped, tags, matches, activeTagInfo, filterNotes, groups, activeCategory, activeTone, totalVisible: visible.length };
    }
    function useAnchoredPosition(active) {
      const [pos, setPos] = useState(null);
      useLayoutEffect(() => {
        if (!active) {
          setPos(null);
          return void 0;
        }
        let frame = null;
        const compute = () => {
          try {
            const entry = document.querySelector("[data-dsh-skill-hub-entry]");
            if (!entry) {
              setPos({ left: 16, bottom: 16, width: 880, height: 620 });
              return;
            }
            const rect = entry.getBoundingClientRect();
            const vw = window.innerWidth;
            const vh = window.innerHeight;
            const width = Math.min(900, vw - 16);
            const height = Math.min(640, vh - 24);
            let left = rect.left;
            left = Math.max(8, Math.min(left, vw - width - 8));
            let bottom = vh - rect.top + 10;
            bottom = Math.max(8, Math.min(bottom, vh - height - 8));
            setPos({ left, bottom, width, height });
          } catch (_) {
            setPos({ left: 16, bottom: 16, width: 880, height: 620 });
          }
        };
        compute();
        const schedule = () => {
          if (frame === null) frame = requestAnimationFrame(() => {
            frame = null;
            compute();
          });
        };
        window.addEventListener("resize", schedule);
        window.addEventListener("scroll", schedule, true);
        return () => {
          window.removeEventListener("resize", schedule);
          window.removeEventListener("scroll", schedule, true);
          if (frame !== null) cancelAnimationFrame(frame);
        };
      }, [active]);
      return pos;
    }
    function PickerPortal(props) {
      const g = useStore();
      let liveDraft = "";
      try {
        if (typeof props.useInput === "function") liveDraft = props.useInput((state) => state && typeof state.draft === "string" ? state.draft : "");
      } catch (_) {
        liveDraft = G.draft || "";
      }
      G.draft = typeof liveDraft === "string" ? liveDraft : "";
      let sessionState = null;
      try {
        if (typeof props.useSession === "function") sessionState = props.useSession((state) => state || null);
      } catch (_) {
        sessionState = null;
      }
      if (props.inputActions) G.composerActions = props.inputActions;
      const meta = sessionState && sessionState.meta && typeof sessionState.meta === "object" ? sessionState.meta : {};
      const sessionHeader = sessionState && sessionState.header && typeof sessionState.header === "object" ? sessionState.header : {};
      const workspace = sessionState && sessionState.workspace && typeof sessionState.workspace === "object" ? sessionState.workspace : {};
      const cwd = [props.cwd, props.workspaceRoot, workspace.root, workspace.path, sessionState && sessionState.cwd, meta.cwd, sessionHeader.cwd].find((value) => typeof value === "string" && value) || null;
      useEffect(() => {
        if (typeof cwd === "string" && cwd && cwd !== G.cwd) {
          G.cwd = cwd;
          reloadCatalog({ force: true });
        }
      }, [cwd]);
      useEffect(() => {
        if (!props.inputActions) return;
        G.composerActions = props.inputActions;
      }, [props.inputActions]);
      const open = g.picker;
      const pos = useAnchoredPosition(open);
      useEffect(() => {
        if (!open) return void 0;
        const onKey = (event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            closePicker();
          }
        };
        const onDown = (event) => {
          const target = event.target;
          if (target && target.closest && (target.closest("[data-dsh-skill-hub-picker]") || target.closest("[data-dsh-skill-hub-entry]"))) return;
          closePicker();
        };
        document.addEventListener("keydown", onKey, true);
        document.addEventListener("pointerdown", onDown, true);
        return () => {
          document.removeEventListener("keydown", onKey, true);
          document.removeEventListener("pointerdown", onDown, true);
        };
      }, [open]);
      if (!open) return null;
      const catalog = g.catalog;
      const { categories, visible, needle, activeId, activeTag, scoped, tags, matches, activeTagInfo, filterNotes, groups, activeCategory, activeTone, totalVisible } = browseModel(catalog, g);
      const header = h(
        "div",
        { className: "skh-p-head" },
        h(
          "div",
          { className: "skh-brand" },
          h("span", { className: "skh-brandmark" }, h(Icon, { name: "hub", size: 20, weight: 2 })),
          h("span", { className: "skh-brand-text" }, h("strong", null, "\u6280\u80FD\u4E2D\u5FC3"), h("small", null, "\u6309\u573A\u666F\u627E\u6280\u80FD\uFF0C\u4E00\u53E5\u8BDD\u5F00\u59CB\u5E72\u6D3B"))
        ),
        h(
          "label",
          { className: "skh-search" },
          h(Icon, { name: "search", size: 16 }),
          h("input", {
            type: "text",
            value: g.query,
            autoFocus: true,
            spellCheck: false,
            placeholder: "\u641C\u4E00\u641C\uFF1A\u8C03\u89C6\u9891\u3001\u67E5\u6839\u56E0\u3001\u5199\u6587\u6863\u3001\u505A\u56FE\u8868\u2026",
            "aria-label": "\u641C\u7D22\u6280\u80FD",
            onChange: (event) => {
              G.query = event.target.value;
              emit();
            }
          }),
          g.query ? h("button", { type: "button", className: "skh-search-clear", "aria-label": "\u6E05\u7A7A\u641C\u7D22", onClick: () => {
            G.query = "";
            emit();
          } }, h(Icon, { name: "x", size: 13 })) : null
        ),
        h(
          "button",
          { type: "button", className: "skh-btn skh-manage-entry", onClick: openManager, title: "\u7BA1\u7406\u6280\u80FD\u7684\u540D\u79F0\u3001\u573A\u666F\u5206\u7C7B\u3001\u7528\u9014\u89E3\u91CA\u4E0E\u663E\u793A\u72B6\u6001" },
          h(Icon, { name: "sliders", size: 15 }),
          h("span", null, "\u7BA1\u7406\u6280\u80FD")
        ),
        h("button", { type: "button", className: "skh-iconbtn skh-picker-close", "aria-label": "\u5173\u95ED\u6280\u80FD\u4E2D\u5FC3", onClick: closePicker }, h(Icon, { name: "x", size: 17 }))
      );
      let tagbar = null;
      if (catalog) {
        const tagButtons = [
          h("button", {
            type: "button",
            className: "skh-filterchip" + (activeTag === "all" ? " is-active" : ""),
            "aria-pressed": activeTag === "all",
            onClick: () => {
              G.activeTag = "all";
              emit();
            }
          }, h("span", { className: "skh-tagdot" }), h("span", null, "\u5168\u90E8"), h("span", { className: "skh-filterchip-count" }, scoped.length))
        ];
        for (const tag of tags) {
          tagButtons.push(h("button", {
            key: tag.id,
            type: "button",
            "aria-pressed": activeTag === tag.id,
            className: "skh-filterchip" + (activeTag === tag.id ? " is-active" : ""),
            style: { "--skh-tag-color": tag.color, "--skh-tag-soft": tag.soft },
            title: `\u53EA\u770B\u300C${tag.label}\u300D\u6807\u7B7E${tag.count === 0 && tag.total > 0 ? "\uFF08\u5F53\u524D\u7B5B\u9009\u4E0B\u6CA1\u6709\u7ED3\u679C\uFF09" : ""}`,
            onClick: () => {
              G.activeTag = activeTag === tag.id ? "all" : tag.id;
              emit();
            }
          }, h("span", { className: "skh-tagdot" }), h("span", null, tag.label), h("span", { className: "skh-filterchip-count" }, tag.count)));
        }
        if (activeTag !== "all" || needle || activeId !== "all") {
          tagButtons.push(h("button", {
            type: "button",
            className: "skh-filterclear",
            onClick: () => {
              G.query = "";
              G.activeCat = "all";
              G.activeTag = "all";
              emit();
            }
          }, "\u6E05\u7A7A\u7B5B\u9009"));
        }
        tagbar = h(
          "div",
          { className: "skh-tagbar", role: "group", "aria-label": "\u6309\u6807\u7B7E\u7B5B\u9009\u6280\u80FD" },
          h("span", { className: "skh-tagbar-label" }, "\u6807\u7B7E\u7B5B\u9009"),
          h("div", { className: "skh-tagfilters" }, tagButtons)
        );
      }
      let body;
      if (!catalog && g.loading) {
        body = h(
          "div",
          { className: "skh-center skh-loading" },
          h("div", { className: "skh-spinner" }),
          h("strong", null, "\u6B63\u5728\u6574\u7406\u6280\u80FD\u2026"),
          h("span", null, "\u4ECE DSH \u8BFB\u53D6\u5F53\u524D\u5DF2\u52A0\u8F7D\u7684\u5168\u90E8\u6280\u80FD")
        );
      } else if (!catalog && g.error) {
        body = h(
          "div",
          { className: "skh-center skh-error" },
          h("span", { className: "skh-error-icon" }, h(Icon, { name: "alert", size: 26 })),
          h("strong", null, "\u6682\u65F6\u8BFB\u4E0D\u5230\u6280\u80FD\u5217\u8868"),
          h("span", null, g.error),
          h("button", { type: "button", className: "skh-btn skh-btn-primary", onClick: () => reloadCatalog({ force: true }) }, h(Icon, { name: "refresh", size: 15 }), "\u91CD\u65B0\u52A0\u8F7D")
        );
      } else {
        const aside = h(
          "aside",
          { className: "skh-p-aside" },
          h("div", { className: "skh-side-label" }, "\u6309\u4F7F\u7528\u573A\u666F\u6D4F\u89C8"),
          h(
            "button",
            {
              type: "button",
              className: "skh-catbtn" + (activeId === "all" ? " is-active" : ""),
              style: { "--skh-cat": "#4F6EF7", "--skh-cat-soft": "rgba(79,110,247,.12)" },
              onClick: () => {
                G.activeCat = "all";
                emit();
              }
            },
            h("span", { className: "skh-catbtn-icon" }, h(Icon, { name: "layers", size: 16 })),
            h("span", { className: "skh-catbtn-name" }, "\u5168\u90E8\u6280\u80FD"),
            h("span", { className: "skh-catbtn-count" }, totalVisible)
          ),
          categories.filter((category) => category.visibleCount > 0).map((category) => {
            const tone = toneFor(catalog, category.id);
            return h(
              "button",
              {
                key: category.id,
                type: "button",
                className: "skh-catbtn" + (activeId === category.id ? " is-active" : ""),
                style: { "--skh-cat": tone.color, "--skh-cat-soft": tone.soft },
                onClick: () => {
                  G.activeCat = category.id;
                  emit();
                }
              },
              h("span", { className: "skh-catbtn-icon" }, h(Icon, { name: category.icon, size: 16 })),
              h("span", { className: "skh-catbtn-name" }, category.name),
              h("span", { className: "skh-catbtn-count" }, category.visibleCount)
            );
          }),
          h(
            "div",
            { className: "skh-aside-tip" },
            h("span", { className: "skh-aside-tip-icon" }, h(Icon, { name: "mouse", size: 16 })),
            h("span", null, "\u70B9\u4E00\u4E0B\u5361\u7247\uFF0C\u628A ", h("code", null, "/\u547D\u4EE4"), " \u63D2\u5230\u8F93\u5165\u6846\u5149\u6807\u5904\uFF0C\u518D\u8865\u4E0A\u4F60\u7684\u4EFB\u52A1\u5C31\u884C\u3002")
          )
        );
        const mainHead = h(
          "div",
          { className: "skh-main-head" },
          activeCategory ? h(
            "span",
            { className: "skh-main-titlewrap" },
            h("span", { className: "skh-main-icon", style: { color: activeTone.color, background: activeTone.soft } }, h(Icon, { name: activeCategory.icon, size: 19 })),
            h("span", null, h("strong", null, activeCategory.name), h("small", null, filterNotes.length ? filterNotes.join(" \xB7 ") : activeCategory.description || "\u8FD9\u4E2A\u573A\u666F\u4E0B\u7684\u6280\u80FD"))
          ) : h(
            "span",
            { className: "skh-main-titlewrap" },
            h("span", { className: "skh-main-icon skh-main-icon-all" }, h(Icon, { name: "hub", size: 19 })),
            h("span", null, h("strong", null, filterNotes.length ? `\u627E\u5230 ${matches.length} \u4E2A\u76F8\u5173\u6280\u80FD` : "\u5168\u90E8\u6280\u80FD\uFF0C\u6309\u573A\u666F\u6392\u597D"), h("small", null, filterNotes.length ? filterNotes.join(" \xB7 ") : "\u9009\u4E00\u4E2A\u6700\u8D34\u8FD1\u773C\u4E0B\u4EFB\u52A1\u7684\uFF0C\u4E0D\u7528\u8BB0\u547D\u4EE4\u540D"))
          ),
          h("span", { className: "skh-main-meta" }, g.loading ? "\u6B63\u5728\u5237\u65B0\u2026" : `${matches.length} \u4E2A\u53EF\u7528`)
        );
        let content;
        if (!matches.length) {
          content = h(
            "div",
            { className: "skh-center skh-empty" },
            h("span", { className: "skh-empty-art" }, h(Icon, { name: "search", size: 28 })),
            h("strong", null, filterNotes.length ? "\u6CA1\u6709\u540C\u65F6\u7B26\u5408\u8FD9\u4E9B\u6761\u4EF6\u7684\u6280\u80FD" : activeId !== "all" ? "\u8FD9\u4E2A\u573A\u666F\u6682\u65F6\u8FD8\u6CA1\u6709\u53EF\u89C1\u6280\u80FD" : "\u6CA1\u6709\u627E\u5230\u5339\u914D\u7684\u6280\u80FD"),
            h("span", null, filterNotes.length ? "\u53EF\u4EE5\u6362\u4E00\u4E2A\u6807\u7B7E\u3001\u573A\u666F\u6216\u5173\u952E\u8BCD\uFF0C\u4E5F\u53EF\u4EE5\u4E00\u952E\u6E05\u7A7A\u7B5B\u9009\u91CD\u65B0\u770B\u3002" : "\u53EF\u4EE5\u53BB\u7BA1\u7406\u9875\u770B\u770B\u8FD9\u4E2A\u5206\u7C7B\uFF0C\u6216\u628A\u9690\u85CF\u7684\u6280\u80FD\u91CD\u65B0\u663E\u793A\u51FA\u6765\u3002"),
            h("button", { type: "button", className: "skh-btn", onClick: () => {
              G.query = "";
              G.activeCat = "all";
              G.activeTag = "all";
              emit();
            } }, h(Icon, { name: "refresh", size: 15 }), "\u6E05\u7A7A\u7B5B\u9009")
          );
        } else if (!catalog) {
          content = h("div", { className: "skh-center skh-loading" }, h("div", { className: "skh-spinner" }), h("strong", null, "\u6B63\u5728\u5237\u65B0\u6280\u80FD\u2026"));
        } else {
          content = groups.map((group) => {
            const tone = toneFor(catalog, group.category.id);
            return h(
              "section",
              { key: group.category.id, className: "skh-group" },
              h(
                "div",
                { className: "skh-group-head" },
                h("span", { className: "skh-group-dot", style: { background: tone.color } }),
                h("strong", null, group.category.name),
                h("span", { className: "skh-group-count" }, group.items.length),
                group.category.description ? h("small", null, group.category.description) : null
              ),
              h("div", { className: "skh-cards" }, group.items.map((skill) => h(SkillCard, { key: skill.name, skill, category: group.category, tone, onPick: () => chooseSkill(skill) })))
            );
          });
        }
        body = h("div", { className: "skh-p-body" }, aside, h("main", { className: "skh-p-main" }, mainHead, h("div", { className: "skh-p-scroll" }, content, h(Toast, null))));
      }
      const panel = h("div", {
        className: "skh-root skh-picker",
        role: "dialog",
        "aria-label": "\u6280\u80FD\u4E2D\u5FC3",
        "data-dsh-skill-hub-picker": "",
        style: pos ? { left: pos.left, bottom: pos.bottom, width: pos.width, height: pos.height } : { left: 16, bottom: 16, width: 880, height: 620, visibility: "hidden" }
      }, h("Toast", null), header, tagbar, catalog ? body : h("div", { className: "skh-p-onlybody" }, body));
      return h(Portal, null, panel);
    }
    function scenarioParts(skill) {
      const lines = String(skill.scenario || "").split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
      const example = lines.slice(1).join(" ").replace(/^例[：:]\s*/, "");
      return { intro: lines[0] || "", example };
    }
    function SkillCard(props) {
      const skill = props.skill;
      const category = props.category;
      const tone = props.tone;
      const disabled = skill.userInvocable === false;
      const kindTag = KIND_TAGS[skill.kind] || KIND_TAGS.installed;
      const { intro, example } = scenarioParts(skill);
      return h(
        "button",
        {
          type: "button",
          className: "skh-card",
          disabled,
          style: { "--skh-cat": tone.color, "--skh-cat-soft": tone.soft },
          title: disabled ? "\u8FD9\u4E2A\u6280\u80FD\u4EC5\u4F9B\u4EE3\u7406\u5185\u90E8\u8C03\u7528" : `\u70B9\u51FB\u63D2\u5165 ${skill.command}`,
          "aria-label": `${skill.title}\uFF0C${skill.command}\uFF0C${String(skill.summary || "").replace(/[。！？.!?]+$/, "")}` + (example ? `\u3002\u63D0\u793A\u8BCD\u4F8B\u5B50\uFF1A${example}` : ""),
          onClick: props.onPick
        },
        h("span", { className: "skh-card-icon" }, h(Icon, { name: category.icon || "box", size: 19 })),
        h(
          "span",
          { className: "skh-card-body" },
          h(
            "span",
            { className: "skh-card-top" },
            h("strong", { className: "skh-card-title" }, skill.title),
            h("code", { className: "skh-card-cmd" }, skill.command),
            h("span", { className: "skh-tag", style: { "--skh-tag-color": kindTag.color, "--skh-tag-soft": kindTag.soft } }, kindTag.label),
            skill.usageCount > 0 ? h("span", { className: "skh-usage" }, h(Icon, { name: "clock", size: 11 }), `\u7528\u8FC7 ${skill.usageCount} \u6B21`) : null
          ),
          h("span", { className: "skh-card-summary" }, skill.summary),
          h(
            "span",
            { className: "skh-card-scenario" },
            h("span", { className: "skh-scenario-label" }, "\u6700\u4F73\u573A\u666F"),
            h("span", { className: "skh-scenario-text" }, intro)
          ),
          example ? h(
            "span",
            { className: "skh-card-example" },
            h("span", { className: "skh-example-label" }, "\u63D0\u793A\u8BCD\u4F8B\u5B50"),
            h("span", { className: "skh-example-text" }, `\u201C${example}\u201D`)
          ) : null
        ),
        h("span", { className: "skh-card-action" }, disabled ? "\u4EC5\u5185\u90E8" : h(React.Fragment, null, h("span", null, "\u63D2\u5165"), h(Icon, { name: "corner", size: 14 })))
      );
    }
    function snapshot(skill) {
      return skill ? { title: skill.title, summary: skill.summary, scenario: skill.scenario, categoryId: skill.categoryId, hidden: !!skill.hidden } : { title: "", summary: "", scenario: "", categoryId: "other", hidden: false };
    }
    function SkillsAdmin(props) {
      const catalog = props.catalog;
      const first = catalog.skills.find((skill) => !skill.hidden) || catalog.skills[0] || null;
      const [selectedName, setSelectedName] = useState(first ? first.name : "");
      const [listQuery, setListQuery] = useState("");
      const [draft, setDraft] = useState(snapshot(first));
      const [saving, setSaving] = useState(false);
      const [confirmReset, setConfirmReset] = useState(false);
      const sel = catalog.skills.find((skill) => skill.name === selectedName) || first;
      const key = sel ? [sel.name, sel.title, sel.summary, sel.scenario, sel.categoryId, sel.hidden ? "1" : "0"].join("") : "";
      useEffect(() => {
        setDraft(snapshot(sel));
        setConfirmReset(false);
      }, [key]);
      if (!sel) return h("div", { className: "skh-center skh-empty" }, h(Icon, { name: "box", size: 28 }), h("strong", null, "\u8FD8\u6CA1\u6709\u53D1\u73B0\u53EF\u7BA1\u7406\u7684\u6280\u80FD"), h("span", null, "\u8BF7\u786E\u8BA4 DSH \u7684\u6280\u80FD\u76EE\u5F55\u91CC\u5DF2\u7ECF\u52A0\u8F7D\u4E86\u6280\u80FD\uFF0C\u7136\u540E\u91CD\u65B0\u6253\u5F00\u8FD9\u91CC\u3002"));
      const needle = listQuery.trim().toLowerCase();
      const listed = catalog.skills.filter((skill) => !needle || [skill.title, skill.name, skill.summary, skill.scenario].some((text) => String(text || "").toLowerCase().includes(needle)));
      const dirtyKeys = [];
      if ((draft.title || "").trim() !== sel.title) dirtyKeys.push("title");
      if ((draft.summary || "").trim() !== sel.summary) dirtyKeys.push("summary");
      if ((draft.scenario || "").trim() !== sel.scenario) dirtyKeys.push("scenario");
      if (draft.categoryId !== sel.categoryId) dirtyKeys.push("categoryId");
      if (!!draft.hidden !== !!sel.hidden) dirtyKeys.push("hidden");
      const dirty = dirtyKeys.length > 0;
      const selTone = toneFor(catalog, sel.categoryId);
      const selCategory = catalog.categories.find((category) => category.id === sel.categoryId) || catalog.categories[catalog.categories.length - 1];
      const change = (field, value) => setDraft((previous) => ({ ...previous, [field]: value }));
      async function save() {
        if (!dirty || saving) return;
        const patch = {};
        for (const field of ["title", "summary", "scenario"]) {
          const next = String(draft[field] || "").trim();
          if (next !== sel[field]) patch[field] = next;
        }
        if (draft.categoryId !== sel.categoryId) patch.categoryId = draft.categoryId;
        if (!!draft.hidden !== !!sel.hidden) patch.hidden = !!draft.hidden;
        setSaving(true);
        setConfirmReset(false);
        try {
          await api("/skill/update", { name: sel.name, patch });
          await reloadCatalog({ force: true });
          notify("\u5DF2\u4FDD\u5B58\uFF0C\u65B0\u7684\u8BF4\u660E\u4F1A\u7ACB\u5373\u51FA\u73B0\u5728\u6280\u80FD\u9762\u677F\u91CC\u3002");
        } catch (err) {
          notify(err instanceof Error ? err.message : "\u4FDD\u5B58\u5931\u8D25", "error");
        } finally {
          setSaving(false);
        }
      }
      async function resetSkill() {
        if (!confirmReset) {
          setConfirmReset(true);
          return;
        }
        setSaving(true);
        try {
          await api("/skill/reset", { name: sel.name });
          await reloadCatalog({ force: true });
          notify("\u5DF2\u6062\u590D\u8FD9\u4E2A\u6280\u80FD\u7684\u9ED8\u8BA4\u540D\u79F0\u3001\u8BF4\u660E\u4E0E\u5206\u7C7B\u3002");
        } catch (err) {
          notify(err instanceof Error ? err.message : "\u6062\u590D\u5931\u8D25", "error");
        } finally {
          setSaving(false);
          setConfirmReset(false);
        }
      }
      const list = h(
        "div",
        { className: "skh-m-list" },
        h(
          "div",
          { className: "skh-list-head" },
          h(
            "label",
            { className: "skh-search skh-search-small" },
            h(Icon, { name: "search", size: 15 }),
            h("input", { type: "text", value: listQuery, placeholder: "\u641C\u7D22\u8981\u7BA1\u7406\u7684\u6280\u80FD\u2026", "aria-label": "\u641C\u7D22\u8981\u7BA1\u7406\u7684\u6280\u80FD", onChange: (event) => setListQuery(event.target.value) }),
            listQuery ? h("button", { type: "button", className: "skh-search-clear", "aria-label": "\u6E05\u7A7A\u5217\u8868\u641C\u7D22", onClick: () => setListQuery("") }, h(Icon, { name: "x", size: 12 })) : null
          ),
          h("div", { className: "skh-list-meta" }, `\u5171 ${listed.length} \u4E2A\u6280\u80FD` + (listed.length !== catalog.skills.length ? `\uFF08\u5168\u90E8 ${catalog.skills.length}\uFF09` : ""))
        ),
        h(
          "div",
          { className: "skh-listscroll" },
          listed.length === 0 ? h("div", { className: "skh-list-empty" }, "\u6CA1\u6709\u5339\u914D\u7684\u6280\u80FD\uFF0C\u6362\u4E2A\u5173\u952E\u8BCD\u8BD5\u8BD5\u3002") : listed.map((skill) => {
            const active = skill.name === sel.name;
            const tone = toneFor(catalog, skill.categoryId);
            return h(
              "button",
              {
                key: skill.name,
                type: "button",
                className: "skh-listitem" + (active ? " is-active" : ""),
                style: { "--skh-cat": tone.color },
                onClick: () => {
                  setSelectedName(skill.name);
                  setConfirmReset(false);
                }
              },
              h("span", { className: "skh-listitem-dot", style: { background: tone.color } }),
              h("span", { className: "skh-listitem-text" }, h("strong", null, skill.title), h("code", null, skill.command)),
              skill.customized ? h("span", { className: "skh-minidot", title: "\u5DF2\u81EA\u5B9A\u4E49" }) : null,
              skill.hidden ? h("span", { className: "skh-hiddenmark", title: "\u5DF2\u4ECE\u6280\u80FD\u9762\u677F\u9690\u85CF" }, h(Icon, { name: "off", size: 14 })) : null,
              skill.usageCount > 0 ? h("span", { className: "skh-listitem-usage", title: `\u5DF2\u4F7F\u7528 ${skill.usageCount} \u6B21` }, skill.usageCount) : null
            );
          })
        )
      );
      const editor = h(
        "div",
        { className: "skh-editor" },
        h(
          "div",
          { className: "skh-ed-head" },
          h("span", { className: "skh-ed-icon", style: { color: selTone.color, background: selTone.soft } }, h(Icon, { name: selCategory.icon || "box", size: 23 })),
          h(
            "span",
            { className: "skh-ed-title" },
            h("span", { className: "skh-ed-titleline" }, h("strong", null, sel.title), h("code", null, sel.command), sel.customized ? h("span", { className: "skh-badge-custom" }, "\u5DF2\u81EA\u5B9A\u4E49") : null),
            h("span", { className: "skh-ed-sub" }, `${selCategory.name} \xB7 ${sel.kind === "poteto" ? "\u571F\u8C46\u5DE5\u4F5C\u6CD5\u6269\u5C55" : sel.kind === "builtin" ? "DSH \u5185\u7F6E\u8BF4\u660E" : "\u65B0\u52A0\u8F7D\u7684\u6280\u80FD"}` + (sel.usageCount > 0 ? ` \xB7 \u5DF2\u63D2\u5165 ${sel.usageCount} \u6B21` : ""))
          ),
          sel.kind === "poteto" ? h("span", { className: "skh-ed-watermark" }, h(Icon, { name: "star", size: 15 }), "\u4E2D\u6587\u6269\u5C55") : null
        ),
        h(
          "div",
          { className: "skh-form" },
          h(
            "label",
            { className: "skh-field" },
            h("span", { className: "skh-field-label" }, h("strong", null, "\u663E\u793A\u540D\u79F0"), h("small", null, "\u5728\u5217\u8868\u91CC\u4E00\u773C\u8BA4\u51FA\u7684\u77ED\u6807\u9898\uFF0C\u7559\u7A7A\u6062\u590D\u9ED8\u8BA4")),
            h("input", { type: "text", value: draft.title, maxLength: 80, placeholder: `\u9ED8\u8BA4\uFF1A${sel.defaults.title}`, onChange: (event) => change("title", event.target.value) })
          ),
          h(
            "div",
            { className: "skh-form-row" },
            h(
              "label",
              { className: "skh-field skh-field-grow" },
              h("span", { className: "skh-field-label" }, h("strong", null, "\u4F7F\u7528\u573A\u666F\u5206\u7C7B"), h("small", null, "\u51B3\u5B9A\u5B83\u51FA\u73B0\u5728\u9762\u677F\u7684\u54EA\u4E2A\u5206\u7EC4")),
              h("select", { value: draft.categoryId, onChange: (event) => change("categoryId", event.target.value) }, catalog.categories.map((category) => h("option", { key: category.id, value: category.id }, `${category.name}\uFF08${category.count}\uFF09`)))
            ),
            h(
              "div",
              { className: "skh-field skh-field-switch" },
              h("span", { className: "skh-field-label" }, h("strong", null, "\u5728\u6280\u80FD\u9762\u677F\u663E\u793A"), h("small", null, draft.hidden ? "\u5F53\u524D\u5DF2\u9690\u85CF\uFF0C\u53EA\u80FD\u5728\u8FD9\u91CC\u770B\u5230" : "\u5F53\u524D\u53EF\u89C1\uFF0C\u4F1A\u51FA\u73B0\u5728\u6D4F\u89C8\u9762\u677F")),
              h("button", {
                type: "button",
                role: "switch",
                "aria-checked": draft.hidden ? "false" : "true",
                "aria-label": "\u5728\u6280\u80FD\u9762\u677F\u663E\u793A",
                className: "skh-switch" + (draft.hidden ? "" : " is-on"),
                onClick: () => change("hidden", !draft.hidden)
              }, h("span", { className: "skh-switch-knob" }))
            )
          ),
          h(
            "label",
            { className: "skh-field" },
            h("span", { className: "skh-field-label" }, h("strong", null, "\u7ED9\u7528\u6237\u770B\u7684\u89E3\u91CA"), h("small", null, "\u4E00\u4E24\u53E5\u8BDD\u8BF4\u660E\u5B83\u80FD\u5E2E\u4F60\u505A\u4EC0\u4E48\uFF0C\u907F\u514D\u672F\u8BED\u5806\u780C")),
            h("textarea", { rows: 3, value: draft.summary, maxLength: 600, placeholder: `\u9ED8\u8BA4\uFF1A${sel.defaults.summary}`, onChange: (event) => change("summary", event.target.value) })
          ),
          h(
            "label",
            { className: "skh-field" },
            h("span", { className: "skh-field-label" }, h("strong", null, "\u6700\u4F73\u573A\u666F\u4E0E\u63D0\u793A\u8BCD\u4F8B\u5B50"), h("small", null, "\u7B2C\u4E00\u884C\u5199\u8C03\u7528\u547D\u4EE4\uFF0C\u6362\u884C\u540E\u5199\u7528\u6237\u53EF\u76F4\u63A5\u6539\u7528\u7684\u63D0\u793A\u8BCD\u4F8B\u5B50")),
            h("textarea", { rows: 3, value: draft.scenario, maxLength: 500, placeholder: `\u9ED8\u8BA4\uFF1A${sel.defaults.scenario}`, onChange: (event) => change("scenario", event.target.value) })
          )
        ),
        h(
          "div",
          { className: "skh-ed-foot" },
          h(
            "div",
            { className: "skh-ed-foot-left" },
            h("button", { type: "button", className: "skh-btn", disabled: !dirty || saving, onClick: () => setDraft(snapshot(sel)) }, h(Icon, { name: "undo", size: 15 }), "\u64A4\u9500\u4FEE\u6539"),
            h("button", { type: "button", className: "skh-btn skh-btn-quiet" + (confirmReset ? " is-danger" : ""), disabled: !sel.customized && !confirmReset || saving, onClick: resetSkill }, h(Icon, { name: "reset", size: 15 }), confirmReset ? "\u518D\u70B9\u4E00\u6B21\u786E\u8BA4\u6062\u590D" : "\u6062\u590D\u9ED8\u8BA4")
          ),
          h(
            "div",
            { className: "skh-ed-foot-right" },
            h("button", { type: "button", className: "skh-btn", disabled: sel.userInvocable === false, title: sel.userInvocable === false ? "\u4EC5\u4F9B\u4EE3\u7406\u5185\u90E8\u8C03\u7528" : "\u4FDD\u5B58\u5E76\u56DE\u5230\u8F93\u5165\u6846\u4F7F\u7528\u8FD9\u4E2A\u6280\u80FD", onClick: () => chooseSkill(sel) }, h(Icon, { name: "corner", size: 15 }), "\u63D2\u5165\u5230\u8F93\u5165\u6846"),
            h("button", { type: "button", className: "skh-btn skh-btn-primary", disabled: !dirty || saving, onClick: save }, saving ? h("span", { className: "skh-btn-spinner" }) : h(Icon, { name: "check", size: 15, weight: 2.1 }), saving ? "\u6B63\u5728\u4FDD\u5B58\u2026" : "\u4FDD\u5B58\u4FEE\u6539")
          )
        ),
        dirty ? h("div", { className: "skh-dirtyhint" }, "\u6709\u672A\u4FDD\u5B58\u7684\u4FEE\u6539\uFF1B\u4FDD\u5B58\u540E\u4F1A\u7ACB\u5373\u5199\u5165\u6280\u80FD\u4E2D\u5FC3\uFF0C\u4E0D\u9700\u8981\u91CD\u542F\u3002") : null
      );
      return h("div", { className: "skh-m-skills" }, list, editor);
    }
    const CATEGORY_ICON_CHOICES = ["layers", "compass", "sparkles", "code", "shield", "message", "palette", "play", "file", "book", "plug", "terminal", "heart", "star", "box"];
    function CategoryRow(props) {
      const cat = props.category;
      const [editName, setEditName] = useState(cat.name);
      const [editDesc, setEditDesc] = useState(cat.description || "");
      const [saving, setSaving] = useState(false);
      const [confirming, setConfirming] = useState(false);
      useEffect(() => {
        setEditName(cat.name);
        setEditDesc(cat.description || "");
      }, [cat.name, cat.description]);
      const dirty = editName.trim() !== cat.name || editDesc.trim() !== (cat.description || "");
      const isFallback = cat.id === "other";
      async function save() {
        if (!editName.trim()) {
          notify("\u5206\u7C7B\u540D\u79F0\u4E0D\u80FD\u4E3A\u7A7A\u3002", "error");
          return;
        }
        setSaving(true);
        try {
          await api("/category/upsert", { category: { id: cat.id, name: editName, description: editDesc } });
          await reloadCatalog({ force: true });
          notify(`\u5DF2\u4FDD\u5B58\u573A\u666F\u300C${editName.trim()}\u300D\u3002`);
        } catch (err) {
          notify(err instanceof Error ? err.message : "\u4FDD\u5B58\u5206\u7C7B\u5931\u8D25", "error");
        } finally {
          setSaving(false);
        }
      }
      async function remove() {
        if (isFallback) return;
        if (!confirming) {
          setConfirming(true);
          return;
        }
        setSaving(true);
        try {
          await api("/category/delete", { id: cat.id });
          await reloadCatalog({ force: true });
          notify(cat.count > 0 ? `\u5DF2\u5220\u9664\u573A\u666F\uFF0C\u539F\u6765\u7684 ${cat.count} \u4E2A\u6280\u80FD\u5DF2\u5F52\u5165\u300C\u5176\u4ED6\u6280\u80FD\u300D\u3002` : "\u5DF2\u5220\u9664\u8FD9\u4E2A\u7A7A\u573A\u666F\u3002");
        } catch (err) {
          notify(err instanceof Error ? err.message : "\u5220\u9664\u5206\u7C7B\u5931\u8D25", "error");
          setConfirming(false);
          setSaving(false);
        }
      }
      return h(
        "div",
        { className: "skh-catcard" + (dirty ? " is-dirty" : ""), style: { "--skh-cat": props.tone.color, "--skh-cat-soft": props.tone.soft } },
        h(
          "div",
          { className: "skh-catcard-head" },
          h("span", { className: "skh-catcard-icon" }, h(Icon, { name: cat.icon || "layers", size: 20 })),
          h(
            "span",
            { className: "skh-catcard-title" },
            isFallback ? h("strong", null, editName || cat.name) : h("input", { type: "text", value: editName, maxLength: 30, "aria-label": "\u5206\u7C7B\u540D\u79F0", placeholder: "\u5206\u7C7B\u540D\u79F0", onChange: (event) => setEditName(event.target.value) }),
            h("small", null, `${cat.count} \u4E2A\u6280\u80FD` + (cat.visibleCount !== cat.count ? `\uFF0C\u5176\u4E2D ${cat.visibleCount} \u4E2A\u53EF\u89C1` : isFallback ? " \xB7 \u515C\u5E95\u5206\u7C7B\u4E0D\u53EF\u5220\u9664" : ""))
          ),
          h(
            "div",
            { className: "skh-catcard-order" },
            h("button", { type: "button", className: "skh-iconbtn skh-iconbtn-small", title: "\u4E0A\u79FB", "aria-label": "\u4E0A\u79FB\u5206\u7C7B", disabled: props.index === 0 || props.busy, onClick: () => props.onMove(-1) }, h(Icon, { name: "up", size: 15 })),
            h("button", { type: "button", className: "skh-iconbtn skh-iconbtn-small", title: "\u4E0B\u79FB", "aria-label": "\u4E0B\u79FB\u5206\u7C7B", disabled: props.index === props.total - 1 || props.busy, onClick: () => props.onMove(1) }, h(Icon, { name: "down", size: 15 }))
          )
        ),
        h("textarea", { className: "skh-catcard-desc", rows: 2, value: editDesc, maxLength: 160, placeholder: "\u5199\u4E00\u53E5\u8FD9\u4E2A\u573A\u666F\u9002\u5408\u5904\u7406\u4EC0\u4E48\u2026", "aria-label": "\u5206\u7C7B\u8BF4\u660E", onChange: (event) => setEditDesc(event.target.value) }),
        h(
          "div",
          { className: "skh-catcard-actions" },
          h("button", { type: "button", className: "skh-btn skh-btn-small skh-btn-quiet" + (confirming ? " is-danger" : ""), disabled: isFallback || saving || props.busy, title: isFallback ? "\u201C\u5176\u4ED6\u6280\u80FD\u201D\u662F\u515C\u5E95\u5206\u7C7B\uFF0C\u4E0D\u80FD\u5220\u9664" : "\u5220\u9664\u5206\u7C7B", onClick: remove }, h(Icon, { name: "trash", size: 14 }), confirming ? cat.count > 0 ? `\u786E\u8BA4\u5220\u9664\uFF1F${cat.count} \u4E2A\u6280\u80FD\u79FB\u5230\u5176\u4ED6` : "\u518D\u70B9\u4E00\u6B21\u786E\u8BA4\u5220\u9664" : "\u5220\u9664"),
          h("span", { className: "skh-flexspacer" }),
          dirty ? h(
            React.Fragment,
            null,
            h("button", { type: "button", className: "skh-btn skh-btn-small", disabled: saving, onClick: () => {
              setEditName(cat.name);
              setEditDesc(cat.description || "");
              setConfirming(false);
            } }, "\u64A4\u9500"),
            h("button", { type: "button", className: "skh-btn skh-btn-small skh-btn-primary", disabled: saving, onClick: save }, saving ? "\u4FDD\u5B58\u4E2D\u2026" : "\u4FDD\u5B58")
          ) : h("span", { className: "skh-catcard-saved" }, h(Icon, { name: "check", size: 13 }), "\u5DF2\u540C\u6B65")
        )
      );
    }
    function CategoriesAdmin(props) {
      const catalog = props.catalog;
      const [adding, setAdding] = useState(false);
      const [newName, setNewName] = useState("");
      const [newDesc, setNewDesc] = useState("");
      const [newIcon, setNewIcon] = useState("layers");
      const [busy, setBusy] = useState(false);
      const tone = adding ? PALETTE[catalog.categories.length % PALETTE.length] : null;
      async function move(id, delta) {
        const ids = catalog.categories.map((category) => category.id);
        const from = ids.indexOf(id);
        const to = from + delta;
        if (from < 0 || to < 0 || to >= ids.length) return;
        [ids[from], ids[to]] = [ids[to], ids[from]];
        setBusy(true);
        try {
          await api("/category/reorder", { ids });
          await reloadCatalog({ force: true });
          notify("\u5DF2\u8C03\u6574\u573A\u666F\u7684\u6D4F\u89C8\u987A\u5E8F\u3002");
        } catch (err) {
          notify(err instanceof Error ? err.message : "\u8C03\u6574\u987A\u5E8F\u5931\u8D25", "error");
        } finally {
          setBusy(false);
        }
      }
      async function create() {
        if (!newName.trim()) {
          notify("\u5148\u7ED9\u65B0\u573A\u666F\u8D77\u4E2A\u540D\u5B57\u3002", "error");
          return;
        }
        setBusy(true);
        try {
          await api("/category/upsert", { category: { name: newName, description: newDesc, icon: newIcon } });
          await reloadCatalog({ force: true });
          notify(`\u65B0\u573A\u666F\u300C${newName.trim()}\u300D\u5DF2\u521B\u5EFA\uFF0C\u73B0\u5728\u53EF\u4EE5\u628A\u6280\u80FD\u5F52\u5230\u8FD9\u91CC\u3002`);
          setNewName("");
          setNewDesc("");
          setNewIcon("layers");
          setAdding(false);
        } catch (err) {
          notify(err instanceof Error ? err.message : "\u521B\u5EFA\u573A\u666F\u5931\u8D25", "error");
        } finally {
          setBusy(false);
        }
      }
      const creator = tone ? h(
        "div",
        { className: "skh-newcat", style: { "--skh-cat": tone.color, "--skh-cat-soft": tone.soft } },
        h(
          "div",
          { className: "skh-newcat-head" },
          h("span", { className: "skh-catcard-icon" }, h(Icon, { name: newIcon, size: 20 })),
          h("strong", null, "\u65B0\u5EFA\u4F7F\u7528\u573A\u666F"),
          h("span", { className: "skh-flexspacer" }),
          h("button", { type: "button", className: "skh-iconbtn skh-iconbtn-small", "aria-label": "\u53D6\u6D88\u65B0\u5EFA\u573A\u666F", disabled: busy, onClick: () => setAdding(false) }, h(Icon, { name: "x", size: 15 }))
        ),
        h(
          "div",
          { className: "skh-newcat-fields" },
          h(
            "label",
            { className: "skh-field skh-field-grow" },
            h("span", { className: "skh-field-label" }, h("strong", null, "\u573A\u666F\u540D\u79F0"), h("small", null, "\u6700\u597D\u662F\u4E00\u4E2A\u52A8\u4F5C\u6216\u65F6\u523B\uFF0C\u800C\u4E0D\u662F\u62BD\u8C61\u540D\u8BCD")),
            h("input", { type: "text", value: newName, maxLength: 30, autoFocus: true, placeholder: "\u4F8B\u5982\uFF1A\u6570\u636E\u5206\u6790\u3001\u4E0A\u7EBF\u524D\u68C0\u67E5\u3001\u5BA2\u6237\u6C9F\u901A", onChange: (event) => setNewName(event.target.value) })
          ),
          h(
            "label",
            { className: "skh-field skh-field-grow" },
            h("span", { className: "skh-field-label" }, h("strong", null, "\u4E00\u53E5\u8BDD\u8BF4\u660E"), h("small", null, "\u544A\u8BC9\u7528\u6237\u8FD9\u4E2A\u5206\u7EC4\u9002\u5408\u5904\u7406\u4EC0\u4E48")),
            h("input", { type: "text", value: newDesc, maxLength: 160, placeholder: "\u4F8B\u5982\uFF1A\u8BFB\u6570\u636E\u3001\u627E\u89C4\u5F8B\u3001\u505A\u56FE\u8868\u548C\u4EA4\u4ED8\u7ED3\u8BBA\u3002", onChange: (event) => setNewDesc(event.target.value) })
          )
        ),
        h(
          "div",
          { className: "skh-iconpick" },
          h("span", { className: "skh-iconpick-label" }, "\u9009\u4E2A\u56FE\u6807"),
          CATEGORY_ICON_CHOICES.map((icon) => h("button", { key: icon, type: "button", className: "skh-iconchoice" + (newIcon === icon ? " is-active" : ""), "aria-label": `\u56FE\u6807 ${icon}`, title: icon, onClick: () => setNewIcon(icon) }, h(Icon, { name: icon, size: 16 })))
        ),
        h(
          "div",
          { className: "skh-newcat-foot" },
          h("span", { className: "skh-newcat-hint" }, "\u65B0\u573A\u666F\u4F1A\u51FA\u73B0\u5728\u300C\u5176\u4ED6\u6280\u80FD\u300D\u4E4B\u524D\uFF0C\u53EF\u968F\u65F6\u91CD\u547D\u540D\u3001\u6392\u5E8F\u6216\u5220\u9664\u3002"),
          h("button", { type: "button", className: "skh-btn", disabled: busy, onClick: () => {
            setAdding(false);
            setNewName("");
            setNewDesc("");
            setNewIcon("layers");
          } }, "\u53D6\u6D88"),
          h("button", { type: "button", className: "skh-btn skh-btn-primary", disabled: busy || !newName.trim(), onClick: create }, busy ? "\u6B63\u5728\u521B\u5EFA\u2026" : "\u521B\u5EFA\u573A\u666F")
        )
      ) : null;
      const grid = h(
        "div",
        { className: "skh-cat-grid" },
        catalog.categories.map((category, index) => h(CategoryRow, {
          key: category.id,
          category,
          index,
          total: catalog.categories.length,
          tone: PALETTE[index % PALETTE.length],
          busy,
          onMove: (delta) => move(category.id, delta)
        }))
      );
      return h(
        "div",
        { className: "skh-cat-admin" },
        h(
          "div",
          { className: "skh-cat-toolbar" },
          h("span", { className: "skh-cat-toolbar-text" }, h("strong", null, "\u6309\u4F7F\u7528\u573A\u666F\u7EC4\u7EC7\u6280\u80FD"), h("small", null, "\u6539\u540D\u79F0\u548C\u8BF4\u660E\u3001\u8C03\u6574\u987A\u5E8F\u6216\u5220\u9664\u5206\u7EC4\u90FD\u4F1A\u7ACB\u5373\u751F\u6548\uFF1B\u5220\u9664\u5206\u7EC4\u65F6\uFF0C\u91CC\u9762\u7684\u6280\u80FD\u4E0D\u4F1A\u4E22\u5931\uFF0C\u4F1A\u79FB\u5230\u515C\u5E95\u5206\u7EC4\u3002")),
          h("button", { type: "button", className: "skh-btn skh-btn-primary", disabled: busy, onClick: () => {
            setAdding(true);
            setNewName("");
            setNewDesc("");
            setNewIcon("layers");
          } }, h(Icon, { name: "plus", size: 15, weight: 2.1 }), "\u65B0\u5EFA\u573A\u666F")
        ),
        h("div", { className: "skh-cat-scroll" }, creator, grid)
      );
    }
    function ManagerPortal() {
      const g = useStore();
      const open = g.manager;
      useEffect(() => {
        if (!open) return void 0;
        const onKey = (event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            closeManager();
          }
        };
        document.addEventListener("keydown", onKey, true);
        return () => document.removeEventListener("keydown", onKey, true);
      }, [open]);
      if (!open) return null;
      const catalog = g.catalog;
      const stats = catalog && catalog.stats ? catalog.stats : null;
      const head = h(
        "div",
        { className: "skh-m-head" },
        h(
          "span",
          { className: "skh-brand skh-brand-manager" },
          h("span", { className: "skh-brandmark" }, h(Icon, { name: "hub", size: 20, weight: 2 })),
          h("span", { className: "skh-brand-text" }, h("strong", null, "\u6280\u80FD\u4E2D\u5FC3", h("span", { className: "skh-manager-pill" }, "\u7BA1\u7406")), h("small", null, "\u8BA9\u6BCF\u4E2A\u6280\u80FD\u90FD\u6709\u6E05\u695A\u7684\u540D\u5B57\u3001\u5F52\u5904\u548C\u7528\u6CD5"))
        ),
        h(
          "div",
          { className: "skh-m-tabs", role: "tablist", "aria-label": "\u7BA1\u7406\u5185\u5BB9" },
          h("button", { type: "button", role: "tab", "aria-selected": g.tab === "skills" ? "true" : "false", className: "skh-tab" + (g.tab === "skills" ? " is-active" : ""), onClick: () => {
            G.tab = "skills";
            G.toast = null;
            emit();
          } }, h(Icon, { name: "sliders", size: 15 }), "\u6280\u80FD\u7BA1\u7406", stats ? h("span", null, stats.total) : null),
          h("button", { type: "button", role: "tab", "aria-selected": g.tab === "categories" ? "true" : "false", className: "skh-tab" + (g.tab === "categories" ? " is-active" : ""), onClick: () => {
            G.tab = "categories";
            G.toast = null;
            emit();
          } }, h(Icon, { name: "layers", size: 15 }), "\u573A\u666F\u5206\u7C7B", stats ? h("span", null, stats.categories) : null)
        ),
        h("span", { className: "skh-flexspacer" }),
        stats ? h("span", { className: "skh-m-stats", title: `\u5171 ${stats.total} \u4E2A\u6280\u80FD\uFF0C\u5176\u4E2D ${stats.visible} \u4E2A\u5728\u9762\u677F\u53EF\u89C1\uFF0C${stats.customized} \u4E2A\u5DF2\u81EA\u5B9A\u4E49` }, `${stats.visible} \u4E2A\u53EF\u89C1`, h("i", null), `${stats.categories} \u4E2A\u573A\u666F`) : null,
        h("button", { type: "button", className: "skh-iconbtn", "aria-label": "\u5173\u95ED\u7BA1\u7406\u9875", title: "\u5173\u95ED\uFF0C\u56DE\u5230\u5BF9\u8BDD", onClick: closeManager }, h(Icon, { name: "x", size: 18 }))
      );
      let body;
      if (catalog) {
        body = h("div", { className: "skh-m-body" }, g.tab === "skills" ? h(SkillsAdmin, { catalog }) : h(CategoriesAdmin, { catalog }), h(Toast, null));
      } else if (g.error) {
        const errorBox = h(
          "div",
          { className: "skh-center skh-error" },
          h("span", { className: "skh-error-icon" }, h(Icon, { name: "alert", size: 26 })),
          h("strong", null, "\u6682\u65F6\u8BFB\u4E0D\u5230\u6280\u80FD\u5217\u8868"),
          h("span", null, g.error),
          h("button", { type: "button", className: "skh-btn skh-btn-primary", onClick: () => reloadCatalog({ force: true }) }, h(Icon, { name: "refresh", size: 15 }), "\u91CD\u65B0\u52A0\u8F7D")
        );
        body = h("div", { className: "skh-m-body skh-m-loading" }, errorBox);
      } else {
        const loadingBox = h("div", { className: "skh-center skh-loading" }, h("div", { className: "skh-spinner" }), h("strong", null, "\u6B63\u5728\u6574\u7406\u6280\u80FD\u2026"));
        body = h("div", { className: "skh-m-body skh-m-loading" }, loadingBox);
      }
      const manager = h("div", { className: "skh-manager", role: "dialog", "aria-modal": "true", "aria-label": "\u6280\u80FD\u4E2D\u5FC3\u7BA1\u7406\u9875" }, head, body);
      const shell = h("div", { className: "skh-root skh-manager-backdrop", onMouseDown: (event) => {
        if (event.target === event.currentTarget) closeManager();
      } }, manager);
      return h(Portal, null, shell);
    }
    const CSS = `
.skh-entry,.skh-root{
  --skh-accent:#5268f5;--skh-accent-2:#7558f4;--skh-accent-soft:rgba(82,104,245,.11);
  --skh-bg:var(--dsw-alias-bg-layer-1,#ffffff);--skh-soft:var(--dsw-alias-bg-layer-2,#f5f7fb);--skh-el:var(--dsw-alias-bg-layer-3,#ffffff);
  --skh-text:var(--dsw-alias-label-primary,#1e2433);--skh-text2:var(--dsw-alias-label-secondary,#536074);--skh-muted:var(--dsw-alias-label-tertiary,#7d889d);
  --skh-border:var(--dsw-alias-border-l1,rgba(24,39,75,.11));--skh-border2:var(--dsw-alias-border-l2,rgba(24,39,75,.18));
  --skh-hover:var(--dsw-alias-interactive-bg-hover,rgba(82,104,245,.065));--skh-danger:#d9485f;--skh-success:#13936b;
  --skh-font:var(--dsw-alias-font-family,"Segoe UI","Microsoft YaHei UI","PingFang SC",system-ui,sans-serif);
  --skh-mono:"Cascadia Code","SFMono-Regular",Consolas,monospace;
}
.skh-root,.skh-root *,.skh-entry{box-sizing:border-box}
.skh-root{font-family:var(--skh-font);color:var(--skh-text);font-size:14px;line-height:1.5;-webkit-font-smoothing:antialiased}
.skh-svg{display:inline-block;flex:none;vertical-align:middle}
.skh-root button,.skh-root input,.skh-root textarea,.skh-root select{font:inherit;color:inherit}
.skh-root button{cursor:pointer}
.skh-root button:disabled{cursor:not-allowed}
.skh-root :focus-visible,.skh-entry:focus-visible{outline:2px solid var(--skh-accent);outline-offset:1px}
.skh-flexspacer{flex:1 1 auto}
.skh-entry{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 9px;border-radius:9px;color:var(--skh-text2);font:600 12.5px/1 var(--skh-font);cursor:pointer;white-space:nowrap;transition:background .15s,color .15s,box-shadow .15s;position:relative}
.skh-entry:hover{background:var(--skh-hover);color:var(--skh-accent)}
.skh-entry.is-open{background:var(--skh-accent-soft);color:var(--skh-accent)}
.skh-entry .skh-svg{color:var(--skh-accent)}
.skh-entry-count{display:inline-flex;align-items:center;justify-content:center;min-width:19px;height:18px;padding:0 5px;border-radius:99px;background:var(--skh-accent-soft);color:var(--skh-accent);font-size:10.5px;font-weight:700;font-variant-numeric:tabular-nums}

/* \u6D4F\u89C8\u9762\u677F */
.skh-picker{position:fixed;z-index:2147483001;display:flex;flex-direction:column;overflow:hidden;background:var(--skh-bg);border:1px solid var(--skh-border);border-radius:20px;box-shadow:0 28px 70px rgba(15,23,42,.24),0 6px 20px rgba(15,23,42,.09);animation:skh-rise .17s cubic-bezier(.2,.8,.2,1);isolation:isolate}
.skh-p-head{display:flex;align-items:center;gap:12px;padding:15px 16px 14px 18px;border-bottom:1px solid var(--skh-border);background:var(--skh-bg);flex:none}
.skh-tagbar{display:flex;align-items:center;gap:10px;min-width:0;padding:9px 16px 9px 18px;border-bottom:1px solid var(--skh-border);background:var(--skh-soft);flex:none}
.skh-tagbar-label{flex:none;font-size:11.5px;font-weight:700;letter-spacing:.02em;color:var(--skh-muted);white-space:nowrap}
.skh-tagfilters{display:flex;align-items:center;gap:6px;min-width:0;flex:1 1 auto;overflow-x:auto;scrollbar-width:none;padding:1px}
.skh-tagfilters::-webkit-scrollbar{display:none}
.skh-filterchip{--skh-tag-color:var(--skh-accent);--skh-tag-soft:var(--skh-accent-soft);display:inline-flex;align-items:center;gap:5px;height:28px;padding:0 9px 0 8px;border-radius:99px;border:1px solid var(--skh-border);background:var(--skh-bg);color:var(--skh-text2);font-size:12px;font-weight:600;line-height:1;white-space:nowrap;flex:none;transition:background .15s,border-color .15s,color .15s,box-shadow .15s}
.skh-filterchip:hover:not(.is-active){border-color:var(--skh-tag-color);color:var(--skh-text);background:var(--skh-bg)}
.skh-filterchip.is-active{border-color:transparent;background:var(--skh-tag-color);color:#fff;box-shadow:0 3px 9px color-mix(in srgb,var(--skh-tag-color) 28%,transparent)}
.skh-tagdot{width:6px;height:6px;border-radius:99px;background:var(--skh-tag-color);flex:none}
.skh-filterchip.is-active .skh-tagdot{background:#fff;opacity:.9}
.skh-filterchip-count{display:inline-flex;align-items:center;justify-content:center;min-width:17px;height:17px;padding:0 4px;border-radius:99px;background:var(--skh-soft);color:var(--skh-muted);font-size:10px;font-weight:700;font-variant-numeric:tabular-nums}
.skh-filterchip.is-active .skh-filterchip-count{background:rgba(255,255,255,.22);color:#fff}
.skh-filterclear{flex:none;height:26px;padding:0 7px;border:0;border-radius:7px;background:transparent;color:var(--skh-muted);font-size:11.5px;font-weight:600;white-space:nowrap}
.skh-filterclear:hover{background:var(--skh-bg);color:var(--skh-accent)}
.skh-brand{display:flex;align-items:center;gap:10px;min-width:0;flex:none}
.skh-brandmark{display:inline-flex;align-items:center;justify-content:center;width:35px;height:35px;border-radius:11px;color:#fff;background:linear-gradient(140deg,#5a8dff 0%,#5268f5 52%,#8058ee 100%);box-shadow:0 5px 13px rgba(82,104,245,.3),inset 0 1px 0 rgba(255,255,255,.22);flex:none}
.skh-brand-text{display:flex;flex-direction:column;min-width:0;line-height:1.25}
.skh-brand-text strong{font-size:16px;font-weight:720;letter-spacing:.02em;color:var(--skh-text);white-space:nowrap}
.skh-brand-text small{font-size:11px;color:var(--skh-muted);margin-top:3px;white-space:nowrap}
.skh-search{display:flex;align-items:center;gap:7px;flex:1 1 auto;min-width:0;height:38px;padding:0 11px;margin-left:4px;border-radius:11px;background:var(--skh-soft);border:1px solid transparent;color:var(--skh-muted);transition:border-color .15s,background .15s,box-shadow .15s}
.skh-search:focus-within{border-color:var(--skh-accent);background:var(--skh-bg);box-shadow:0 0 0 3px var(--skh-accent-soft)}
.skh-search input{flex:1;min-width:0;height:100%;border:0;outline:0;background:transparent;color:var(--skh-text);font-size:13px;padding:0}
.skh-search input::placeholder{color:var(--skh-muted);opacity:.92}
.skh-search-clear{display:inline-flex;align-items:center;justify-content:center;width:21px;height:21px;border:0;border-radius:6px;background:transparent;color:var(--skh-muted);padding:0}
.skh-search-clear:hover{background:var(--skh-hover);color:var(--skh-text)}
.skh-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:34px;padding:0 12px;border-radius:9px;border:1px solid var(--skh-border);background:var(--skh-bg);color:var(--skh-text2);font-size:12.5px;font-weight:600;white-space:nowrap;transition:background .15s,border-color .15s,color .15s,box-shadow .15s,transform .1s}
.skh-btn:hover:not(:disabled){background:var(--skh-hover);border-color:var(--skh-border2);color:var(--skh-text)}
.skh-btn:active:not(:disabled){transform:translateY(1px)}
.skh-btn:disabled{opacity:.44}
.skh-btn-primary{border-color:transparent;color:#fff;background:linear-gradient(135deg,#536dff,#6d55ef);box-shadow:0 4px 11px rgba(82,104,245,.24)}
.skh-btn-primary:hover:not(:disabled){background:linear-gradient(135deg,#4763f4,#6049e5);border-color:transparent;color:#fff;box-shadow:0 5px 14px rgba(82,104,245,.3)}
.skh-btn-quiet{border-color:transparent;background:transparent;color:var(--skh-muted)}
.skh-btn-quiet:hover:not(:disabled){background:var(--skh-soft);border-color:transparent}
.skh-btn-quiet.is-danger{background:rgba(217,72,95,.1);color:var(--skh-danger)}
.skh-btn-small{height:29px;padding:0 9px;font-size:12px;border-radius:8px}
.skh-manage-entry{padding:0 11px;flex:none}
.skh-iconbtn{display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;border-radius:9px;border:0;background:transparent;color:var(--skh-muted);padding:0;flex:none;transition:background .15s,color .15s}
.skh-iconbtn:hover:not(:disabled){background:var(--skh-hover);color:var(--skh-text)}
.skh-iconbtn:disabled{opacity:.3}
.skh-iconbtn-small{width:26px;height:26px;border-radius:7px}
.skh-picker-close{width:34px;height:34px}
.skh-p-body{display:grid;grid-template-columns:206px minmax(0,1fr);flex:1;min-height:0}
.skh-p-onlybody{display:flex;flex:1;min-height:0}
.skh-p-onlybody>.skh-center{flex:1}
.skh-p-aside{display:flex;flex-direction:column;gap:3px;padding:15px 10px 12px;background:var(--skh-soft);border-right:1px solid var(--skh-border);overflow-y:auto;min-height:0}
.skh-side-label{font-size:10.5px;font-weight:700;letter-spacing:.1em;color:var(--skh-muted);padding:2px 9px 8px}
.skh-catbtn{display:flex;align-items:center;gap:8px;width:100%;height:36px;padding:0 9px;border:0;border-radius:9px;background:transparent;color:var(--skh-text2);text-align:left;position:relative;transition:background .13s,color .13s;flex:none}
.skh-catbtn:hover{background:var(--skh-hover);color:var(--skh-text)}
.skh-catbtn.is-active{background:var(--skh-bg);color:var(--skh-text);box-shadow:0 1px 2px rgba(15,23,42,.06),0 2px 8px rgba(15,23,42,.04);font-weight:650}
.skh-catbtn.is-active::before{content:"";position:absolute;left:0;top:9px;bottom:9px;width:3px;border-radius:0 4px 4px 0;background:var(--skh-cat)}
.skh-catbtn-icon{display:inline-flex;align-items:center;justify-content:center;width:23px;height:23px;border-radius:7px;background:var(--skh-cat-soft);color:var(--skh-cat);flex:none}
.skh-catbtn-name{flex:1;min-width:0;font-size:12.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.skh-catbtn-count{font-size:11px;color:var(--skh-muted);font-variant-numeric:tabular-nums;padding-right:2px}
.skh-catbtn.is-active .skh-catbtn-count{color:var(--skh-cat);font-weight:650}
.skh-aside-tip{margin-top:auto;display:flex;gap:8px;align-items:flex-start;padding:11px 9px 5px;color:var(--skh-muted);font-size:11.5px;line-height:1.65}
.skh-aside-tip-icon{color:var(--skh-accent);margin-top:2px;flex:none}
.skh-aside-tip code{font-family:var(--skh-mono);font-size:10.8px;background:var(--skh-accent-soft);color:var(--skh-accent);padding:1px 4px;border-radius:4px;font-weight:600}
.skh-p-main{display:flex;flex-direction:column;min-width:0;min-height:0;background:var(--skh-bg);position:relative}
.skh-main-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 20px 10px;flex:none}
.skh-main-titlewrap{display:flex;align-items:center;gap:10px;min-width:0}
.skh-main-titlewrap>span:last-child{display:flex;flex-direction:column;min-width:0}
.skh-main-titlewrap strong{font-size:14px;font-weight:700;line-height:1.3;color:var(--skh-text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.skh-main-titlewrap small{font-size:11.5px;color:var(--skh-muted);margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.skh-main-icon{display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;border-radius:10px;flex:none}
.skh-main-icon-all{color:#5268f5;background:rgba(82,104,245,.11)}
.skh-main-meta{flex:none;font-size:11.5px;color:var(--skh-muted);white-space:nowrap}
.skh-p-scroll{flex:1;min-height:0;overflow-y:auto;padding:2px 14px 18px 20px;scrollbar-gutter:stable;position:relative}
.skh-group{margin-top:11px}
.skh-group:first-child{margin-top:3px}
.skh-group-head{display:flex;align-items:center;gap:7px;padding:5px 3px 8px;min-width:0}
.skh-group-dot{width:7px;height:7px;border-radius:99px;flex:none}
.skh-group-head strong{font-size:12.5px;font-weight:700;color:var(--skh-text);white-space:nowrap}
.skh-group-count{display:inline-flex;align-items:center;justify-content:center;min-width:19px;height:18px;padding:0 5px;border-radius:99px;background:var(--skh-soft);color:var(--skh-muted);font-size:10.5px;font-weight:650;font-variant-numeric:tabular-nums}
.skh-group-head small{margin-left:5px;min-width:0;color:var(--skh-muted);font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.skh-cards{display:flex;flex-direction:column;gap:7px}
.skh-card{display:flex;align-items:center;gap:12px;width:100%;padding:11px 12px 11px 12px;text-align:left;border:1px solid var(--skh-border);border-radius:13px;background:var(--skh-el);color:inherit;box-shadow:0 1px 1px rgba(15,23,42,.025);transition:border-color .15s,box-shadow .15s,background .15s,transform .15s;position:relative}
.skh-card:hover:not(:disabled){border-color:var(--skh-cat);box-shadow:0 5px 16px rgba(15,23,42,.075);background:var(--skh-bg);transform:translateY(-1px)}
.skh-card:active:not(:disabled){transform:translateY(0);background:var(--skh-hover)}
.skh-card:disabled{opacity:.58}
.skh-card-icon{display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:11px;background:var(--skh-cat-soft);color:var(--skh-cat);flex:none}
.skh-card-body{display:flex;flex-direction:column;flex:1;min-width:0}
.skh-card-top{display:flex;align-items:center;gap:7px;flex-wrap:wrap;min-width:0}
.skh-card-title{font-size:13.5px;font-weight:680;color:var(--skh-text);line-height:1.45}
.skh-card-cmd{font-family:var(--skh-mono);font-size:11px;line-height:1.55;padding:1px 6px;border-radius:6px;background:var(--skh-cat-soft);color:var(--skh-cat);font-weight:600;letter-spacing:-.015em;white-space:nowrap}
.skh-tag{font-size:10px;line-height:1.5;padding:1px 6px;border-radius:5px;color:var(--skh-tag-color,var(--skh-muted));background:var(--skh-tag-soft,var(--skh-soft));font-weight:600;white-space:nowrap}
.skh-usage{display:inline-flex;align-items:center;gap:3px;font-size:10.5px;color:var(--skh-muted);white-space:nowrap}
.skh-card-summary{font-size:12.5px;line-height:1.62;color:var(--skh-text2);margin-top:3px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.skh-card-scenario{display:flex;align-items:flex-start;gap:6px;font-size:11.5px;line-height:1.6;color:var(--skh-muted);margin-top:4px;min-width:0}
.skh-scenario-label{flex:none;color:var(--skh-cat);font-weight:650;font-size:10.5px;line-height:1.75;padding:0 5px;border-radius:5px;background:var(--skh-cat-soft);white-space:nowrap}
.skh-scenario-text{min-width:0;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.skh-card-example{display:flex;align-items:flex-start;gap:6px;align-self:flex-start;max-width:100%;margin-top:5px;padding:4px 8px 4px 9px;border-left:3px solid var(--skh-cat);border-radius:0 7px 7px 0;background:var(--skh-cat-soft);font-size:11.5px;line-height:1.65}
.skh-example-label{flex:none;color:var(--skh-cat);font-weight:700;font-size:10.5px;line-height:1.8;white-space:nowrap}
.skh-example-text{min-width:0;color:var(--skh-text);overflow-wrap:anywhere;text-wrap:pretty}
.skh-card-action{display:inline-flex;align-items:center;justify-content:center;gap:4px;flex:none;min-width:52px;height:28px;padding:0 8px;border-radius:8px;font-size:11.5px;font-weight:600;color:var(--skh-muted);background:var(--skh-soft);opacity:.78;transition:all .15s}
.skh-card:hover:not(:disabled) .skh-card-action{color:#fff;background:var(--skh-cat);opacity:1}
.skh-center{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:9px;padding:42px 24px;color:var(--skh-muted);text-align:center;font-size:12.5px}
.skh-center strong{font-size:14px;color:var(--skh-text);font-weight:680}
.skh-center .skh-btn{margin-top:8px}
.skh-spinner{width:26px;height:26px;border-radius:99px;border:2.5px solid var(--skh-border);border-top-color:var(--skh-accent);animation:skh-spin .85s linear infinite;margin-bottom:3px}
.skh-btn-spinner{width:13px;height:13px;border-radius:99px;border:2px solid rgba(255,255,255,.45);border-top-color:#fff;display:inline-block;animation:skh-spin .75s linear infinite}
.skh-error-icon,.skh-empty-art{display:inline-flex;align-items:center;justify-content:center;width:52px;height:52px;border-radius:16px;background:var(--skh-soft);color:var(--skh-muted);margin-bottom:3px}
.skh-error-icon{color:var(--skh-danger);background:rgba(217,72,95,.09)}
.skh-toast{position:absolute;left:50%;bottom:16px;transform:translateX(-50%);z-index:5;display:inline-flex;align-items:center;gap:7px;max-width:min(480px,calc(100% - 36px));padding:9px 14px;border-radius:11px;color:#fff;background:#24324a;box-shadow:0 8px 24px rgba(15,23,42,.24);font-size:12.5px;line-height:1.45;animation:skh-toastin .19s ease-out}
.skh-toast.is-error{background:#b8384d}
.skh-toast span{min-width:0}
.skh-p-onlybody{position:relative}
.skh-picker>.skh-toast{position:absolute}

/* \u7BA1\u7406\u9875 */
.skh-manager-backdrop{position:fixed;inset:0;z-index:2147483002;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(15,23,42,.46);backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px);animation:skh-fade .16s ease-out}
.skh-manager{position:relative;display:flex;flex-direction:column;width:min(1120px,100%);height:min(760px,100%);background:var(--skh-bg);border:1px solid var(--skh-border);border-radius:22px;box-shadow:0 32px 90px rgba(7,11,29,.38),0 8px 24px rgba(7,11,29,.16);overflow:hidden;animation:skh-rise .19s cubic-bezier(.2,.8,.2,1)}
.skh-m-head{display:flex;align-items:center;gap:18px;padding:18px 20px 16px 22px;border-bottom:1px solid var(--skh-border);flex:none;min-width:0}
.skh-brand-manager{flex:none}
.skh-brand-manager .skh-brandmark{width:39px;height:39px;border-radius:12px}
.skh-brand-manager .skh-brand-text strong{font-size:17px;display:flex;align-items:center;gap:7px}
.skh-manager-pill{font-size:10px;font-weight:650;letter-spacing:.06em;padding:2px 6px;border-radius:6px;color:var(--skh-accent);background:var(--skh-accent-soft);margin-left:1px}
.skh-m-tabs{display:inline-flex;align-items:center;gap:3px;padding:3px;border-radius:11px;background:var(--skh-soft);flex:none}
.skh-tab{display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 11px;border:0;border-radius:8px;background:transparent;color:var(--skh-muted);font-size:12.5px;font-weight:600;white-space:nowrap;transition:all .15s}
.skh-tab:hover{color:var(--skh-text)}
.skh-tab.is-active{background:var(--skh-bg);color:var(--skh-accent);box-shadow:0 1px 3px rgba(15,23,42,.09)}
.skh-tab>span{display:inline-flex;align-items:center;justify-content:center;min-width:19px;height:17px;padding:0 5px;border-radius:99px;background:var(--skh-hover);font-size:10px;font-weight:650;color:inherit}
.skh-m-stats{display:inline-flex;align-items:center;gap:8px;font-size:11.5px;color:var(--skh-muted);white-space:nowrap;flex:none}
.skh-m-stats i{width:3px;height:3px;border-radius:99px;background:var(--skh-muted);opacity:.6}
.skh-m-body{display:flex;flex:1;min-height:0;position:relative}
.skh-m-loading{align-items:stretch}
.skh-m-loading>.skh-center{flex:1}
.skh-m-skills{display:grid;grid-template-columns:320px minmax(0,1fr);flex:1;min-height:0;width:100%}
.skh-m-list{display:flex;flex-direction:column;min-height:0;border-right:1px solid var(--skh-border);background:var(--skh-soft)}
.skh-list-head{padding:14px 12px 9px;flex:none}
.skh-search-small{height:35px;border-radius:10px;margin:0;background:var(--skh-bg);border:1px solid var(--skh-border)}
.skh-search-small input{font-size:12.5px}
.skh-list-meta{font-size:11px;color:var(--skh-muted);padding:8px 3px 0}
.skh-listscroll{flex:1;min-height:0;overflow-y:auto;padding:4px 8px 14px}
.skh-list-empty{font-size:12px;color:var(--skh-muted);padding:24px 12px;text-align:center}
.skh-listitem{display:flex;align-items:center;gap:8px;width:100%;padding:8px 9px;margin:2px 0;border:1px solid transparent;border-radius:10px;background:transparent;text-align:left;color:var(--skh-text2);transition:background .13s,border-color .13s}
.skh-listitem:hover{background:var(--skh-hover);color:var(--skh-text)}
.skh-listitem.is-active{background:var(--skh-bg);border-color:var(--skh-border);color:var(--skh-text);box-shadow:0 1px 3px rgba(15,23,42,.055)}
.skh-listitem-dot{width:7px;height:7px;border-radius:99px;flex:none}
.skh-listitem-text{display:flex;flex-direction:column;flex:1;min-width:0;gap:1px}
.skh-listitem-text strong{font-size:12.5px;font-weight:620;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.45}
.skh-listitem-text code{font-family:var(--skh-mono);font-size:10.5px;color:var(--skh-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.45}
.skh-listitem.is-active .skh-listitem-text code{color:var(--skh-accent)}
.skh-minidot{width:5px;height:5px;border-radius:99px;background:var(--skh-accent);flex:none}
.skh-hiddenmark{display:inline-flex;color:var(--skh-muted);flex:none}
.skh-listitem-usage{display:inline-flex;align-items:center;justify-content:center;min-width:18px;height:18px;padding:0 5px;border-radius:99px;background:var(--skh-hover);color:var(--skh-muted);font-size:10px;font-weight:650;flex:none;font-variant-numeric:tabular-nums}
.skh-editor{display:flex;flex-direction:column;flex:1;min-width:0;min-height:0;overflow-y:auto;padding:22px 26px 20px;position:relative}
.skh-ed-head{display:flex;align-items:center;gap:12px;padding-bottom:17px;border-bottom:1px solid var(--skh-border);flex:none}
.skh-ed-icon{display:inline-flex;align-items:center;justify-content:center;width:47px;height:47px;border-radius:14px;flex:none}
.skh-ed-title{display:flex;flex-direction:column;flex:1;min-width:0;gap:4px}
.skh-ed-titleline{display:flex;align-items:center;gap:8px;flex-wrap:wrap;min-width:0}
.skh-ed-titleline strong{font-size:18px;font-weight:710;line-height:1.35;letter-spacing:.005em;color:var(--skh-text);overflow-wrap:anywhere}
.skh-ed-titleline code{font-family:var(--skh-mono);font-size:11.5px;line-height:1.6;font-weight:600;color:var(--skh-accent);background:var(--skh-accent-soft);padding:1px 7px;border-radius:6px}
.skh-badge-custom{font-size:10px;font-weight:650;padding:1px 6px;line-height:1.7;border-radius:5px;color:#9a6700;background:rgba(245,170,35,.15)}
.skh-ed-sub{font-size:11.5px;color:var(--skh-muted)}
.skh-ed-watermark{display:inline-flex;align-items:center;gap:5px;flex:none;padding:4px 8px;border-radius:7px;background:var(--skh-soft);font-size:10.5px;color:var(--skh-muted)}
.skh-form{display:flex;flex-direction:column;gap:15px;padding-top:16px;flex:none}
.skh-form-row{display:flex;gap:18px;align-items:flex-start}
.skh-field{display:flex;flex-direction:column;gap:6px;min-width:0}
.skh-field-grow{flex:1}
.skh-field-label{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;min-width:0}
.skh-field-label strong{font-size:12.5px;font-weight:680;color:var(--skh-text);white-space:nowrap}
.skh-field-label small{font-size:11px;color:var(--skh-muted);line-height:1.5}
.skh-field input[type=text],.skh-field textarea,.skh-field select{width:100%;border:1px solid var(--skh-border);border-radius:10px;background:var(--skh-soft);color:var(--skh-text);font-size:13px;line-height:1.6;padding:9px 11px;outline:0;transition:border-color .15s,background .15s,box-shadow .15s;resize:vertical;min-height:38px}
.skh-field input[type=text]{height:38px;padding-top:0;padding-bottom:0}
.skh-field textarea{min-height:64px;display:block}
.skh-field input[type=text]:hover,.skh-field textarea:hover,.skh-field select:hover{border-color:var(--skh-border2)}
.skh-field input[type=text]:focus,.skh-field textarea:focus,.skh-field select:focus{border-color:var(--skh-accent);background:var(--skh-bg);box-shadow:0 0 0 3px var(--skh-accent-soft)}
.skh-field input::placeholder,.skh-field textarea::placeholder{color:var(--skh-muted);opacity:.88}
.skh-field select{appearance:auto;cursor:pointer}
.skh-field-switch{flex:none;width:210px}
.skh-switch{display:inline-flex;align-items:center;width:38px;height:22px;padding:2px;border-radius:99px;border:0;background:var(--skh-border2);transition:background .16s;flex:none;margin-top:2px}
.skh-switch.is-on{background:var(--skh-accent)}
.skh-switch-knob{display:block;width:18px;height:18px;border-radius:99px;background:#fff;box-shadow:0 1px 3px rgba(15,23,42,.25);transition:transform .16s cubic-bezier(.2,.8,.2,1)}
.skh-switch.is-on .skh-switch-knob{transform:translateX(16px)}
.skh-ed-foot{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:21px;padding-top:16px;border-top:1px solid var(--skh-border);flex:none}
.skh-ed-foot-left,.skh-ed-foot-right{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.skh-dirtyhint{font-size:11px;color:var(--skh-muted);margin-top:12px;display:flex;align-items:center;gap:6px;flex:none}
.skh-dirtyhint::before{content:"";width:5px;height:5px;border-radius:99px;background:#e9a91b}

/* \u573A\u666F\u5206\u7C7B\u7BA1\u7406 */
.skh-cat-admin{display:flex;flex-direction:column;flex:1;min-height:0;width:100%;padding:18px 24px 0}
.skh-cat-toolbar{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:0 2px 14px;flex:none}
.skh-cat-toolbar-text{display:flex;flex-direction:column;gap:3px;min-width:0}
.skh-cat-toolbar-text strong{font-size:14px;font-weight:690;color:var(--skh-text)}
.skh-cat-toolbar-text small{font-size:11.5px;color:var(--skh-muted);line-height:1.6}
.skh-cat-scroll{flex:1;min-height:0;overflow-y:auto;padding:2px 3px 22px}
.skh-cat-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:11px;margin-top:4px}
.skh-catcard{display:flex;flex-direction:column;gap:8px;padding:13px 13px 10px;border:1px solid var(--skh-border);border-radius:13px;background:var(--skh-el);transition:border-color .15s,box-shadow .15s}
.skh-catcard:hover{border-color:var(--skh-border2);box-shadow:0 3px 12px rgba(15,23,42,.055)}
.skh-catcard.is-dirty{border-color:var(--skh-cat)}
.skh-catcard-head{display:flex;align-items:center;gap:9px;min-width:0}
.skh-catcard-icon{display:inline-flex;align-items:center;justify-content:center;width:35px;height:35px;border-radius:10px;color:var(--skh-cat);background:var(--skh-cat-soft);flex:none}
.skh-catcard-title{display:flex;flex-direction:column;flex:1;min-width:0;gap:1px}
.skh-catcard-title input[type=text]{width:100%;border:1px solid transparent;border-radius:7px;background:transparent;color:var(--skh-text);font-size:13px;font-weight:680;height:26px;padding:0 5px;margin-left:-5px;outline:0}
.skh-catcard-title input[type=text]:hover{background:var(--skh-soft)}
.skh-catcard-title input[type=text]:focus{border-color:var(--skh-accent);background:var(--skh-bg);box-shadow:0 0 0 2px var(--skh-accent-soft)}
.skh-catcard-title strong{font-size:13px;font-weight:680;color:var(--skh-text);padding-left:0;line-height:1.45}
.skh-catcard-title small{font-size:10.5px;color:var(--skh-muted);padding-left:0;line-height:1.45}
.skh-catcard-order{display:flex;gap:1px;flex:none}
.skh-catcard-desc{width:100%;border:1px solid transparent;border-radius:8px;background:var(--skh-soft);color:var(--skh-text2);font-size:12px;line-height:1.62;padding:6px 8px;outline:0;resize:vertical;min-height:48px}
.skh-catcard-desc:focus{border-color:var(--skh-accent);background:var(--skh-bg);box-shadow:0 0 0 3px var(--skh-accent-soft)}
.skh-catcard-desc::placeholder{color:var(--skh-muted)}
.skh-catcard-actions{display:flex;align-items:center;gap:6px;min-height:29px}
.skh-catcard-actions .skh-btn-small{height:27px;padding:0 7px;font-size:11px;border-radius:7px}
.skh-catcard-saved{display:inline-flex;align-items:center;gap:4px;font-size:10.5px;color:var(--skh-muted);padding-right:2px}
.skh-newcat{margin-bottom:12px;padding:15px 16px 13px;border:1px dashed var(--skh-cat);border-radius:14px;background:var(--skh-cat-soft)}
.skh-newcat-head{display:flex;align-items:center;gap:9px;margin-bottom:12px}
.skh-newcat-head strong{font-size:13.5px;font-weight:690;color:var(--skh-text)}
.skh-newcat-fields{display:flex;gap:14px}
.skh-newcat-foot{display:flex;align-items:center;justify-content:flex-end;gap:8px;margin-top:13px}
.skh-newcat-hint{font-size:11px;color:var(--skh-muted);margin-right:auto;line-height:1.5}
.skh-iconpick{display:flex;align-items:center;gap:5px;flex-wrap:wrap;margin-top:11px}
.skh-iconpick-label{font-size:11.5px;font-weight:650;color:var(--skh-text2);margin-right:4px}
.skh-iconchoice{display:inline-flex;align-items:center;justify-content:center;width:29px;height:29px;border-radius:8px;border:1px solid transparent;background:var(--skh-bg);color:var(--skh-muted);padding:0}
.skh-iconchoice:hover{color:var(--skh-text);border-color:var(--skh-border2)}
.skh-iconchoice.is-active{color:var(--skh-cat);border-color:var(--skh-cat);background:var(--skh-cat-soft);box-shadow:0 0 0 2px var(--skh-cat-soft)}
.skh-p-scroll::-webkit-scrollbar,.skh-p-aside::-webkit-scrollbar,.skh-listscroll::-webkit-scrollbar,.skh-editor::-webkit-scrollbar,.skh-cat-scroll::-webkit-scrollbar{width:8px;height:8px}
.skh-p-scroll::-webkit-scrollbar-thumb,.skh-p-aside::-webkit-scrollbar-thumb,.skh-listscroll::-webkit-scrollbar-thumb,.skh-editor::-webkit-scrollbar-thumb,.skh-cat-scroll::-webkit-scrollbar-thumb{background:var(--skh-border2);border-radius:99px;border:2px solid transparent;background-clip:padding-box}
.skh-p-scroll::-webkit-scrollbar-thumb:hover,.skh-listscroll::-webkit-scrollbar-thumb:hover,.skh-editor::-webkit-scrollbar-thumb:hover,.skh-cat-scroll::-webkit-scrollbar-thumb:hover{background:var(--skh-muted);background-clip:padding-box;border:2px solid transparent}
@keyframes skh-rise{from{opacity:0;transform:translateY(8px) scale(.985)}to{opacity:1;transform:translateY(0) scale(1)}}
@keyframes skh-fade{from{opacity:0}to{opacity:1}}
@keyframes skh-spin{to{transform:rotate(360deg)}}
@keyframes skh-toastin{from{opacity:0;transform:translate(-50%,6px)}to{opacity:1;transform:translate(-50%,0)}}
@media (max-width:760px){
  .skh-picker{max-width:calc(100vw - 12px)}
  .skh-brand-text small{display:none}
  .skh-manage-entry span{display:none}
  .skh-p-body{grid-template-columns:minmax(0,1fr)}
  .skh-p-aside{display:none}
  .skh-group-head small{display:none}
  .skh-card-action{display:none}
  .skh-p-head{gap:8px;padding:12px 12px}
  .skh-tagbar{gap:8px;padding:8px 12px}
  .skh-tagbar-label{font-size:0}
  .skh-tagbar-label::after{content:"\u6807\u7B7E";font-size:11.5px}
  .skh-main-head{padding:12px 14px 8px}
  .skh-p-scroll{padding:2px 10px 16px 12px}
  .skh-m-head{flex-wrap:wrap;gap:10px;padding:14px 15px}
  .skh-m-stats{display:none}
  .skh-m-skills{grid-template-columns:minmax(0,1fr)}
  .skh-m-list{display:none}
  .skh-editor{padding:18px 16px}
  .skh-form-row{flex-direction:column}
  .skh-field-switch{width:auto}
  .skh-cat-grid{grid-template-columns:minmax(0,1fr)}
  .skh-newcat-fields{flex-direction:column}
  .skh-cat-toolbar{align-items:flex-start;flex-direction:column}
  .skh-manager{border-radius:16px}
  .skh-m-body{overflow-y:auto}
  .skh-editor{overflow:visible}
}
@media (prefers-reduced-motion:reduce){
  .skh-picker,.skh-manager,.skh-manager-backdrop,.skh-toast{animation:none}
  .skh-spinner,.skh-btn-spinner{animation-duration:1.8s}
}
`;
    const inject = ["slots"];
    function apply(ctx) {
      if (typeof document !== "undefined") {
        let style = document.getElementById("dsh-skill-hub-style");
        if (!style) {
          style = document.createElement("style");
          style.id = "dsh-skill-hub-style";
          style.setAttribute("data-dsh-skill-hub", "style");
          document.head.appendChild(style);
        }
        if (style.textContent !== CSS) style.textContent = CSS;
      }
      ctx.effect(() => ctx.slots.inject("conversation.input.left", () => ctx.slots.register({
        name: "conversation.input.left",
        id: "dsh-skill-hub-entry",
        order: 9,
        label: () => "\u6280\u80FD\u4E2D\u5FC3"
      }, EntryButton)), "dsh-skill-hub: entry");
      ctx.effect(() => ctx.slots.inject("conversation.input.overlay", () => ctx.slots.register({
        name: "conversation.input.overlay",
        id: "dsh-skill-hub-picker",
        order: 4,
        label: () => "\u6280\u80FD\u4E2D\u5FC3\u6D4F\u89C8\u9762\u677F"
      }, PickerPortal)), "dsh-skill-hub: picker");
      ctx.effect(() => ctx.slots.inject("shell.overlay", () => ctx.slots.register({
        name: "shell.overlay",
        id: "dsh-skill-hub-manager",
        order: 210,
        label: () => "\u6280\u80FD\u4E2D\u5FC3\u7BA1\u7406\u9875"
      }, ManagerPortal)), "dsh-skill-hub: manager");
    }
    module.exports = { inject, apply };
    return module.exports;
  }
});
