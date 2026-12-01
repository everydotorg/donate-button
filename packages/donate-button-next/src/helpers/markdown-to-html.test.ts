/* eslint-disable no-script-url */
import test from 'ava';
import {mdToHtml} from 'src/helpers/markdown-to-html';

for (const source of [
	'<img src=x onerror=alert(1)>',
	'<script>alert(1)</script>',
	'<iframe srcdoc="<script>alert(1)</script>"></iframe>'
]) {
	test(`renders raw HTML as text: ${source}`, (t) => {
		const html = mdToHtml(source);
		t.false(html.includes('<img'));
		t.false(html.includes('<script'));
		t.false(html.includes('<iframe'));
		t.true(html.includes('&lt;'));
	});
}

for (const href of [
	'javascript:alert(1)',
	'JaVaScRiPt:alert(1)',
	' java\tscript:alert(1)',
	'data:text/html,<script>alert(1)</script>',
	'vbscript:msgbox(1)'
]) {
	test(`renders only the text of a ${JSON.stringify(href)} link`, (t) => {
		const html = mdToHtml(`[click](${href})`);
		t.false(html.includes('<a'));
		t.true(html.includes('click'));
	});
}

test('keeps supported Markdown output unchanged', (t) => {
	t.is(mdToHtml('# Title'), '<h1>Title</h1>');
	t.is(mdToHtml('## Sub'), '<h2>Sub</h2>');
	t.is(mdToHtml('### Small'), '<h3>Small</h3>');
	t.is(
		mdToHtml('[Every.org](https://www.every.org/about)'),
		'<p><a href="https://www.every.org/about">Every.org</a></p>'
	);
	t.is(
		mdToHtml('[x](http://a.com "t")'),
		'<p><a href="http://a.com ">x</a></p>'
	);
	t.is(
		mdToHtml('[Email](mailto:hi@example.com)'),
		'<p><a href="mailto:hi@example.com">Email</a></p>'
	);
	t.is(mdToHtml('[About](/about)'), '<p><a href="/about">About</a></p>');
	t.is(
		mdToHtml('**bold** _it_ ~~gone~~'),
		'<p><strong>bold</strong> <i>it</i> <del>gone</del></p>'
	);
	t.is(
		mdToHtml('Intro\n\n- a\n- b\n\nOutro'),
		'<p>Intro</p>\n<ul>\n<li> a</li>\n<li> b</li>\n</ul>\n<p>\nOutro</p>'
	);
});

test('escapes ampersands so the browser decodes them back', (t) => {
	t.is(
		mdToHtml('[A & B](https://example.com/?a=1&b=2)'),
		'<p><a href="https://example.com/?a=1&amp;b=2">A &amp; B</a></p>'
	);
});
