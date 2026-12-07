/* global hexo */
'use strict';

const { load } = require('cheerio');

hexo.extend.filter.register('after_render:html', function addWikiArchiveEntries(html, locals) {
  if (!locals?.page?.archive || locals.page.author) return html;

  const $ = load(html);
  const archive = $('main .post-list.archives');
  if (archive.length !== 1) return html;

  const helpers = this.extend.helper;
  const context = { config: this.config, page: locals.page, url_for: helpers.get('url_for') };
  const prettyUrl = helpers.get('pretty_url').bind(context);
  const formatDate = helpers.get('date').bind(context);
  const canonicalPath = href => new URL(href, this.config.url).pathname;
  const seen = new Set(archive.find('.archive-list a[href]').map((_, link) => canonicalPath($(link).attr('href'))).get());
  const groups = new Map(archive.children('article').toArray().map(node => [
    $(node).children('.archive-header').text().trim(), $(node)
  ]));
  const wikiArticles = this.locals.get('pages').filter(page =>
    page.collection?.profile === 'wiki' && page.visibility?.listed !== false &&
    page.title && page.date && !/\/(?:index|overview)\.md$/.test(page.source)
  ).sort('title');

  wikiArticles.forEach(page => {
    const href = prettyUrl(page.path);
    const path = canonicalPath(href);
    if (seen.has(path)) return;
    seen.add(path);

    const year = formatDate(page.date, 'YYYY');
    if (!groups.has(year)) {
      groups.set(year, $('<article>').append($('<div class="archive-header h4">').text(year)));
    }

    const date = formatDate(page.date, 'MM-DD');
    const row = $('<div class="archive-list">\n  <a class="post fs14">\n    <time></time>\n    <span></span>\n  </a>\n</div>');
    row.find('a').attr('href', href);
    row.find('time').attr('datetime', page.date.toISOString()).text(date);
    row.find('span').text(page.title);
    groups.get(year).append(row);
  });

  for (const year of [...groups.keys()].sort().reverse()) {
    const group = groups.get(year);
    const rows = group.children('.archive-list').toArray();
    rows.sort((a, b) => $(b).find('time').text().localeCompare($(a).find('time').text()));
    group.contents().filter((_, node) => node.type === 'text' && !node.data.trim()).remove();
    group.append(...rows.flatMap(row => ['\n', row]), '\n').appendTo(archive);
  }
  return $.html();
});
