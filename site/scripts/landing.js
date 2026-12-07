/* global hexo */
'use strict';

const { load } = require('cheerio');

hexo.extend.filter.register('after_render:html', function renderLanding(html, locals) {
  if (locals?.page?.source !== 'wiki/voip/index.md') return html;

  const $ = load(html);
  const docsLink = $('#site-cover .wiki-cover-actions a[href="#start"]');
  const articleShell = $('#start');
  if (docsLink.length !== 1 || articleShell.length !== 1) {
    throw new Error('The Stellar landing page is missing its documentation link or article shell.');
  }

  docsLink.attr('href', '/voip/');
  articleShell.attr('hidden', '');
  $('head').append('<script>if(location.hash==="#start")location.replace("/voip/");</script>');
  return $.html();
});
