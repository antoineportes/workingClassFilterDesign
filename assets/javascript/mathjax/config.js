//  USE PATHS RELATIVE TO THIS SCRIPT
const scriptURL = document.currentScript.src;

const fontsPath =
  new URL('../../fonts/%%FONT%%-font', scriptURL).href;
const enginePath =
  new URL('./tex-chtml.js', scriptURL).href;
const mathjaxDir =
  new URL('./', scriptURL).href;

//  FONTS
const mjCssVar = (name) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim();
const mjMono = mjCssVar('--monospace2').replace(/"/g, '');
if (!mjMono) console.warn('MathJax cannot find your monospace font, dumbass...');

//  CONFIGURE
window.MathJax =
{
  loader:
  {
    paths:
    {
      mathjax: mathjaxDir
    },
    load:
    [
      '[tex]/html',
      '[tex]/mathtools'
    ]
  },
  output:
  {
    font: 'mathjax-modern',
    fontPath: fontsPath,
    mtextInheritFont: true
  },
  tex:
  {
    inlineMath: [['$', '$'], ['\\(', '\\)']],
    displayMath: [['$$', '$$'], ['\\[', '\\]']],
    processEscapes: true,
    packages:
    {
      '[+]':
      [
        'html',
        'mathtools'
      ]
    },
    macros:
    {
      mathtt: ['\\mmlToken{mi}[fontfamily="' + mjMono + '"]{#1}', 1],

      Re:       "{\\operatorname{\\mathfrak{Re}}}",
      Im:       "{\\operatorname{\\mathfrak{Im}}}",
      abs:      "{\\operatorname{abs}}",
      "or":     "{\\operatorname{or}}",
      "and":    "{\\operatorname{and}}",
      AND:      "{\\operatorname{\\&\\&}}",
      atan:     "{\\operatorname{atan}}",
      atanTwo:  "{\\operatorname{atan2}}",
      adj:      "{\\operatorname{adjacent}}",
      opp:      "{\\operatorname{opposite}}",
      hyp:      "{\\operatorname{hypotenuse}}",
      conj:     "{\\operatorname{conj}}",
      f:        "{\\operatorname{f}}",
      sinc:     "{\\operatorname{sinc}}",
      metre:    "{\\operatorname{m}}",
      second:   "{\\operatorname{s}}",
      INT:      "{\\operatorname{int}}",
      SUM:      "{\\operatorname{sum}}",
      AVG:      "{\\operatorname{avg}}",
      SPAN:     "{\\operatorname{span}}",
      NB:       "{\\operatorname{nb}}",
      NUM:      "{\\operatorname{num}}",
      DENOM:    "{\\operatorname{denom}}",
      sgn:      "{\\operatorname{sgn}}",
      s:        "{\\operatorname{s}}",
      Nyquist:  "{\\operatorname{Nyquist}}",
      pfrac:    ["\\frac{\\mkern 6mu #1 \\mkern 6mu}{\\mkern 6mu #2 \\mkern 6mu}", 2],
      pdfrac:   ["\\dfrac{\\mkern 6mu #1 \\mkern 6mu}{\\mkern 6mu #2 \\mkern 6mu}", 2],
      floor:    "{\\operatorname{floor}}",
      ceil:     "{\\operatorname{ceil}}",
      round:    "{\\operatorname{round}}",
      trunc:    "{\\operatorname{trunc}}",
      DEC:      "{\\operatorname{dec}}",
      MOD:      "{\\operatorname{mod}}",
      Sha:      "{\\operatorname{Ш}}"
    }
  },
  chtml:
  {
    displayAlign: 'left'
  },
  options:
  {
    enableMenu: false,
    skipHtmlTags: ['wc-no-math']
  },
  startup:
  {
    pageReady()
    {
      const monoFamilyName = mjMono.replace(/["']/g, '');
      const style = document.createElement('style');
      // Let the browser size native monospace text instead of MathJax's estimate.
      style.textContent =
        `mjx-mi[style*="${monoFamilyName}"] > mjx-utext` +
        ` { width: auto !important; }`;
      document.head.appendChild(style);

      return Promise.all
      (
        ['--vanilla', '--monospace2'].map(
          v => document.fonts.load( '1em ' + mjCssVar(v) )
        )
      )
      .catch(console.warn)
      .then
      (
        () => MathJax.startup.defaultPageReady()
      );
    }
  }
};

//  LOAD
(
  function ()
  {
    const script = document.createElement('script');
    script.src = enginePath;
    script.async = true;
    document.head.appendChild(script);
  }
)();